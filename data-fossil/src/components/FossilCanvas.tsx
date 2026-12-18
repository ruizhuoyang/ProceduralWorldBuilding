import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react'
import * as THREE from 'three'
import { createCosmosSpace } from '../lib/cosmosSpace'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import { STLExporter } from 'three/addons/exporters/STLExporter.js'
import { buildFossilGeometry } from '../lib/buildFossilGeometry'
import type { FossilHistoryEntry } from '../lib/history'
import { DEFAULT_ORBIT_SYSTEM, type OrbitSystemSettings } from '../lib/orbit'
import {
  buildFormedPlanetGeometry,
  defaultNativeRadius,
  isImpactScar,
  pickScarMemoryAt,
  type PlanetScar,
  type SurfaceMemoryInfo,
} from '../lib/planetFormation'
import { defaultCircularProfile } from '../lib/fossilImprint'
import {
  applySolarPhases,
  captureSolarPhases,
  createSolarSystem,
  disposeSolarSystem,
  ORBIT_HOME,
  setSolarAtmosphereState,
  setSolarStarKind,
  type StarKind,
  setSolarSystemWireframe,
  syncPlanetLabelHints,
  syncSolarOrbits,
  tickSolarSystem,
  type SolarSystem,
} from '../lib/solarSystem'
import {
  applyAtmosphereLook,
  createAtmosphere,
  disposeAtmosphere,
  stepAtmosphere,
  type AtmosphereSystem,
} from '../lib/atmosphere'
import {
  applyStoneNoiseParams,
  enableStoneNoiseMaterial,
  setStoneTime,
  setStoneCracks,
  stepStoneCracks,
  setStoneWalkSolid,
} from '../lib/stoneNoiseMaterial'
import { prewarmSurfacePrograms } from '../lib/materialBalls'
import type { SurfaceKind } from '../lib/surfaceMaterial'
import { createGasHalo, disposeGasHalo, stepGasHalo, type GasHalo } from '../lib/gasHalo'
import { createGasScape, disposeGasScape, stepGasScape, type GasScape } from '../lib/gasScape'
import {
  createMarkPlumes,
  disposeMarkPlumes,
  pickMarkPlume,
  riseMarkPlumeNear,
  stepMarkPlumes,
  type MarkPlumes,
  type PlumeMark,
} from '../lib/markPlumes'
import { createMistRibbons, disposeMistRibbons, stepMistRibbons, type MistRibbons } from '../lib/mistRibbons'
import { disposeImpactSplash, stepImpactSplash, type ImpactSplash } from '../lib/impactSplash'
import {
  createDistantSystems,
  flushSpareSolars,
  handoffKey,
  stashSpareSolar,
  takeDistantSolar,
  tickDistantSystems,
  disposeDistantSystems,
  setDistantSystemsVisible,
  stepDistantSystems,
  syncDistantSystems,
  type DistantSystemInfo,
  type DistantSystems,
} from '../lib/distantSystems'
import { createShatter, disposeShatter, stepShatter, type Shatter } from '../lib/shatter'
import { createStructureViz, disposeStructureViz, structureKey, type StructureViz } from '../lib/structureViz'
import { buildRiftCentres } from '../lib/cracks'
import { createSpaceDust, disposeSpaceDust, stepSpaceDust, type SpaceDust } from '../lib/spaceDust'
import {
  createMappingCallouts,
  disposeMappingCallouts,
  setCalloutImages,
  updateMappingCallouts,
  type CalloutItem,
  type MappingCallouts,
} from '../lib/mappingCallouts'
import {
  anatomyClipPlanes,
  createPlanetAnatomy,
  disposePlanetAnatomy,
  stepPlanetAnatomy,
  type PlanetAnatomy,
} from '../lib/planetAnatomy'
import {
  createStoneMaterial,
  createStudioEnvironment,
  setSharedStudioEnvironment,
} from '../lib/surfaceMaterial'
import {
  disposeAccretionAnim,
  startAccretionAnim,
  tickAccretionAnim,
  type AccretionAnim,
} from '../lib/accretionAnim'
import {
  clearFxParticles,
  createFxParticleSystem,
  disposeFxParticleSystem,
  FX_KIND,
  spawnImprintCascade,
  stepFxParticles,
  syncAmbientMist,
  syncSurfaceDust,
  type FxParticleSystem,
} from '../lib/fxParticles'
import { systemMeshKey, type BodyCollision, type SystemBody } from '../lib/systemBodies'
import {
  computeDisplacementChannels,
  createCollisionDebug,
  createHeatmapMaterial,
  createPerfOverlay,
  DEFAULT_DEBUG,
  disposeCollisionDebug,
  restoreFinalPositions,
  startTimelapse,
  TERM_INFO,
  TERM_KEYS,
  tickPerfOverlay,
  tickTimelapse,
  TIMELAPSE_STAGES,
  updateCollisionDebug,
  writeHeatmapColors,
  type CollisionDebug,
  type DebugEventKind,
  type DebugSettings,
  type DisplacementChannels,
  type PerfOverlay,
  type TermStats,
  type TimelapseState,
} from '../lib/debugLayers'
import type {
  AtmosphereParams,
  DigitRegion,
  FossilParams,
  LightingParams,
  ViewportMode,
} from '../lib/types'
import './FossilCanvas.css'

export type FossilCanvasHandle = {
  resetView: () => void
  captureThumbnail: () => string | null
  exportSTL: (filename?: string) => void
  /** Live orbital phases for session bodies (for demo-friendly inserts). */
  getSolarPhases: () => Record<string, number>
  /** Drop an in-flight accretion so a removed body cannot reappear on finish. */
  cancelAccretion: () => void
  /** After the surface memory card closes — advance the imprint guide arrow. */
  notifySurfaceMemoryClosed: () => void
  /** Debug: rebuild the studio rock one displacement term at a time. */
  playTimelapse: () => void
  /** Stellar system: fly to another system's star (it becomes active on arrival). False when
   *  there is nothing to fly to (not in the system view / unknown id). */
  flyToSystem: (id: string) => boolean
}

type FossilCanvasProps = {
  params: FossilParams
  lighting: LightingParams
  atmosphere: AtmosphereParams
  /** Bumps when Generate / param commits — drives mesh rebuild. */
  revision: number
  wireframe: boolean
  showMapping: boolean
  viewportMode: ViewportMode
  /** View-mode stellar system of saved fossils */
  orbitSystem: boolean
  /** View-mode camera inside the current stone */
  interiorView: boolean
  /** View-mode camera standing on the stone surface */
  surfaceView: boolean
  /** Bodies currently in the stellar system (session). */
  systemBodies: SystemBody[]
  /** System body for Surface / Interior when set; otherwise studio rock. */
  surfaceBody: SystemBody | null
  /** Saved planet shown on the single-planet stage instead of the digits fossil. */
  studioPlanet?: SystemBody | null
  /** The studio fossil's memory note (its origin landmark on the surface walk). */
  memoryNote?: string
  /** Toolbar Spin: the planet turns on its axis (View no longer spins by itself). */
  spin?: boolean
  /** Star class of the current stellar system. */
  starKind?: StarKind
  /** Top bar: the stone cracks into plates, then shatters; off reassembles it. */
  cracks?: boolean
  /** The other star systems, placed relative to the active one. */
  otherSystems?: DistantSystemInfo[]
  /** Where the active system sits in the galaxy (keeps the sky fixed when switching). */
  systemPos?: [number, number, number]
  /** Fired when a fly-to finishes: make this system the active one. */
  onSwitchSystem?: (id: string) => void
  historyEntries: FossilHistoryEntry[]
  orbitSettings?: OrbitSystemSettings
  onSeedChange: (seed: number) => void
  onBodiesCollide: (collision: BodyCollision) => void
  onSurfaceMemoryPick?: (memory: SurfaceMemoryInfo | null) => void
  /** Body waiting for a collide-target click in the stellar scene. */
  collideSelectMoverId?: string | null
  /** Active chase pair after Collide with… is confirmed. */
  approachPair?: { moverId: string; targetId: string } | null
  onPickCollideTarget?: (targetId: string) => void
  /** Edit-mode helpers: world grid + axes, and the corner axes gizmo. */
  showWorld?: boolean
  showAxesGizmo?: boolean
  /** Visual debug layers (Class 11). */
  debug?: DebugSettings
  onDebugEvent?: (kind: DebugEventKind, text: string) => void
  /** Per-term displacement stats for the current studio rock (null when not computed). */
  onDebugStats?: (stats: Record<string, TermStats> | null) => void
}

type SceneBag = {
  renderer: THREE.WebGLRenderer
  labelRenderer: CSS2DRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  controls: OrbitControls
  rock: THREE.Mesh
  material: THREE.MeshStandardMaterial
  mappingGroup: THREE.Group
  worldGroup: THREE.Group
  axesCorner: {
    scene: THREE.Scene
    camera: THREE.OrthographicCamera
    axes: THREE.AxesHelper
  }
  ambient: THREE.AmbientLight
  hemi: THREE.HemisphereLight
  key: THREE.DirectionalLight
  fill: THREE.DirectionalLight
  rim: THREE.DirectionalLight
  interiorLight: THREE.PointLight
  /** Low-angle sun for the surface walk (crater relief + long shadows). */
  surfaceSun: THREE.DirectionalLight
  /** Planet-local direction toward that sun. */
  surfaceSunDir: THREE.Vector3
  viewportMode: ViewportMode
  orbitSystem: boolean
  interiorView: boolean
  surfaceView: boolean
  surfaceFps: SurfaceFpsState | null
  solar: SolarSystem | null
  solarMeshKey: string
  atmosphere: AtmosphereSystem | null
  atmosphereOn: boolean
  atmospherePlaying: boolean
  seed: number
  clock: THREE.Clock
  collisionLockUntil: number
  surfaceBodyId: string | null
  accretion: AccretionAnim | null
  surfaceGuide: SurfaceGuideState | null
  fx: FxParticleSystem | null
  _fxFoot: THREE.Vector3
  _fxClick: THREE.Vector3
  debugChannels: DisplacementChannels | null
  heatmapMaterial: THREE.MeshLambertMaterial
  timelapse: TimelapseState | null
  timelapseHud: HTMLDivElement
  collisionDebug: CollisionDebug | null
  /** Circling gas halo of the studio gas giant. */
  escapeTail: GasHalo | null
  /** Per-planet halos for gas giants in the stellar system. */
  systemTails: Map<string, GasHalo>
  /** Cloud sea + glowing sky while walking a gas giant. */
  gasScape: GasScape | null
  /** Surface walk: a smoke column rising from every landmark. */
  markPlumes: MarkPlumes | null
  /** Marks already opened this session (their columns stay risen). Keyed by local point. */
  risenMarks: Set<string>
  /** Surface walk: haze ribbons flowing toward the next landmark. */
  mistRibbons: MistRibbons | null
  /** Running collision impact splashes (world space, outlive the merge). */
  splashes: ImpactSplash[]
  /** Single-planet view: near-field stars floating around the stone (parallax depth). */
  spaceDust: SpaceDust
  /** Other star systems' far stars (stellar view). */
  distant: DistantSystems
  /** Camera glide to a star; with switchTo, that system becomes active on arrival. */
  systemFly: {
    fromT: THREE.Vector3
    toT: THREE.Vector3
    fromDir: THREE.Vector3
    turn: THREE.Quaternion
    fromDist: number
    toDist: number
    t: number
    switchTo: string | null
  } | null
  /** Arrived at another system: recentre on it in the same commit that swaps it in. */
  pendingRecenter: THREE.Vector3 | null
  /** handoffKey of the bodies the active solar was built from (system switch hand-over). */
  solarHandoffKey: string
  /** Top-bar Cracks: seconds since the stone started cracking, and its shattered pieces. */
  crackClock: number
  shatter: Shatter | null
  /** Debug: the generator's structures drawn on the stone. */
  structure: StructureViz | null
  /** Show Mapping: framed close-ups of each digit region with leader lines. */
  mapCallouts: MappingCallouts | null
  mapRegions: DigitRegion[]
  /** Interior view: cutaway anatomy (layered cut faces, labels). */
  anatomy: PlanetAnatomy | null
  anatomyPlanes: THREE.Plane[]
  /** Last anatomy camera goal applied, and the glide toward it. */
  anatomyGoalSeen: number
  anatomyCam: { fromP: THREE.Vector3; fromT: THREE.Vector3; t: number } | null
  /** Eye height of the surface walk (higher above a gas giant's cloud deck). */
  surfaceEye: number
  perf: PerfOverlay
  lastBuildMs: number
}

type SurfaceFpsState = {
  /**
   * Walking direction, tangent to the crust. Carried along (re-projected) as the
   * walker moves, so heading never depends on a world "north" that flips at the poles.
   */
  heading: THREE.Vector3
  pitch: number
  keys: Set<string>
  dragging: boolean
  dragMoved: boolean
  downX: number
  downY: number
  lastX: number
  lastY: number
  hoverMemory: boolean
  pickRaycaster: THREE.Raycaster
  raycaster: THREE.Raycaster
  up: THREE.Vector3
  /** Smoothed view-up: mostly radial, so the horizon does not wobble with every facet. */
  camUp: THREE.Vector3
  foot: THREE.Vector3
}

type SurfaceGuideState = {
  el: HTMLDivElement
  arrow: HTMLDivElement
  viewed: Set<string>
  /** Scar opened in the memory card, waiting for close. */
  pendingKey: string | null
  _proj: THREE.Vector3
  _world: THREE.Vector3
  _camFwd: THREE.Vector3
}

const SURFACE_CLICK_SLOP = 6

const HOME = {
  position: new THREE.Vector3(2.55, 1.35, 2.95),
  target: new THREE.Vector3(0, 0, 0),
}

/** Interior = anatomy cutaway seen from outside, looking into the removed x>0, z>0 quarter. */
const INTERIOR_HOME = {
  position: new THREE.Vector3(2.75, 1.45, 2.75),
  target: new THREE.Vector3(0, 0, 0),
}

/** Prefer a front foothold so the first look faces open space. */
const SURFACE_SEEK = new THREE.Vector3(0.35, 0.28, 0.9).normalize()
const _surfaceV = new THREE.Vector3()
const _surfaceF = new THREE.Vector3()
const _surfaceR = new THREE.Vector3()
const _surfaceMove = new THREE.Vector3()
const _surfaceFrom = new THREE.Vector3()
const _surfaceDir = new THREE.Vector3()
const _surfaceUp = new THREE.Vector3(0, 1, 0)

const STUDIO_FOV = 40
const INTERIOR_FOV = 40
/** Vertical FOV. ~68° keeps ~100° horizontal on 16:9 without stretched, "steep" side edges. */
const SURFACE_FOV = 68
/** Low eye = the planet reads large and the horizon dips only a few degrees. */
const SURFACE_EYE_HEIGHT = 0.016
/** Spawn this far (radians of arc) from the landmark being sought, facing it. */
const SURFACE_SPAWN_OFFSET = 0.2
/** Surface walk: how close (radians of arc) to a mark's centre a ground click must land to open it. */
const SURFACE_MARK_PICK = 0.14
/** Above a gas giant: float over the cloud deck, among the taller towers. */
const GAS_EYE_HEIGHT = 0.02
/** Near must stay well below eye height so looking down does not slice the mesh. */
const SURFACE_NEAR = 0.0005
/** Icosphere frequency for the surface walk — dense enough to carve craters into. */
const SURFACE_MESH_DETAIL = 64
/** Walking pace scaled to the lower eye; hold Shift to cover ground faster. */
const SURFACE_MOVE_SPEED = 0.14
const SURFACE_SPRINT = 2.6
/** How much of the local facet normal leaks into the view-up (rest is radial). */
const SURFACE_UP_NORMAL_MIX = 0.2
const SURFACE_LOOK_SENS = 0.0028
const SURFACE_PITCH_MIN = -0.98
const SURFACE_PITCH_MAX = 1.05
const VIEW_SPIN_RAD_PER_SEC = 0.35
const SURFACE_GUIDE_MARGIN = 28
const SURFACE_GUIDE_ABOVE = 42

function clearMapping(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0]!
    group.remove(child)
    child.traverse((obj) => {
      const css = obj as CSS2DObject
      if (css.element?.parentNode) css.element.parentNode.removeChild(css.element)
    })
  }
  disposeMappingShared(group)
}

function disposeMappingShared(group: THREE.Group) {
  const geo = group.userData.sharedGeo as THREE.BufferGeometry | undefined
  const mat = group.userData.sharedMat as THREE.Material | undefined
  geo?.dispose()
  mat?.dispose()
  group.userData.sharedGeo = undefined
  group.userData.sharedMat = undefined
}

function buildWorldHelpers(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0]!
    group.remove(child)
    child.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.geometry) mesh.geometry.dispose()
      const mat = mesh.material
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
      else if (mat) mat.dispose()
      const css = obj as CSS2DObject
      if (css.element?.parentNode) css.element.parentNode.removeChild(css.element)
    })
  }

  const grid = new THREE.GridHelper(6, 12, 0x5a4a36, 0x2a251f)
  grid.position.y = -1.35
  grid.name = 'worldGrid'
  group.add(grid)

  // The planet's X/Y/Z axes belong to the AXES toggle, not WORLD (which is grid + label).
  const axesGroup = new THREE.Group()
  axesGroup.name = 'worldAxes'
  group.add(axesGroup)
  const axes = new THREE.AxesHelper(1.35)
  axesGroup.add(axes)

  const tips: { text: string; color: string; pos: [number, number, number] }[] = [
    { text: 'X', color: '#e05050', pos: [1.45, 0, 0] },
    { text: 'Y', color: '#50b050', pos: [0, 1.45, 0] },
    { text: 'Z', color: '#5080e0', pos: [0, 0, 1.45] },
  ]
  for (const tip of tips) {
    const el = document.createElement('div')
    el.className = 'fossil-axis-label'
    el.style.color = tip.color
    el.textContent = tip.text
    const label = new CSS2DObject(el)
    label.position.set(...tip.pos)
    axesGroup.add(label)
  }

  const worldEl = document.createElement('div')
  worldEl.className = 'fossil-world-label'
  worldEl.textContent = 'World'
  const worldLabel = new CSS2DObject(worldEl)
  worldLabel.position.set(0, -1.35, 2.85)
  worldLabel.name = 'worldLabel'
  group.add(worldLabel)
}

/** Edit studio helpers: WORLD shows the grid + label, AXES the planet's X/Y/Z axes. */
function syncWorldHelpers(bag: SceneBag, studio: boolean, showWorld: boolean, showAxes: boolean) {
  bag.worldGroup.visible = studio && (showWorld || showAxes)
  for (const child of bag.worldGroup.children) {
    const on = child.name === 'worldAxes' ? showAxes : showWorld
    child.visible = on
    // CSS2D labels are DOM: hide them explicitly, a hidden parent alone may not.
    child.traverse((o) => {
      if (o instanceof CSS2DObject) o.visible = on && studio
    })
    if (child instanceof CSS2DObject) child.visible = on && studio
  }
}

const TONE_MAPPING_EXPOSURE = 1.15

function applyStudioLighting(bag: SceneBag, lighting: LightingParams) {
  const k = lighting.key
  bag.ambient.intensity = k * 0.82
  bag.hemi.intensity = k * 0.58
  bag.key.intensity = k * 0.32
  bag.fill.intensity = k * 0.16
  bag.rim.intensity = k * 0.4
  bag.interiorLight.intensity = 0
  bag.renderer.toneMappingExposure = TONE_MAPPING_EXPOSURE
}

/** Surface walk: dim fill, one strong warm sun low on the horizon so relief casts shadow. */
function applySurfaceLighting(bag: SceneBag, lighting: LightingParams) {
  const k = lighting.key
  bag.ambient.intensity = k * 0.34
  bag.hemi.intensity = k * 0.28
  bag.key.intensity = 0
  bag.fill.intensity = k * 0.05
  bag.rim.intensity = 0
  bag.interiorLight.intensity = 0
  bag.surfaceSun.intensity = k * 2.6
  bag.surfaceSun.castShadow = true
  bag.rock.castShadow = true
  bag.rock.receiveShadow = true
  bag.renderer.toneMappingExposure = TONE_MAPPING_EXPOSURE
}

function applyLighting(bag: SceneBag, lighting: LightingParams) {
  bag.surfaceSun.intensity = 0
  bag.surfaceSun.castShadow = false
  bag.rock.castShadow = false
  bag.rock.receiveShadow = false
  if (bag.surfaceView) applySurfaceLighting(bag, lighting)
  else if (bag.interiorView) applyStudioLighting(bag, lighting)
  else applyStudioLighting(bag, lighting)
}

const _sunFoot = new THREE.Vector3()

/** Keep the sun's shadow box centred on the walker so shadows stay crisp nearby. */
function updateSurfaceSun(bag: SceneBag) {
  const fps = bag.surfaceFps
  if (!fps || !bag.surfaceView || bag.surfaceSun.intensity <= 0) return
  bag.rock.localToWorld(_sunFoot.copy(fps.foot))
  bag.surfaceSun.target.position.copy(_sunFoot)
  bag.surfaceSun.position.copy(_sunFoot).addScaledVector(bag.surfaceSunDir, 6)
  bag.surfaceSun.target.updateMatrixWorld()
}

function syncAtmosphere(bag: SceneBag, wireframe: boolean) {
  if (bag.atmosphere) {
    bag.atmosphere.points.visible =
      bag.atmosphereOn &&
      !bag.orbitSystem &&
      !bag.interiorView &&
      !wireframe
  }
}

function isLookAroundView(bag: SceneBag) {
  return bag.interiorView || bag.surfaceView
}

function applyAtmosphereState(bag: SceneBag, params: AtmosphereParams, wireframe: boolean) {
  bag.atmosphereOn = params.visible
  bag.atmospherePlaying = params.playing
  syncAtmosphere(bag, wireframe)
}

function disposeStudioAtmosphere(bag: SceneBag) {
  if (!bag.atmosphere) return
  bag.atmosphere.points.removeFromParent()
  disposeAtmosphere(bag.atmosphere)
  bag.atmosphere = null
}

function rebuildStudioAtmosphere(
  bag: SceneBag,
  seed: number,
  params: AtmosphereParams,
  wireframe: boolean,
) {
  disposeStudioAtmosphere(bag)
  applyAtmosphereState(bag, params, wireframe)
  const atmo = createAtmosphere(bag.rock.geometry, seed, params)
  if (atmo) {
    bag.rock.add(atmo.points)
    bag.atmosphere = atmo
  }
  syncAtmosphere(bag, wireframe)
}

function applyViewportMode(bag: SceneBag, mode: ViewportMode) {
  bag.viewportMode = mode
  bag.worldGroup.visible =
    mode === 'edit' && !bag.orbitSystem && !bag.interiorView && !bag.surfaceView
  syncAtmosphere(bag, bag.material.wireframe)
}

function clearSolar(bag: SceneBag) {
  if (!bag.solar) return
  bag.scene.remove(bag.solar.root)
  disposeSolarSystem(bag.solar)
  bag.solar = null
}

function applyStudioLens(bag: SceneBag) {
  bag.camera.fov = STUDIO_FOV
  bag.camera.near = 0.1
  bag.controls.enablePan = true
  bag.camera.updateProjectionMatrix()
}

/** Snap OrbitControls hard — damping otherwise keeps dragging the view after Reset. */
/** Fly the camera to `star`, ending `dist` away. A direct follow: the look-at point slides to
 *  the star while the camera keeps (nearly) its viewing angle and dollies in — the direction
 *  turns along the shortest arc, so the view never pitches or swings round on the way. */
function startSystemFly(bag: SceneBag, star: THREE.Vector3, dist: number, switchTo: string | null) {
  const offset = bag.camera.position.clone().sub(bag.controls.target)
  const fromDist = Math.max(0.5, offset.length())
  const fromDir = offset.lengthSq() > 1e-8 ? offset.normalize() : new THREE.Vector3(0, 0.5, 1).normalize()
  const toDir = fromDir.clone()
  // Only lift a nearly edge-on view a little, so the orbits read as ellipses on arrival.
  if (toDir.y < 0.25) {
    toDir.y = 0.25
    toDir.normalize()
  }
  bag.systemFly = {
    fromT: bag.controls.target.clone(),
    toT: star.clone(),
    fromDir,
    turn: new THREE.Quaternion().setFromUnitVectors(fromDir, toDir),
    fromDist,
    toDist: dist,
    t: 0,
    switchTo,
  }
  bag.controls.minDistance = Math.min(bag.controls.minDistance, dist * 0.9)
}

const _flyQ = new THREE.Quaternion()
const _flyDir = new THREE.Vector3()
const _flyIdentity = new THREE.Quaternion()

function stepSystemFly(bag: SceneBag, dt: number, onSwitch: (id: string) => void) {
  const f = bag.systemFly
  if (!f) return
  if (!bag.orbitSystem) {
    bag.systemFly = null
    return
  }
  // Longer trips take a little longer.
  const span = 1.1 + Math.min(1.4, f.fromT.distanceTo(f.toT) / 30)
  f.t = Math.min(1, f.t + Math.min(dt, 0.05) / span)
  const e = f.t < 0.5 ? 4 * f.t * f.t * f.t : 1 - Math.pow(-2 * f.t + 2, 3) / 2
  bag.controls.target.lerpVectors(f.fromT, f.toT, e)
  _flyQ.slerpQuaternions(_flyIdentity, f.turn, e)
  _flyDir.copy(f.fromDir).applyQuaternion(_flyQ)
  // Dolly on a log scale so zooming in feels even rather than rushing at the end.
  const dist = f.fromDist * Math.pow(f.toDist / f.fromDist, e)
  bag.camera.position.copy(bag.controls.target).addScaledVector(_flyDir, dist)
  if (f.t < 1) return
  bag.systemFly = null
  if (f.switchTo) {
    // The new system will take the origin. Shifting the camera now would show the old system
    // for a frame before React swaps the bodies in, so the shift waits for that commit.
    bag.pendingRecenter = f.toT.clone()
    onSwitch(f.switchTo)
  }
  bag.controls.update()
}

/** Debug Structure layer: (re)build when the generator inputs change; studio stone only. */
function syncStructureViz(bag: SceneBag, on: boolean, params: FossilParams, cracks: boolean) {
  const studio = !bag.orbitSystem && !bag.surfaceView && !bag.interiorView
  if (!on || !studio) {
    if (bag.structure) {
      disposeStructureViz(bag.structure)
      bag.structure = null
    }
    return
  }
  const key = structureKey(params, cracks)
  if (bag.structure?.key !== key) {
    disposeStructureViz(bag.structure)
    bag.structure = createStructureViz(params, cracks)
    bag.rock.add(bag.structure.group)
  }
  // Markings belong to the whole stone: hide them while it is in pieces.
  const show = !bag.shatter
  bag.structure.group.visible = show
  for (const l of bag.structure.labels) l.visible = show
}

/** Seconds the stone stays cracked (after the ~2.6 s crack-open) before it breaks apart. */
const SHATTER_AFTER = 4

/**
 * Cracks → shatter timeline for the studio stone. The pieces replace the stone while they
 * exist (the stone is moved to a hidden layer, so its children — atmosphere, mapping — stay).
 */
function syncShatter(bag: SceneBag, dt: number, cracksOn: boolean) {
  const studio = !bag.orbitSystem && !bag.surfaceView && !bag.interiorView
  const s = bag.shatter
  // Leaving the studio view, or a rebuilt stone, drops the pieces.
  if (s && (!studio || s.source !== bag.rock.geometry)) {
    disposeShatter(s)
    bag.shatter = null
    bag.rock.layers.set(0)
    bag.crackClock = 0
    if (!cracksOn) setStoneCracks(bag.material, bag.seed, false)
    return
  }
  if (!studio) return
  if (cracksOn) {
    bag.crackClock += Math.min(dt, 0.05)
    if (!bag.shatter && bag.crackClock > SHATTER_AFTER && !bag.material.wireframe) {
      bag.shatter = createShatter(bag.rock.geometry, bag.material, buildRiftCentres(bag.seed), bag.seed)
      if (bag.shatter) bag.scene.add(bag.shatter.group)
    }
    if (bag.shatter) bag.shatter.target = 1
  } else {
    bag.crackClock = 0
    if (bag.shatter) bag.shatter.target = 0
  }
  const sh = bag.shatter
  if (!sh) return
  // Follow the stone (it may spin) and stand in for it.
  sh.group.position.copy(bag.rock.position)
  sh.group.quaternion.copy(bag.rock.quaternion)
  sh.group.scale.copy(bag.rock.scale)
  bag.rock.layers.set(31)
  if (stepShatter(sh, dt)) {
    disposeShatter(sh)
    bag.shatter = null
    bag.rock.layers.set(0)
    // Whole again: now the cracks can close.
    setStoneCracks(bag.material, bag.seed, cracksOn)
  }
}

function snapOrbitControls(
  bag: SceneBag,
  position: THREE.Vector3,
  target: THREE.Vector3,
  distances?: { min: number; max: number },
) {
  const { controls, camera } = bag
  const hadDamping = controls.enableDamping
  controls.enableDamping = false
  if (distances) {
    controls.minDistance = distances.min
    controls.maxDistance = distances.max
  }
  controls.target.copy(target)
  camera.position.copy(position)
  camera.up.set(0, 1, 0)
  controls.update()
  controls.saveState()
  controls.enableDamping = hadDamping
}

function setOrbitCamera(bag: SceneBag, on: boolean) {
  applyStudioLens(bag)
  if (on) {
    // Frame the outermost orbit (apoapsis) instead of a fixed far shot.
    let reach = 0
    for (const p of bag.solar?.planets ?? []) reach = Math.max(reach, p.semiMajor * (1 + p.eccentricity))
    const dist = reach > 0 ? Math.max(6.5, reach * 1.6 + 1.5) : ORBIT_HOME.position.length() * 0.62
    const pos = ORBIT_HOME.position.clone().normalize().multiplyScalar(dist)
    snapOrbitControls(bag, pos, ORBIT_HOME.target, { min: 3, max: 80 })
  } else {
    snapOrbitControls(bag, HOME.position, HOME.target, { min: 1.2, max: 12 })
  }
}

function setInteriorCamera(bag: SceneBag) {
  bag.rock.rotation.set(0, 0, 0)
  bag.camera.fov = INTERIOR_FOV
  bag.camera.near = 0.02
  bag.controls.enablePan = false
  bag.camera.updateProjectionMatrix()
  snapOrbitControls(bag, INTERIOR_HOME.position, INTERIOR_HOME.target, {
    min: 1.4,
    max: 12,
  })
}

function pickSurfaceFoot(geometry: THREE.BufferGeometry, outFoot: THREE.Vector3, outNormal: THREE.Vector3) {
  const pos = geometry.getAttribute('position')
  let best = 0
  let bestScore = -Infinity
  for (let i = 0; i < pos.count; i++) {
    _surfaceV.fromBufferAttribute(pos, i)
    const score = _surfaceV.dot(SURFACE_SEEK)
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  }
  outFoot.fromBufferAttribute(pos, best)
  outNormal.copy(outFoot).normalize()
}

function raycastSurface(
  bag: SceneBag,
  direction: THREE.Vector3,
  outFoot: THREE.Vector3,
  outNormal: THREE.Vector3,
): boolean {
  const fps = bag.surfaceFps
  if (!fps) return false
  _surfaceDir.copy(direction).normalize()
  if (_surfaceDir.lengthSq() < 1e-10) return false
  _surfaceFrom.copy(_surfaceDir).multiplyScalar(6)
  fps.raycaster.set(_surfaceFrom, _surfaceDir.negate())
  const hits = fps.raycaster.intersectObject(bag.rock, false)
  if (hits.length === 0) return false
  const hit = hits[0]!
  outFoot.copy(hit.point)
  if (hit.normal) outNormal.copy(hit.normal).normalize()
  else outNormal.copy(outFoot).normalize()
  sanitizeSurfaceNormal(outFoot, outNormal)
  return true
}

/** Some tangent direction at `up` (used only to seed or rescue a degenerate heading). */
function seedSurfaceHeading(up: THREE.Vector3, out: THREE.Vector3) {
  const right = _surfaceR.crossVectors(_surfaceUp, up)
  if (right.lengthSq() < 1e-8) right.set(1, 0, 0).cross(up)
  right.normalize()
  return out.crossVectors(up, right).normalize()
}

/**
 * Re-project `heading` onto the tangent plane of `up` (parallel transport for small
 * steps), then build the pitched look forward / right from it.
 */
/**
 * A walkable normal must face roughly outward. A stray hit (inner face, re-seated foot during a
 * mesh swap) can return one pointing sideways or inward, which would roll the view and feed back
 * into the next clearance cast — fall back to the outward (radial) direction instead.
 */
function sanitizeSurfaceNormal(foot: THREE.Vector3, normal: THREE.Vector3) {
  const r = foot.length()
  if (r < 1e-6) return
  if (normal.dot(foot) / r < 0.5) normal.copy(foot).multiplyScalar(1 / r)
}

function surfaceLookBasis(
  up: THREE.Vector3,
  heading: THREE.Vector3,
  pitch: number,
  outForward: THREE.Vector3,
  outRight: THREE.Vector3,
) {
  heading.addScaledVector(up, -heading.dot(up))
  if (heading.lengthSq() < 1e-8) seedSurfaceHeading(up, heading)
  heading.normalize()
  outForward.copy(heading)
  outRight.crossVectors(outForward, up).normalize()
  outForward.applyAxisAngle(outRight, pitch).normalize()
  outRight.crossVectors(outForward, up).normalize()
}

const _upTarget = new THREE.Vector3()

/** Ease the view-up toward a mostly radial direction (snap=true sets it outright). */
function updateSurfaceCamUp(fps: SurfaceFpsState, snap: boolean) {
  _upTarget.copy(fps.foot)
  if (_upTarget.lengthSq() < 1e-10) _upTarget.copy(fps.up)
  _upTarget.normalize().multiplyScalar(1 - SURFACE_UP_NORMAL_MIX).addScaledVector(fps.up, SURFACE_UP_NORMAL_MIX)
  if (_upTarget.lengthSq() < 1e-10) return
  _upTarget.normalize()
  if (snap) fps.camUp.copy(_upTarget)
  else fps.camUp.lerp(_upTarget, 0.18).normalize()
}

function applySurfacePose(bag: SceneBag, snap = false) {
  const fps = bag.surfaceFps
  if (!fps) return

  // Re-seat the foot with a short normal cast so steep imprint relief cannot
  // leave the FrontSide lens underground (near-clip tearing).
  _surfaceFrom.copy(fps.foot).addScaledVector(fps.up, 0.5)
  fps.raycaster.set(_surfaceFrom, _surfaceDir.copy(fps.up).negate())
  const clearanceHits = fps.raycaster.intersectObject(bag.rock, false)
  if (clearanceHits.length > 0) {
    const hit = clearanceHits[0]!
    // Ignore distant wrong hits (e.g. far side of the rock through a cave).
    if (hit.distance < 0.65) {
      fps.foot.copy(hit.point)
      if (hit.normal) fps.up.copy(hit.normal).normalize()
      sanitizeSurfaceNormal(fps.foot, fps.up)
    }
  }

  updateSurfaceCamUp(fps, snap)
  surfaceLookBasis(fps.camUp, fps.heading, fps.pitch, _surfaceF, _surfaceR)
  bag.camera.position.copy(fps.foot).addScaledVector(fps.camUp, bag.surfaceEye)
  bag.camera.up.copy(fps.camUp)
  bag.camera.lookAt(_surfaceV.copy(bag.camera.position).add(_surfaceF))
  bag.camera.updateMatrixWorld()
}

function initSurfaceFps(bag: SceneBag, seekDir?: THREE.Vector3 | null) {
  if (!bag.surfaceFps) {
    bag.surfaceFps = {
      heading: new THREE.Vector3(0, 0, -1),
      pitch: -0.12,
      keys: new Set(),
      dragging: false,
      dragMoved: false,
      downX: 0,
      downY: 0,
      lastX: 0,
      lastY: 0,
      hoverMemory: false,
      pickRaycaster: new THREE.Raycaster(),
      raycaster: new THREE.Raycaster(),
      up: new THREE.Vector3(0, 1, 0),
      camUp: new THREE.Vector3(0, 1, 0),
      foot: new THREE.Vector3(),
    }
  }
  const fps = bag.surfaceFps
  fps.keys.clear()
  fps.dragging = false
  const mark = seekDir && seekDir.lengthSq() > 1e-8 ? seekDir.clone().normalize() : null
  fps.pitch = mark ? 0.06 : -0.18
  // With a landmark: start a short walk away from it (not inside its smoke column), facing it.
  let seek = SURFACE_SEEK
  if (mark) {
    const t = new THREE.Vector3().crossVectors(_surfaceUp, mark)
    if (t.lengthSq() < 1e-6) t.set(1, 0, 0).cross(mark)
    t.normalize()
    seek = mark.clone().multiplyScalar(Math.cos(SURFACE_SPAWN_OFFSET)).addScaledVector(t, Math.sin(SURFACE_SPAWN_OFFSET)).normalize()
  }
  pickSurfaceFoot(bag.rock.geometry, fps.foot, fps.up)
  if (!raycastSurface(bag, seek, fps.foot, fps.up)) {
    pickSurfaceFoot(bag.rock.geometry, fps.foot, fps.up)
  }
  updateSurfaceCamUp(fps, true)
  // Face along the local "north" tangent to start; after that heading is carried, not recomputed.
  seedSurfaceHeading(fps.camUp, fps.heading)
  if (mark) {
    const toMark = mark.clone().multiplyScalar(fps.foot.length()).sub(fps.foot)
    toMark.addScaledVector(fps.camUp, -toMark.dot(fps.camUp))
    if (toMark.lengthSq() > 1e-8) fps.heading.copy(toMark.normalize())
  }
}

function setSurfaceCamera(bag: SceneBag, seekDir?: THREE.Vector3 | null) {
  bag.rock.rotation.set(0, 0, 0)
  bag.controls.enabled = false
  bag.camera.fov = SURFACE_FOV
  bag.camera.near = SURFACE_NEAR
  bag.camera.updateProjectionMatrix()
  initSurfaceFps(bag, seekDir)
  applySurfacePose(bag, true)
}

function stepSurfaceFps(bag: SceneBag, dt: number) {
  const fps = bag.surfaceFps
  if (!fps || !bag.surfaceView) return
  // Cap hitch spikes so a long pause does not teleport across the crust.
  const stepDt = Math.min(Math.max(dt, 0), 0.05)

  let forward = 0
  let strafe = 0
  if (fps.keys.has('KeyW') || fps.keys.has('KeyZ')) forward += 1
  if (fps.keys.has('KeyS')) forward -= 1
  if (fps.keys.has('KeyD')) strafe += 1
  if (fps.keys.has('KeyA') || fps.keys.has('KeyQ')) strafe -= 1

  if (forward !== 0 || strafe !== 0) {
    surfaceLookBasis(fps.camUp, fps.heading, fps.pitch, _surfaceF, _surfaceR)
    _surfaceMove.copy(_surfaceF).addScaledVector(fps.camUp, -_surfaceF.dot(fps.camUp))
    if (_surfaceMove.lengthSq() > 1e-8) _surfaceMove.normalize()
    else _surfaceMove.set(0, 0, 0)
    _surfaceMove.multiplyScalar(forward)
    _surfaceMove.addScaledVector(_surfaceR, strafe)
    if (_surfaceMove.lengthSq() > 1e-8) {
      const sprint = fps.keys.has('ShiftLeft') || fps.keys.has('ShiftRight') ? SURFACE_SPRINT : 1
      _surfaceMove.normalize().multiplyScalar(SURFACE_MOVE_SPEED * sprint * stepDt)
      _surfaceV.copy(fps.foot).add(_surfaceMove)
      if (raycastSurface(bag, _surfaceV, fps.foot, fps.up)) {
        applySurfacePose(bag)
      }
    }
  } else {
    applySurfacePose(bag)
  }
}

function leaveSurfaceCamera(bag: SceneBag) {
  if (bag.surfaceFps) {
    bag.surfaceFps.keys.clear()
    bag.surfaceFps.hoverMemory = false
  }
  hideSurfaceGuide(bag)
  if (bag.fx) {
    clearFxParticles(
      bag.fx,
      (i) =>
        bag.fx!.kind[i] === FX_KIND.DUST ||
        bag.fx!.kind[i] === FX_KIND.IMPRINT ||
        bag.fx!.kind[i] === FX_KIND.AMBIENT,
    )
    bag.fx.ambientOn = false
    bag.fx.ambientFade = 0
    bag.fx.dustScarKey = null
    bag.fx.dustFade = 0
    bag.fx.imprintPlaying = false
  }
  bag.controls.enabled = true
  bag.renderer.domElement.style.cursor = ''
}

function scarGuideKey(scar: Pick<PlanetScar, 'fossilId' | 'localPoint'> | SurfaceMemoryInfo) {
  const [x, y, z] = scar.localPoint
  return `${scar.fossilId}|${x.toFixed(3)}|${y.toFixed(3)}|${z.toFixed(3)}`
}

/** Latest impact first, then older impacts, then native landmarks. */
function surfaceGuideOrder(scars: PlanetScar[]): PlanetScar[] {
  const impacts: PlanetScar[] = []
  const natives: PlanetScar[] = []
  for (const scar of scars) {
    if (isImpactScar(scar)) impacts.push(scar)
    else natives.push(scar)
  }
  return [...impacts].reverse().concat([...natives].reverse())
}

function currentGuideScar(bag: SceneBag, body: SystemBody | null): PlanetScar | null {
  const guide = bag.surfaceGuide
  if (!guide || !body) return null
  for (const scar of surfaceGuideOrder(body.planet.scars)) {
    if (!guide.viewed.has(scarGuideKey(scar))) return scar
  }
  return null
}

/** Plain stone (no marks): where the arrow and the haze ribbons lead — just ahead of the spawn. */
function plainGuideDir(out: THREE.Vector3): THREE.Vector3 {
  const seek = out.copy(SURFACE_SEEK)
  const right = new THREE.Vector3().crossVectors(_surfaceUp, seek).normalize()
  const fwd = new THREE.Vector3().crossVectors(seek, right)
  return seek.multiplyScalar(Math.cos(0.3)).addScaledVector(fwd, Math.sin(0.3)).normalize()
}

/**
 * What the arrow and the haze ribbons point at: the next unviewed mark, or — once every mark has
 * been read — the nearest one, so the walk never loses its guide.
 */
function guideOrNearestScar(bag: SceneBag, body: SystemBody | null): PlanetScar | null {
  const next = currentGuideScar(bag, body)
  if (next || !body || body.planet.scars.length === 0) return next
  const foot = bag.surfaceFps?.foot
  if (!foot) return body.planet.scars[0]!
  let best: PlanetScar | null = null
  let bestDot = -Infinity
  const fl = foot.length() || 1
  for (const scar of body.planet.scars) {
    const [x, y, z] = scar.localPoint
    const l = Math.hypot(x, y, z) || 1
    const d = (x * foot.x + y * foot.y + z * foot.z) / (l * fl)
    if (d > bestDot) {
      bestDot = d
      best = scar
    }
  }
  return best
}

function ensureSurfaceGuide(bag: SceneBag, host: HTMLElement) {
  if (bag.surfaceGuide) return bag.surfaceGuide
  const el = document.createElement('div')
  el.className = 'fossil-surface-guide'
  el.hidden = true
  el.setAttribute('aria-hidden', 'true')
  const arrow = document.createElement('div')
  arrow.className = 'fossil-surface-guide__arrow'
  el.appendChild(arrow)
  host.appendChild(el)
  bag.surfaceGuide = {
    el,
    arrow,
    viewed: new Set(),
    pendingKey: null,
    _proj: new THREE.Vector3(),
    _world: new THREE.Vector3(),
    _camFwd: new THREE.Vector3(),
  }
  return bag.surfaceGuide
}

function resetSurfaceGuide(bag: SceneBag) {
  if (!bag.surfaceGuide) return
  bag.surfaceGuide.viewed.clear()
  bag.surfaceGuide.pendingKey = null
  hideSurfaceGuide(bag)
}

function hideSurfaceGuide(bag: SceneBag) {
  const guide = bag.surfaceGuide
  if (!guide) return
  guide.el.hidden = true
}

function clampGuideToEdge(
  sx: number,
  sy: number,
  width: number,
  height: number,
  margin: number,
): { x: number; y: number; angle: number } {
  const cx = width * 0.5
  const cy = height * 0.5
  let dx = sx - cx
  let dy = sy - cy
  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) dy = -1
  const len = Math.hypot(dx, dy) || 1
  dx /= len
  dy /= len

  const left = margin
  const right = width - margin
  const top = margin
  const bottom = height - margin
  const tx = dx > 0 ? (right - cx) / dx : dx < 0 ? (left - cx) / dx : Number.POSITIVE_INFINITY
  const ty = dy > 0 ? (bottom - cy) / dy : dy < 0 ? (top - cy) / dy : Number.POSITIVE_INFINITY
  const t = Math.min(Math.abs(tx), Math.abs(ty))
  return {
    x: cx + dx * t,
    y: cy + dy * t,
    angle: (Math.atan2(dy, dx) * 180) / Math.PI + 90,
  }
}

function updateSurfaceGuideArrow(bag: SceneBag, body: SystemBody | null) {
  const guide = bag.surfaceGuide
  const fps = bag.surfaceFps
  if (!guide || !fps || !bag.surfaceView) {
    hideSurfaceGuide(bag)
    return
  }
  // Always shown on the surface: the next / nearest mark, or the plain stone's guide spot.
  const scar = guideOrNearestScar(bag, body)

  const canvas = bag.renderer.domElement
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  if (width <= 0 || height <= 0) {
    hideSurfaceGuide(bag)
    return
  }

  if (scar) {
    guide._world.set(...scar.localPoint)
    if (guide._world.lengthSq() < 1e-10) guide._world.set(...scar.direction).negate()
  } else {
    plainGuideDir(guide._world)
  }
  if (guide._world.lengthSq() < 1e-10) {
    hideSurfaceGuide(bag)
    return
  }
  guide._world.normalize()
  const lift = 0.045
  guide._world.multiplyScalar(1 + lift)
  bag.rock.localToWorld(guide._world)

  bag.camera.getWorldDirection(guide._camFwd)
  const toTarget = guide._proj.copy(guide._world).sub(bag.camera.position)
  const inFront = toTarget.dot(guide._camFwd) > 0.02

  guide._proj.copy(guide._world).project(bag.camera)
  let sx = (guide._proj.x * 0.5 + 0.5) * width
  let sy = (-guide._proj.y * 0.5 + 0.5) * height
  if (!inFront) {
    // Project behind the camera → push toward the opposite screen edge.
    sx = width * 0.5 - guide._proj.x * width
    sy = height * 0.5 + guide._proj.y * height
  }

  const onScreen =
    inFront &&
    sx >= SURFACE_GUIDE_MARGIN &&
    sx <= width - SURFACE_GUIDE_MARGIN &&
    sy >= SURFACE_GUIDE_MARGIN &&
    sy <= height - SURFACE_GUIDE_MARGIN

  guide.el.hidden = false
  if (onScreen) {
    guide.el.style.left = `${sx}px`
    guide.el.style.top = `${sy - SURFACE_GUIDE_ABOVE}px`
    guide.el.style.transform = 'translate(-50%, -50%) rotate(180deg)'
    guide.el.dataset.mode = 'over'
  } else {
    const edge = clampGuideToEdge(sx, sy, width, height, SURFACE_GUIDE_MARGIN)
    guide.el.style.left = `${edge.x}px`
    guide.el.style.top = `${edge.y}px`
    guide.el.style.transform = `translate(-50%, -50%) rotate(${edge.angle}deg)`
    guide.el.dataset.mode = 'edge'
  }
}

function noteSurfaceMemoryOpened(bag: SceneBag, memory: SurfaceMemoryInfo | null) {
  if (!bag.surfaceGuide || !memory) return
  bag.surfaceGuide.pendingKey = scarGuideKey(memory)
}

function updateSurfaceDustFx(bag: SceneBag, body: SystemBody | null, dt: number) {
  const fx = bag.fx
  const fps = bag.surfaceFps
  if (!fx || !fps || !bag.surfaceView) return
  // The drifting puff mist read as cotton in front of the lens; on the surface the guide
  // ribbons (mistRibbons) carry the haze instead.
  syncAmbientMist(fx, { rock: bag.rock, camera: bag.camera, active: false, dt })
  const scar = currentGuideScar(bag, body)
  bag.rock.localToWorld(bag._fxFoot.copy(fps.foot))
  // The low guide haze is replaced by the landmark smoke columns (markPlumes).
  syncSurfaceDust(fx, {
    rock: bag.rock,
    scar,
    footWorld: bag._fxFoot,
    camera: bag.camera,
    forceHide: true,
  })
}

const _plumeDir = new THREE.Vector3()
const _plumeRay = new THREE.Raycaster()

/**
 * Surface walk: haze ribbons on every surface. With landmarks they spiral into the next one's
 * column; a plain stone (no marks) still gets ribbons, drifting toward a fixed point on the crust.
 */
function syncMistRibbons(bag: SceneBag, body: SystemBody | null, dt: number, viewH: number) {
  if (!bag.surfaceView) {
    if (bag.mistRibbons) {
      disposeMistRibbons(bag.mistRibbons)
      bag.mistRibbons = null
    }
    return
  }
  const target = guideOrNearestScar(bag, body)
  let targetDir: THREE.Vector3
  if (target) targetDir = new THREE.Vector3(...target.localPoint)
  // No marks: converge on the same spot the arrow points at.
  else targetDir = plainGuideDir(new THREE.Vector3())
  const tint = target?.color ?? '#e9eef5'
  const key = `${bag.rock.geometry.uuid}|${targetDir.toArray().map((n) => n.toFixed(4)).join(',')}`
  if (!bag.mistRibbons || bag.mistRibbons.key !== key) {
    disposeMistRibbons(bag.mistRibbons)
    bag.rock.updateMatrixWorld(true)
    const markDir = targetDir
    if (markDir.lengthSq() < 1e-10) return
    markDir.normalize()
    const groundAt = (dir: THREE.Vector3) => {
      _plumeRay.set(dir.clone().multiplyScalar(6), dir.clone().negate())
      const hit = _plumeRay.intersectObject(bag.rock, false)[0]
      return hit ? hit.point.length() : 1
    }
    bag.mistRibbons = createMistRibbons(markDir, groundAt, tint, key)
    bag.scene.add(bag.mistRibbons.points)
  }
  stepMistRibbons(bag.mistRibbons, dt, bag.camera, viewH)
}

/** Surface walk: one smoke column per landmark, rebuilt when the marks or the mesh change. */
function syncMarkPlumes(bag: SceneBag, body: SystemBody | null, dt: number, viewH: number) {
  const scars = bag.surfaceView ? (body?.planet.scars ?? []) : []
  if (scars.length === 0) {
    if (bag.markPlumes) {
      disposeMarkPlumes(bag.markPlumes)
      bag.markPlumes = null
    }
    return
  }
  const key = `${bag.rock.geometry.uuid}|${scars.map((s) => s.localPoint.join(',')).join(';')}`
  if (!bag.markPlumes || bag.markPlumes.key !== key) {
    disposeMarkPlumes(bag.markPlumes)
    bag.rock.updateMatrixWorld(true)
    const marks: PlumeMark[] = []
    scars.forEach((scar, i) => {
      _plumeDir.set(...scar.localPoint)
      if (_plumeDir.lengthSq() < 1e-10) return
      _plumeDir.normalize()
      // Drop onto the actual ground (crater floor) under the mark.
      _plumeRay.set(_plumeDir.clone().multiplyScalar(6), _plumeDir.clone().negate())
      const hit = _plumeRay.intersectObject(bag.rock, false)[0]
      const base = hit ? hit.point.clone() : _plumeDir.clone()
      marks.push({ base, up: _plumeDir.clone(), color: scar.color, seed: ((scar.imprintSeed ?? i * 17) % 997) / 997 })
    })
    bag.markPlumes = createMarkPlumes(marks, key)
    bag.scene.add(bag.markPlumes.points)
    // Columns of marks opened earlier stand at full height straight away.
    for (const k of bag.risenMarks) {
      const [x, y, z] = k.split(',').map(Number)
      riseMarkPlumeNear(bag.markPlumes, new THREE.Vector3(x, y, z), true)
    }
  }
  stepMarkPlumes(bag.markPlumes, dt, bag.camera, viewH)
}

function resolveScarFromMemory(body: SystemBody | null, memory: SurfaceMemoryInfo): PlanetScar | null {
  if (!body) return null
  const key = scarGuideKey(memory)
  return body.planet.scars.find((s) => scarGuideKey(s) === key) ?? null
}

/** Click on bare crust: the scatter burst at the touched point (a small stand-in imprint). */
function triggerSurfaceScatterFx(bag: SceneBag, clientX: number, clientY: number) {
  const fx = bag.fx
  const fps = bag.surfaceFps
  if (!fx || !fps) return
  const rect = bag.renderer.domElement.getBoundingClientRect()
  const ndc = new THREE.Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1,
  )
  fps.pickRaycaster.setFromCamera(ndc, bag.camera)
  const hit = fps.pickRaycaster.intersectObject(bag.rock, false)[0]
  if (!hit) return
  const local = bag.rock.worldToLocal(hit.point.clone())
  const n = local.clone().normalize()
  const scar: PlanetScar = {
    fossilId: 'surface-click',
    color: '#e8e2d6',
    localPoint: [n.x, n.y, n.z],
    direction: [-n.x, -n.y, -n.z],
    radius: 0.07,
    kind: 'native',
    imprintProfile: defaultCircularProfile(),
    imprintSeed: Math.floor(Math.random() * 1e6),
  }
  spawnImprintCascade(fx, { rock: bag.rock, scar, clickWorld: bag._fxClick.copy(hit.point) })
}

function triggerImprintCascadeFx(
  bag: SceneBag,
  body: SystemBody | null,
  memory: SurfaceMemoryInfo,
  clientX: number,
  clientY: number,
) {
  const fx = bag.fx
  if (!fx) return
  const scar = resolveScarFromMemory(body, memory)
  if (!scar) return

  const canvas = bag.renderer.domElement
  const rect = canvas.getBoundingClientRect()
  const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1
  const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1
  const fps = bag.surfaceFps
  let clickWorld = bag._fxClick
  if (fps) {
    fps.pickRaycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), bag.camera)
    const hits = fps.pickRaycaster.intersectObject(bag.rock, false)
    if (hits[0]) clickWorld.copy(hits[0].point)
    else bag.rock.localToWorld(clickWorld.copy(fps.foot))
  } else {
    bag.rock.localToWorld(clickWorld.set(...scar.localPoint).normalize().multiplyScalar(1.03))
  }

  spawnImprintCascade(fx, {
    rock: bag.rock,
    scar,
    clickWorld,
  })
}

function advanceSurfaceGuideAfterClose(bag: SceneBag, body: SystemBody | null) {
  const guide = bag.surfaceGuide
  if (!guide) return
  if (guide.pendingKey) {
    guide.viewed.add(guide.pendingKey)
    guide.pendingKey = null
  }
  // Seat the player near the next unviewed mark so WASD can finish the approach.
  const next = currentGuideScar(bag, body)
  if (next && bag.surfaceView) {
    setSurfaceCamera(bag, new THREE.Vector3(...next.localPoint))
  }
}

function pickSurfaceMemoryFromClient(
  bag: SceneBag,
  body: SystemBody | null,
  clientX: number,
  clientY: number,
): SurfaceMemoryInfo | null {
  const fps = bag.surfaceFps
  if (!body || !fps || body.planet.scars.length === 0) return null
  const canvas = bag.renderer.domElement
  const rect = canvas.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return null
  const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1
  const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1
  fps.pickRaycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), bag.camera)
  const hits = fps.pickRaycaster.intersectObject(bag.rock, false)
  // The smoke column is what marks a landmark from afar — clicking it opens that mark.
  if (bag.markPlumes) {
    const i = pickMarkPlume(bag.markPlumes, fps.pickRaycaster.ray, hits[0]?.distance ?? Infinity)
    const m = i >= 0 ? bag.markPlumes.marks[i] : undefined
    if (m) {
      const fromPlume = pickScarMemoryAt(body.planet.scars, bag.rock.worldToLocal(m.base.clone()))
      if (fromPlume) return fromPlume
    }
  }
  // On the ground only the mark itself opens its card (a tight ring round its centre, the
  // smoke rises from there); everywhere else a click just bursts the surface grains.
  const nearMark = (m: SurfaceMemoryInfo | null, at: THREE.Vector3) => {
    if (!m) return null
    const c = new THREE.Vector3(...m.localPoint)
    if (c.lengthSq() < 1e-10 || at.lengthSq() < 1e-10) return null
    return c.angleTo(at) <= SURFACE_MARK_PICK ? m : null
  }
  if (hits.length === 0) return nearMark(pickScarMemoryAt(body.planet.scars, fps.foot), fps.foot)
  const local = bag.rock.worldToLocal(hits[0]!.point.clone())
  return nearMark(pickScarMemoryAt(body.planet.scars, local), local)
}

function applyCameraRig(bag: SceneBag) {
  if (bag.orbitSystem) setOrbitCamera(bag, true)
  else if (bag.interiorView) setInteriorCamera(bag)
  else if (bag.surfaceView) setSurfaceCamera(bag)
  else setOrbitCamera(bag, false)
}

/** Interior view: keep the anatomy cutaway in step with the current body and its material. */
function syncAnatomy(bag: SceneBag, dt: number, kind: SurfaceKind, viewH: number) {
  if (!bag.interiorView || bag.orbitSystem) {
    if (bag.anatomy) {
      disposePlanetAnatomy(bag.anatomy)
      bag.anatomy = null
      bag.anatomyCam = null
      bag.material.visible = true
    }
    return
  }
  const key = `${kind}:${bag.rock.geometry.uuid}`
  if (!bag.anatomy || bag.anatomy.key !== key) {
    disposePlanetAnatomy(bag.anatomy)
    bag.anatomy = createPlanetAnatomy(bag.rock.geometry, kind, bag.seed || 1, bag.anatomyPlanes, key, {
      container: bag.renderer.domElement.parentElement ?? document.body,
      canvas: bag.renderer.domElement,
      camera: bag.camera,
    })
    bag.rock.add(bag.anatomy.group)
    bag.anatomyGoalSeen = bag.anatomy.goalVersion
    bag.anatomyCam = null
  }
  const a = bag.anatomy
  stepPlanetAnatomy(a, dt, bag.camera, viewH)
  // Outer surface of the stone fades out of the plate once the layers separate.
  bag.material.visible = !a.hideRock
  // Glide the camera to frame the cutaway / the stacked plate / the opened layer.
  if (a.goalVersion !== bag.anatomyGoalSeen) {
    bag.anatomyGoalSeen = a.goalVersion
    bag.anatomyCam = { fromP: bag.camera.position.clone(), fromT: bag.controls.target.clone(), t: 0 }
    bag.controls.minDistance = Math.min(bag.controls.minDistance, a.goal.minDistance)
  }
  const cam = bag.anatomyCam
  if (cam) {
    cam.t = Math.min(1, cam.t + Math.min(dt, 0.05) / 1.2)
    const e = cam.t * cam.t * (3 - 2 * cam.t)
    bag.camera.position.lerpVectors(cam.fromP, a.goal.position, e)
    bag.controls.target.lerpVectors(cam.fromT, a.goal.target, e)
    if (cam.t >= 1) {
      bag.anatomyCam = null
      bag.controls.minDistance = a.goal.minDistance
    }
  }
}

/** Gas giant walk: swap the starfield for the cloud sea, glowing haze and fog (and back). */
function syncGasScape(bag: SceneBag, dt: number, active: boolean) {
  if (!active) {
    if (bag.gasScape) {
      disposeGasScape(bag.gasScape)
      bag.gasScape = null
      bag.scene.fog = null
    }
    bag.surfaceEye = SURFACE_EYE_HEIGHT
    return
  }
  if (!bag.gasScape) {
    bag.gasScape = createGasScape()
    bag.scene.add(bag.gasScape.group)
    bag.scene.fog = bag.gasScape.fog
  }
  bag.surfaceEye = GAS_EYE_HEIGHT
  const fps = bag.surfaceFps
  if (!fps) return
  stepGasScape(bag.gasScape, dt, {
    camera: bag.camera,
    foot: fps.foot,
    up: fps.camUp,
    sunDir: bag.surfaceSunDir,
    seed: bag.seed || 1,
  })
}

/** Studio gas giant's spin axis: tipped toward the camera so the circling disk reads open. */
const STUDIO_HALO_AXIS = new THREE.Vector3(0.12, 1, 0.3).normalize()
const _tailCenter = new THREE.Vector3()
const _tailLight = new THREE.Vector3()
const _tailAxis = new THREE.Vector3()
const _tailScale = new THREE.Vector3()
const _starWorld = new THREE.Vector3()

/** Light belt-zone colours of a gas palette for the halo (zones inside, belts outside). */
function haloColors(colors: string[] | undefined) {
  const list = colors && colors.length ? colors : ['#f4e6cf', '#d98a5a']
  return { inner: list[0]!, outer: list[Math.min(1, list.length - 1)]! }
}

/**
 * Circling gas. Studio: one halo at the slider strength. System: every gas giant carries its own
 * halo, orbiting in its equatorial plane and lit from the star.
 */
function syncEscapeTails(bag: SceneBag, dt: number, params: FossilParams, bodies: SystemBody[], viewH: number) {
  const fov = bag.camera.fov
  const s = params.surface
  const studio =
    !bag.orbitSystem && !isLookAroundView(bag) && bag.surfaceBodyId === null && s?.kind === 'gas' && s.escape > 0
  if (studio) {
    if (!bag.escapeTail) {
      bag.escapeTail = createGasHalo()
      bag.scene.add(bag.escapeTail.points)
    }
    const bs = bag.rock.geometry.boundingSphere
    stepGasHalo(bag.escapeTail, dt, {
      center: _tailCenter.set(0, 0, 0),
      radius: (bs?.radius ?? 1) * bag.rock.scale.x * 0.97,
      axis: STUDIO_HALO_AXIS,
      toLight: _tailLight.copy(bag.key.position).normalize(),
      strength: s.escape,
      colors: haloColors(params.stoneColors),
      fov,
      viewportHeight: viewH,
    })
  } else if (bag.escapeTail) {
    disposeGasHalo(bag.escapeTail)
    bag.escapeTail = null
  }

  const alive = new Set<string>()
  if (bag.orbitSystem && bag.solar) {
    bag.solar.root.updateMatrixWorld(true)
    bag.solar.star.getWorldPosition(_starWorld)
    for (const planet of bag.solar.planets) {
      const params = bodies.find((b) => b.id === planet.id)?.planet.params
      const surf = params?.surface
      if (!surf || surf.kind !== 'gas' || surf.escape <= 0) continue
      alive.add(planet.id)
      let tail = bag.systemTails.get(planet.id)
      if (!tail) {
        tail = createGasHalo(5000)
        bag.scene.add(tail.points)
        bag.systemTails.set(planet.id, tail)
      }
      planet.holder.getWorldPosition(_tailCenter)
      _tailLight.copy(_starWorld).sub(_tailCenter)
      if (_tailLight.lengthSq() < 1e-8) _tailLight.set(1, 0, 0)
      _tailAxis.set(0, 1, 0).transformDirection(planet.mesh.matrixWorld)
      planet.mesh.getWorldScale(_tailScale)
      stepGasHalo(tail, dt, {
        center: _tailCenter,
        radius: planet.meanRadius * _tailScale.x,
        axis: _tailAxis,
        toLight: _tailLight,
        strength: surf.escape,
        colors: haloColors(params?.stoneColors),
        fov,
        viewportHeight: viewH,
        // Planets are drawn small here; exaggerate the haze so it stays readable.
        sizeMul: 2.2,
      })
    }
  }
  for (const [id, tail] of bag.systemTails) {
    if (alive.has(id)) continue
    disposeGasHalo(tail)
    bag.systemTails.delete(id)
  }
}

/** Heatmap / timelapse only make sense on the studio fossil (not system bodies, interior or walk). */
function studioDebugOk(bag: SceneBag) {
  return !bag.orbitSystem && !bag.interiorView && !bag.surfaceView && bag.surfaceBodyId === null
}

/**
 * Pick the rock's material: the vertex-colour heatmap while a heatmap channel or timelapse is
 * active, otherwise the stone shader. Channels are re-sampled lazily after each rebuild.
 */
function applyDebugMaterial(
  bag: SceneBag,
  debug: DebugSettings,
  params: FossilParams,
  onStats?: (stats: Record<string, TermStats> | null) => void,
) {
  const tl = bag.timelapse
  const tlStage = tl ? TIMELAPSE_STAGES[tl.stage] : null
  const tlColoring = tl !== null && tl.stage < TIMELAPSE_STAGES.length - 1
  const wantHeat = studioDebugOk(bag) && (debug.heatmap !== 'off' || tlColoring)

  if (wantHeat && !bag.debugChannels) {
    bag.debugChannels = computeDisplacementChannels(params, bag.rock.geometry)
    onStats?.(bag.debugChannels?.stats ?? null)
  }
  if (!wantHeat || !bag.debugChannels) {
    if (bag.rock.material !== bag.material) bag.rock.material = bag.material
    return
  }
  const channel = tlColoring ? (tlStage?.term ?? 'dominant') : debug.heatmap
  if (channel === 'off') return
  writeHeatmapColors(bag.rock.geometry, bag.debugChannels, channel)
  bag.heatmapMaterial.wireframe = bag.material.wireframe
  if (bag.rock.material !== bag.heatmapMaterial) bag.rock.material = bag.heatmapMaterial
}

function renderTimelapseHud(bag: SceneBag) {
  const tl = bag.timelapse
  const hud = bag.timelapseHud
  if (!tl) {
    hud.hidden = true
    return
  }
  hud.hidden = false
  const stage = TIMELAPSE_STAGES[tl.stage]!
  const steps = TIMELAPSE_STAGES.map((s, i) => {
    const cls = i < tl.stage ? 'done' : i === tl.stage ? 'on' : ''
    const dot = s.term ? TERM_INFO[s.term].color : '#888'
    return `<li class="${cls}"><i style="background:${dot}"></i>${s.title.split(' · ')[0]}</li>`
  }).join('')
  const share = stage.term ? tl.ch.stats[stage.term].share : 0
  const formula = stage.term
    ? `<div class="fossil-timelapse__formula">${TERM_INFO[stage.term].formula}` +
      (share < 0.005 ? ' · <em>inactive — contributes 0% of relief</em>' : ` · ${(share * 100).toFixed(0)}% of relief`) +
      `</div>`
    : ''
  const weights = TERM_KEYS.map((k) => `${k} ${tl.weights[k].toFixed(2)}`).join(' · ')
  hud.innerHTML =
    `<div class="fossil-timelapse__title">Stage ${tl.stage + 1}/${TIMELAPSE_STAGES.length} — ${stage.title}</div>` +
    formula +
    `<ol class="fossil-timelapse__steps">${steps}</ol>` +
    `<div class="fossil-timelapse__weights">r = base + Σ wₖ·termₖ  ·  ${weights}</div>`
}

const FossilCanvas = forwardRef<FossilCanvasHandle, FossilCanvasProps>(function FossilCanvas(
  {
    params,
    lighting,
    atmosphere,
    revision,
    wireframe,
    showMapping,
    viewportMode,
    orbitSystem,
    interiorView,
    surfaceView,
    systemBodies,
    surfaceBody,
    studioPlanet = null,
    memoryNote = '',
    spin = false,
    starKind = 'yellow',
    cracks = false,
    otherSystems = [],
    systemPos,
    onSwitchSystem,
    historyEntries,
    orbitSettings = DEFAULT_ORBIT_SYSTEM,
    onSeedChange,
    onBodiesCollide,
    onSurfaceMemoryPick,
    collideSelectMoverId = null,
    approachPair = null,
    onPickCollideTarget,
    debug = DEFAULT_DEBUG,
    showWorld = true,
    showAxesGizmo = true,
    onDebugEvent,
    onDebugStats,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const bagRef = useRef<SceneBag | null>(null)
  const paramsRef = useRef(params)
  const lightingRef = useRef(lighting)
  const atmosphereRef = useRef(atmosphere)
  const showMappingRef = useRef(showMapping)
  const viewportModeRef = useRef(viewportMode)
  const orbitSystemRef = useRef(orbitSystem)
  const interiorViewRef = useRef(interiorView)
  const surfaceViewRef = useRef(surfaceView)
  const systemBodiesRef = useRef(systemBodies)
  const surfaceBodyRef = useRef(surfaceBody)
  const studioPlanetRef = useRef(studioPlanet)
  const memoryNoteRef = useRef(memoryNote)
  memoryNoteRef.current = memoryNote
  const spinRef = useRef(spin)
  spinRef.current = spin
  const cracksRef = useRef(cracks)
  cracksRef.current = cracks
  const starKindRef = useRef(starKind)
  starKindRef.current = starKind
  const systemPosRef = useRef(new THREE.Vector3())
  systemPosRef.current.set(...(systemPos ?? [0, 0, 0]))
  const otherSystemsRef = useRef(otherSystems)
  otherSystemsRef.current = otherSystems
  const onSwitchSystemRef = useRef(onSwitchSystem)
  onSwitchSystemRef.current = onSwitchSystem
  /**
   * The body walked on the surface. A system planet carries its own landmarks; the studio fossil
   * gets a stand-in body with one origin landmark (its digits + memory note), so the arrow, the
   * smoke column, the mist ribbons and the memory card all work there too.
   */
  const studioWalkRef = useRef<{ key: string; body: SystemBody; bornAt: number } | null>(null)
  const walkBody = (): SystemBody | null => {
    if (surfaceBodyRef.current) return surfaceBodyRef.current
    const bag = bagRef.current
    if (!bag) return null
    const p = paramsRef.current
    const note = memoryNoteRef.current ?? ''
    const key = `${p.digits}|${note}|${bag.seed}|${bag.rock.geometry.uuid}`
    const prev = studioWalkRef.current
    if (prev && prev.key === key) return prev.body
    const dir = plainGuideDir(new THREE.Vector3())
    const bornAt = prev?.bornAt ?? Date.now()
    const landmark: PlanetScar = {
      fossilId: 'studio',
      color: '#b98a5e',
      localPoint: [dir.x, dir.y, dir.z],
      direction: [-dir.x, -dir.y, -dir.z],
      radius: defaultNativeRadius(),
      kind: 'native',
      digits: p.digits,
      memoryNote: note,
      imprintProfile: defaultCircularProfile(),
      imprintSeed: bag.seed || 1,
      record: { at: bornAt },
    }
    const body = {
      id: 'studio-walk',
      label: p.digits,
      sourceEntryIds: [],
      planet: { baseId: 'studio', digits: p.digits, seed: bag.seed || 1, params: p, scars: [landmark] },
    } as unknown as SystemBody
    studioWalkRef.current = { key, body, bornAt }
    return body
  }
  const historyRef = useRef(historyEntries)
  const orbitSettingsRef = useRef(orbitSettings)
  const wireframeRef = useRef(wireframe)
  const onSeedChangeRef = useRef(onSeedChange)
  const onBodiesCollideRef = useRef(onBodiesCollide)
  const onSurfaceMemoryPickRef = useRef(onSurfaceMemoryPick)
  const collideSelectMoverIdRef = useRef(collideSelectMoverId)
  const approachPairRef = useRef(approachPair)
  const onPickCollideTargetRef = useRef(onPickCollideTarget)
  const debugRef = useRef(debug)
  const showWorldRef = useRef(showWorld)
  const showAxesGizmoRef = useRef(showAxesGizmo)
  showWorldRef.current = showWorld
  showAxesGizmoRef.current = showAxesGizmo
  const onDebugEventRef = useRef(onDebugEvent)
  const onDebugStatsRef = useRef(onDebugStats)
  const orbitPickRaycaster = useRef(new THREE.Raycaster())
  const orbitPickNdc = useRef(new THREE.Vector2())

  useEffect(() => {
    paramsRef.current = params
  }, [params])
  useEffect(() => {
    lightingRef.current = lighting
    const bag = bagRef.current
    if (bag) applyLighting(bag, lighting)
  }, [lighting])
  useEffect(() => {
    const prev = atmosphereRef.current
    atmosphereRef.current = atmosphere
    const bag = bagRef.current
    if (!bag) return
    applyAtmosphereState(bag, atmosphere, wireframeRef.current)
    for (const e of bag.distant.entries) setSolarAtmosphereState(e.solar, atmosphere.visible, wireframeRef.current)
    if (bag.orbitSystem) {
      setSolarAtmosphereState(bag.solar, atmosphere.visible, wireframeRef.current)
      return
    }
    const countChanged = prev.amount !== atmosphere.amount || prev.height !== atmosphere.height
    if (countChanged || !bag.atmosphere) {
      rebuildStudioAtmosphere(bag, bag.seed, atmosphere, wireframeRef.current)
    } else if (bag.atmosphere) {
      applyAtmosphereLook(bag.atmosphere, atmosphere)
    }
  }, [atmosphere])
  useEffect(() => {
    showMappingRef.current = showMapping
  }, [showMapping])
  useEffect(() => {
    viewportModeRef.current = viewportMode
    const bag = bagRef.current
    if (bag) applyViewportMode(bag, viewportMode)
  }, [viewportMode])
  useEffect(() => {
    onSeedChangeRef.current = onSeedChange
  }, [onSeedChange])
  useEffect(() => {
    onBodiesCollideRef.current = onBodiesCollide
  }, [onBodiesCollide])
  useEffect(() => {
    onSurfaceMemoryPickRef.current = onSurfaceMemoryPick
  }, [onSurfaceMemoryPick])
  useEffect(() => {
    collideSelectMoverIdRef.current = collideSelectMoverId
    const bag = bagRef.current
    if (!bag) return
    bag.renderer.domElement.style.cursor = collideSelectMoverId ? 'crosshair' : ''
  }, [collideSelectMoverId])
  useEffect(() => {
    approachPairRef.current = approachPair
  }, [approachPair])
  useEffect(() => {
    onPickCollideTargetRef.current = onPickCollideTarget
  }, [onPickCollideTarget])
  useEffect(() => {
    historyRef.current = historyEntries
  }, [historyEntries])
  useEffect(() => {
    systemBodiesRef.current = systemBodies
  }, [systemBodies])
  useEffect(() => {
    surfaceBodyRef.current = surfaceBody
  }, [surfaceBody])
  useEffect(() => {
    orbitSettingsRef.current = orbitSettings
  }, [orbitSettings])
  useEffect(() => {
    wireframeRef.current = wireframe
  }, [wireframe])
  useEffect(() => {
    onDebugEventRef.current = onDebugEvent
    onDebugStatsRef.current = onDebugStats
  }, [onDebugEvent, onDebugStats])
  useEffect(() => {
    debugRef.current = debug
    const bag = bagRef.current
    if (!bag) return
    applyDebugMaterial(bag, debug, paramsRef.current, onDebugStatsRef.current)
    bag.perf.el.hidden = !debug.perfOverlay
    if (bag.collisionDebug) bag.collisionDebug.group.visible = debug.collisionRadii
  }, [debug])

  useImperativeHandle(ref, () => ({
    resetView: () => {
      const bag = bagRef.current
      if (!bag) return
      if (bag.orbitSystem) {
        setOrbitCamera(bag, true)
        return
      }
      if (bag.interiorView) {
        setInteriorCamera(bag)
        return
      }
      if (bag.surfaceView) {
        setSurfaceCamera(bag)
        return
      }
      // Studio rock: upright mesh + home camera (clear orbit damping so it sticks).
      bag.rock.rotation.set(0, 0, 0)
      applyStudioLens(bag)
      snapOrbitControls(bag, HOME.position, HOME.target, { min: 1.2, max: 12 })
    },
    captureThumbnail: () => {
      const bag = bagRef.current
      if (!bag) return null
      // Prefer solo rock for library thumbs even if orbit is visible
      const wasOrbit = bag.orbitSystem
      const solarVisible = bag.solar?.root.visible ?? false
      const atmoWas = bag.atmosphere?.points.visible ?? false
      if (bag.atmosphere) bag.atmosphere.points.visible = false
      // Library thumbs always show the stone, never a debug heatmap.
      const rockMat = bag.rock.material
      bag.rock.material = bag.material
      const collisionVis = bag.collisionDebug?.group.visible ?? false
      if (bag.collisionDebug) bag.collisionDebug.group.visible = false
      const tailVis = bag.escapeTail?.points.visible ?? false
      if (bag.escapeTail) bag.escapeTail.points.visible = false
      if (wasOrbit && bag.solar) {
        bag.solar.root.visible = false
        bag.rock.visible = true
      }
      bag.controls.update()
      bag.renderer.render(bag.scene, bag.camera)
      let data: string | null = null
      try {
        data = bag.renderer.domElement.toDataURL('image/jpeg', 0.72)
      } catch {
        data = null
      }
      if (bag.atmosphere) bag.atmosphere.points.visible = atmoWas
      bag.rock.material = rockMat
      if (bag.collisionDebug) bag.collisionDebug.group.visible = collisionVis
      if (bag.escapeTail) bag.escapeTail.points.visible = tailVis
      if (wasOrbit && bag.solar) {
        bag.solar.root.visible = solarVisible
        bag.rock.visible = false
      }
      return data
    },
    exportSTL: (filename = 'data-fossil.stl') => {
      const bag = bagRef.current
      if (!bag) return
      const exporter = new STLExporter()
      const result = exporter.parse(bag.rock, { binary: true })
      const blob =
        result instanceof DataView
          ? new Blob([result], { type: 'application/octet-stream' })
          : new Blob([result], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
    },
    getSolarPhases: () => captureSolarPhases(bagRef.current?.solar ?? null),
    flyToSystem: (id: string) => {
      const bag = bagRef.current
      if (!bag?.orbitSystem) return false
      const sys = otherSystemsRef.current.find((s) => s.id === id)
      if (!sys) return false
      startSystemFly(bag, new THREE.Vector3(...sys.offset), 7.5, id)
      return true
    },
    cancelAccretion: () => {
      const bag = bagRef.current
      if (!bag?.accretion) return
      disposeAccretionAnim(bag.accretion)
      bag.accretion = null
      bag.collisionLockUntil = performance.now() + 400
    },
    notifySurfaceMemoryClosed: () => {
      const bag = bagRef.current
      if (!bag) return
      advanceSurfaceGuideAfterClose(bag, walkBody())
      updateSurfaceGuideArrow(bag, walkBody())
    },
    playTimelapse: () => {
      const bag = bagRef.current
      if (!bag) return
      if (!studioDebugOk(bag)) {
        onDebugEventRef.current?.('timelapse', 'Timelapse needs the studio rock (leave system / interior / surface).')
        return
      }
      if (bag.timelapse) restoreFinalPositions(bag.rock.geometry, bag.timelapse.ch)
      const ch = bag.debugChannels ?? computeDisplacementChannels(paramsRef.current, bag.rock.geometry)
      if (!ch) return
      bag.debugChannels = ch
      onDebugStatsRef.current?.(ch.stats)
      bag.timelapse = startTimelapse(ch)
      onDebugEventRef.current?.(
        'timelapse',
        `Timelapse start · ${ch.count} verts · terms re-sampled in ${ch.sampleMs.toFixed(1)} ms`,
      )
    },
  }))

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    // Space is drawn by a separate volumetric cosmos pass (see animate).
    scene.background = null
    const cosmos = createCosmosSpace()

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    camera.position.copy(HOME.position)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = TONE_MAPPING_EXPOSURE
    renderer.shadowMap.enabled = true
    // Interior anatomy cutaway clips the stone per material.
    renderer.localClippingEnabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.autoClear = false
    container.appendChild(renderer.domElement)

    const labelRenderer = new CSS2DRenderer()
    labelRenderer.setSize(container.clientWidth, container.clientHeight)
    labelRenderer.domElement.className = 'fossil-label-layer'
    labelRenderer.domElement.style.pointerEvents = 'none'
    container.appendChild(labelRenderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.target.copy(HOME.target)
    controls.minDistance = 1.2
    controls.maxDistance = 12

    const k0 = lightingRef.current.key
    const ambient = new THREE.AmbientLight(0xd4d1cb, k0 * 0.82)
    const hemi = new THREE.HemisphereLight(0xe8e4de, 0xa8a49c, k0 * 0.58)
    const key = new THREE.DirectionalLight(0xf0ece6, k0 * 0.32)
    key.position.set(2.8, 4.2, 3)
    const fill = new THREE.DirectionalLight(0xc8c5bf, k0 * 0.16)
    fill.position.set(-3.2, 1.6, 2.4)
    // Warm starlight rim so silhouettes separate from black space.
    const rim = new THREE.DirectionalLight(0xffc98f, k0 * 0.4)
    rim.position.set(-1.6, 2.8, -3.4)
    const interiorLight = new THREE.PointLight(0xf2eee8, 0, 4.2, 1.35)
    scene.add(ambient, hemi, key, fill, rim, interiorLight)
    // Surface-walk sun: off until the surface view turns it on.
    const surfaceSun = new THREE.DirectionalLight(0xffd8a6, 0)
    surfaceSun.castShadow = false
    surfaceSun.shadow.mapSize.set(2048, 2048)
    surfaceSun.shadow.camera.left = -0.75
    surfaceSun.shadow.camera.right = 0.75
    surfaceSun.shadow.camera.top = 0.75
    surfaceSun.shadow.camera.bottom = -0.75
    surfaceSun.shadow.camera.near = 0.5
    surfaceSun.shadow.camera.far = 12
    surfaceSun.shadow.bias = -0.0004
    surfaceSun.shadow.normalBias = 0.004
    surfaceSun.shadow.radius = 3
    scene.add(surfaceSun, surfaceSun.target)

    const material = createStoneMaterial()
    enableStoneNoiseMaterial(material)
    // The editor's stone grows new crack networks out from their centres.
    material.userData.crackAnimate = true
    // Studio reflections for metal / glass / water. Each surface class sets its own
    // envMapIntensity, and plain rock uses 0, so the original stone look is unchanged.
    const studioEnv = createStudioEnvironment(renderer)
    setSharedStudioEnvironment(studioEnv)
    // Background-compile every surface variant so first picks do not freeze the page.
    window.setTimeout(() => void prewarmSurfacePrograms(renderer, scene, camera), 1500)

    const rock = new THREE.Mesh(new THREE.BufferGeometry(), material)
    scene.add(rock)

    const mappingGroup = new THREE.Group()
    mappingGroup.visible = false
    rock.add(mappingGroup)

    const worldGroup = new THREE.Group()
    buildWorldHelpers(worldGroup)
    worldGroup.visible = viewportModeRef.current === 'edit'
    scene.add(worldGroup)

    /** Show Mapping: build / refresh the callout sheet and its close-up photos. */
    const syncMapCallouts = () => {
      const active =
        showMappingRef.current &&
        bag.mappingGroup.visible &&
        !bag.orbitSystem &&
        !isLookAroundView(bag) &&
        bag.mapRegions.length > 0
      if (!active) {
        if (bag.mapCallouts) {
          disposeMappingCallouts(bag.mapCallouts)
          bag.mapCallouts = null
        }
        return
      }
      const key = `${bag.rock.geometry.uuid}|${bag.mapRegions.map((r) => r.digit).join('')}`
      if (!bag.mapCallouts || bag.mapCallouts.key !== key) {
        disposeMappingCallouts(bag.mapCallouts)
        bag.rock.updateMatrixWorld(true)
        const ray = new THREE.Raycaster()
        const items: CalloutItem[] = bag.mapRegions.map((r) => {
          const dir = new THREE.Vector3(...r.center).normalize()
          const worldDir = dir.clone().transformDirection(bag.rock.matrixWorld)
          const origin = bag.rock.getWorldPosition(new THREE.Vector3()).addScaledVector(worldDir, 8)
          ray.set(origin, worldDir.clone().negate())
          const hit = ray.intersectObject(bag.rock, false)[0]
          const local = hit ? bag.rock.worldToLocal(hit.point.clone()) : dir.clone()
          return { index: r.index, digit: r.digit, bump: r.bumpStrength, local, dir }
        })
        bag.mapCallouts = createMappingCallouts(container, items, key)
      }
      const c = bag.mapCallouts
      if (c.needsCapture) {
        c.needsCapture = false
        setCalloutImages(c, captureCloseups(c.items))
        // Redraw the real frame in the same task, so the close-up renders never reach the screen.
        bag.renderer.clear()
        cosmos.render(bag.renderer, bag.camera, bag.orbitSystem ? systemPosRef.current : undefined)
        bag.renderer.clearDepth()
        bag.renderer.render(bag.scene, bag.camera)
      }
      updateMappingCallouts(c, bag.camera, bag.rock, container)
    }

    /** Render a framed close-up of each region (straight off the canvas, cropped square). */
    const captureCloseups = (items: CalloutItem[]): string[] => {
      const canvas = bag.renderer.domElement
      const W = canvas.width
      const H = canvas.height
      const side = Math.floor(Math.min(W, H) * 0.9)
      const out = document.createElement('canvas')
      out.width = 168
      out.height = 168
      const ctx = out.getContext('2d')
      if (!ctx || side <= 0) return items.map(() => '')
      const cam = new THREE.PerspectiveCamera(30, W / H, 0.005, 60)
      const hidden: Array<[THREE.Object3D, boolean]> = []
      const hide = (o: THREE.Object3D | null | undefined) => {
        if (!o) return
        hidden.push([o, o.visible])
        o.visible = false
      }
      hide(bag.worldGroup)
      hide(bag.atmosphere?.points)
      hide(bag.fx?.root)
      hide(bag.escapeTail?.points)
      hide(bag.spaceDust.points)
      const urls = items.map((it) => {
        const p = bag.rock.localToWorld(it.local.clone())
        const n = it.dir.clone().transformDirection(bag.rock.matrixWorld)
        const t = new THREE.Vector3(0, 1, 0).cross(n)
        if (t.lengthSq() < 1e-6) t.set(1, 0, 0).cross(n)
        t.normalize()
        // Slightly oblique so the relief casts readable shading.
        cam.position.copy(p).addScaledVector(n, 0.62).addScaledVector(t, 0.42)
        cam.up.copy(new THREE.Vector3().crossVectors(n, t))
        // Aim a little past the site so the planet's edge and space frame the shot.
        cam.lookAt(p.clone().addScaledVector(t, -0.08))
        cam.updateMatrixWorld()
        bag.renderer.clear()
        bag.renderer.render(bag.scene, cam)
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, out.width, out.height)
        ctx.drawImage(canvas, (W - side) / 2, (H - side) / 2, side, side, 0, 0, out.width, out.height)
        return out.toDataURL('image/jpeg', 0.86)
      })
      for (const [o, v] of hidden) o.visible = v
      return urls
    }

    const axesScene = new THREE.Scene()
    const axesCam = new THREE.OrthographicCamera(-1.4, 1.4, 1.4, -1.4, 0.1, 10)
    axesCam.position.set(0, 0, 4)
    const cornerAxes = new THREE.AxesHelper(1)
    axesScene.add(cornerAxes)

    const bag: SceneBag = {
      renderer,
      labelRenderer,
      scene,
      camera,
      controls,
      rock,
      material,
      mappingGroup,
      worldGroup,
      axesCorner: { scene: axesScene, camera: axesCam, axes: cornerAxes },
      ambient,
      hemi,
      key,
      fill,
      rim,
      interiorLight,
      surfaceSun,
      surfaceSunDir: new THREE.Vector3(0.6, 0.3, 0.74).normalize(),
      viewportMode: viewportModeRef.current,
      orbitSystem: false,
      interiorView: false,
      surfaceView: false,
      surfaceFps: null,
      solar: null,
      solarMeshKey: '',
      atmosphere: null,
      atmosphereOn: false,
      atmospherePlaying: false,
      seed: 0,
      clock: new THREE.Clock(),
      collisionLockUntil: 0,
      surfaceBodyId: null,
      surfaceGuide: null,
      accretion: null,
      fx: null,
      _fxFoot: new THREE.Vector3(),
      _fxClick: new THREE.Vector3(),
      debugChannels: null,
      heatmapMaterial: createHeatmapMaterial(),
      timelapse: null,
      timelapseHud: Object.assign(document.createElement('div'), {
        className: 'fossil-timelapse',
        hidden: true,
      }),
      collisionDebug: null,
      escapeTail: null,
      gasScape: null,
      markPlumes: null,
      risenMarks: new Set(),
      mistRibbons: null,
      splashes: [],
      spaceDust: createSpaceDust(),
      distant: createDistantSystems(),
      systemFly: null,
      pendingRecenter: null,
      solarHandoffKey: '',
      crackClock: 0,
      shatter: null,
      structure: null,
      mapCallouts: null,
      mapRegions: [],
      anatomy: null,
      anatomyPlanes: anatomyClipPlanes(),
      anatomyGoalSeen: 0,
      anatomyCam: null,
      surfaceEye: SURFACE_EYE_HEIGHT,
      systemTails: new Map(),
      perf: createPerfOverlay(container),
      lastBuildMs: 0,
    }
    container.appendChild(bag.timelapseHud)
    bag.perf.el.hidden = !debugRef.current.perfOverlay
    // Several renders per frame (cosmos, scene, axes inset): count them all, reset once per frame.
    renderer.info.autoReset = false
    bag.fx = createFxParticleSystem()
    bag.scene.add(bag.fx.root)
    bag.scene.add(bag.spaceDust.points)
    bag.scene.add(bag.distant.root)
    bagRef.current = bag
    applyLighting(bag, lightingRef.current)
    applyAtmosphereState(bag, atmosphereRef.current, wireframeRef.current)
    applyViewportMode(bag, viewportModeRef.current)

    const applyStoneAppearance = (
      seed: number,
      p: FossilParams,
      radiusMin: number,
      radiusMax: number,
    ) => {
      applyStoneNoiseParams(bag.material, {
        surface: p.surface,
        colors: p.stoneColors,
        colorAlts: p.colorAlts,
        seed,
        normalStrength: p.normalStrength,
        noiseScale: 2.4,
        heightBlend: p.heightBlend,
        radiusMin,
        radiusMax,
      })
      setStoneCracks(bag.material, seed, cracksRef.current)
    }

    const rebuild = () => {
      // Surface / Interior of a system body uses that planet's formed mesh + scars.
      const focus =
        (bag.surfaceView || bag.interiorView ? surfaceBodyRef.current : null) ??
        (bag.orbitSystem ? null : studioPlanetRef.current)
      if (focus) {
        // Surface walk gets a dense mesh with impact craters carved in; interior keeps the planet mesh.
        const built = buildFormedPlanetGeometry(
          focus.planet,
          bag.surfaceView ? { detail: SURFACE_MESH_DETAIL, craters: true } : undefined,
        )
        const prev = bag.rock.geometry
        bag.rock.geometry = built.geometry
        prev.dispose()
        applyStoneNoiseParams(bag.material, {
          colors: built.params.stoneColors,
          colorAlts: built.params.colorAlts,
          seed: built.seed,
          normalStrength: built.params.normalStrength,
          noiseScale: 2.4,
          heightBlend: built.params.heightBlend,
          radiusMin: built.radiusMin,
          radiusMax: built.radiusMax,
          scars: built.scars,
          surface: built.params.surface,
        })
        setStoneCracks(bag.material, built.seed, cracksRef.current)
        bag.seed = built.seed
        bag.surfaceBodyId = focus.id
        bag.timelapse = null
        bag.debugChannels = null
        renderTimelapseHud(bag)
        bag.rock.material = bag.material
        disposeStudioAtmosphere(bag)
        bag.mappingGroup.visible = false
        if (bag.surfaceView) {
          const latest = focus.planet.scars[focus.planet.scars.length - 1]
          // Sun ~18° above the horizon at the newest landmark: crater walls cast long shadows.
          const n = latest ? new THREE.Vector3(...latest.localPoint) : new THREE.Vector3(0.35, 0.28, 0.9)
          if (n.lengthSq() < 1e-8) n.set(0, 1, 0)
          n.normalize()
          const east = new THREE.Vector3(0, 1, 0).cross(n)
          if (east.lengthSq() < 0.04) east.set(1, 0, 0).cross(n)
          east.normalize()
          const elev = THREE.MathUtils.degToRad(18)
          bag.surfaceSunDir.copy(east).multiplyScalar(Math.cos(elev)).addScaledVector(n, Math.sin(elev)).normalize()
          const seek = latest
            ? new THREE.Vector3(...latest.localPoint)
            : null
          setSurfaceCamera(bag, seek)
        }
        return
      }

      bag.surfaceBodyId = null
      const p = paramsRef.current
      const prev = bag.rock.geometry
      const buildT0 = performance.now()
      // Walking the plain fossil too: dense mesh so a low eye does not see big flat facets.
      const { geometry, seed, regions, radiusMin, radiusMax } = buildFossilGeometry(
        p,
        bag.surfaceView ? { frequency: SURFACE_MESH_DETAIL } : undefined,
      )
      bag.lastBuildMs = performance.now() - buildT0
      bag.timelapse = null
      bag.debugChannels = null
      onDebugStatsRef.current?.(null)
      renderTimelapseHud(bag)
      onDebugEventRef.current?.(
        'build',
        `Build "${p.digits}" → seed ${seed} · ${geometry.getAttribute('position').count} verts · ` +
          `${(geometry.index?.count ?? 0) / 3} tris · r ${radiusMin.toFixed(2)}–${radiusMax.toFixed(2)} · ` +
          `${bag.lastBuildMs.toFixed(1)} ms`,
      )
      bag.rock.geometry = geometry
      bag.rock.userData.denseSurface = bag.surfaceView
      prev.dispose()
      applyStoneAppearance(seed, p, radiusMin, radiusMax)
      onSeedChangeRef.current(seed)
      bag.seed = seed
      rebuildStudioAtmosphere(bag, seed, atmosphereRef.current, wireframeRef.current)

      clearMapping(bag.mappingGroup)
      if (showMappingRef.current && !bag.orbitSystem && !isLookAroundView(bag)) {
        // The digit regions are annotated by framed close-up callouts (mappingCallouts).
        bag.mapRegions = regions
        bag.mappingGroup.visible = true
      } else {
        bag.mappingGroup.visible = false
      }
      if (bag.surfaceView) setSurfaceCamera(bag)
      applyDebugMaterial(bag, debugRef.current, p, onDebugStatsRef.current)
    }

    const rebuildSolar = () => {
      if (bag.accretion) {
        disposeAccretionAnim(bag.accretion)
        bag.accretion = null
      }
      const phases = captureSolarPhases(bag.solar)
      if (bag.solar && bag.orbitSystem && bag.solarHandoffKey) {
        // Maybe a system switch: the system being left lives on as a distant one (adopted in
        // syncDistantSystems; otherwise disposed next frame).
        stashSpareSolar(bag.distant, bag.solarHandoffKey, bag.solar)
        bag.solar = null
      } else {
        clearSolar(bag)
      }
      bag.solarMeshKey = ''
      bag.solarHandoffKey = ''
      if (!bag.orbitSystem) return
      const bodies = systemBodiesRef.current.map((body) =>
        typeof phases[body.id] === 'number' ? { ...body, phase: phases[body.id]! } : body,
      )
      const handoff = handoffKey(systemBodiesRef.current)
      // Arriving in a system seen from afar: carry on with its live planets (no rebuild, no pop).
      const taken = takeDistantSolar(bag.distant, handoff)
      const solar = taken ?? createSolarSystem(bodies, orbitSettingsRef.current)
      if (taken) syncSolarOrbits(solar, systemBodiesRef.current, orbitSettingsRef.current)
      else applySolarPhases(solar, phases)
      setSolarStarKind(solar, starKindRef.current)
      bag.solar = solar
      bag.solarMeshKey = systemMeshKey(bodies)
      bag.solarHandoffKey = handoff
      bag.scene.add(solar.root)
      setSolarSystemWireframe(solar, wireframeRef.current)
      setSolarAtmosphereState(solar, atmosphereRef.current.visible, wireframeRef.current)
      bag.collisionLockUntil = performance.now() + 700
    }

    const syncDebugAfterView = (what: string, on: boolean, was: boolean) => {
      applyDebugMaterial(bag, debugRef.current, paramsRef.current, onDebugStatsRef.current)
      if (on !== was) onDebugEventRef.current?.('view', `${what} ${on ? 'on' : 'off'}`)
    }

    const applyOrbitSystem = (on: boolean) => {
      const was = bag.orbitSystem
      bag.orbitSystem = on
      if (on && bag.timelapse) {
        restoreFinalPositions(bag.rock.geometry, bag.timelapse.ch)
        bag.timelapse = null
        renderTimelapseHud(bag)
      }
      if (on) {
        bag.interiorView = false
        bag.surfaceView = false
        leaveSurfaceCamera(bag)
        bag.material.side = THREE.FrontSide
        bag.material.needsUpdate = true
        bag.rock.visible = false
        bag.mappingGroup.visible = false
        bag.worldGroup.visible = false
        syncAtmosphere(bag, wireframeRef.current)
        applyLighting(bag, lightingRef.current)
        rebuildSolar()
        applyCameraRig(bag)
      } else {
        if (bag.accretion) {
          disposeAccretionAnim(bag.accretion)
          bag.accretion = null
        }
        if (bag.fx) {
          clearFxParticles(
            bag.fx,
            (i) =>
              bag.fx!.kind[i] === FX_KIND.RETURN ||
              bag.fx!.kind[i] === FX_KIND.SCATTER ||
              bag.fx!.kind[i] === FX_KIND.TRAIL,
          )
        }
        clearSolar(bag)
        bag.rock.visible = true
        bag.worldGroup.visible =
          bag.viewportMode === 'edit' && !bag.interiorView && !bag.surfaceView
        syncAtmosphere(bag, wireframeRef.current)
        applyLighting(bag, lightingRef.current)
        applyCameraRig(bag)
        if (showMappingRef.current && !isLookAroundView(bag)) rebuild()
        disposeCollisionDebug(bag.collisionDebug)
        bag.collisionDebug = null
      }
      syncDebugAfterView('Stellar system', on, was)
    }

    const applyInteriorView = (on: boolean) => {
      const was = bag.interiorView
      bag.interiorView = on
      if (on) {
        bag.surfaceView = false
        leaveSurfaceCamera(bag)
      }
      // Anatomy cutaway: clip the x>0, z>0 quarter out of the stone (cut faces come from planetAnatomy).
      bag.material.side = THREE.FrontSide
      bag.material.clippingPlanes = on ? bag.anatomyPlanes : null
      bag.material.clipIntersection = on
      bag.material.needsUpdate = true
      if (on) {
        bag.rock.visible = true
        bag.mappingGroup.visible = false
        bag.worldGroup.visible = false
        rebuild()
        syncAtmosphere(bag, wireframeRef.current)
        applyLighting(bag, lightingRef.current)
        applyCameraRig(bag)
      } else {
        bag.worldGroup.visible =
          bag.viewportMode === 'edit' && !bag.orbitSystem && !bag.surfaceView
        syncAtmosphere(bag, wireframeRef.current)
        applyLighting(bag, lightingRef.current)
        if (!bag.orbitSystem) applyCameraRig(bag)
        if (showMappingRef.current && !bag.orbitSystem && !bag.surfaceView) rebuild()
        else if (!bag.orbitSystem && !bag.surfaceView && !surfaceBodyRef.current) rebuild()
      }
      syncDebugAfterView('Interior', on, was)
    }

    const applySurfaceView = (on: boolean) => {
      const was = bag.surfaceView
      bag.surfaceView = on
      if (on) {
        bag.interiorView = false
        bag.material.side = THREE.FrontSide
        bag.material.needsUpdate = true
        bag.rock.visible = true
        bag.mappingGroup.visible = false
        bag.worldGroup.visible = false
        ensureSurfaceGuide(bag, container)
        resetSurfaceGuide(bag)
        rebuild()
        syncAtmosphere(bag, wireframeRef.current)
        applyLighting(bag, lightingRef.current)
        applyCameraRig(bag)
        updateSurfaceGuideArrow(bag, surfaceBodyRef.current)
      } else {
        leaveSurfaceCamera(bag)
        bag.worldGroup.visible =
          bag.viewportMode === 'edit' && !bag.orbitSystem && !bag.interiorView
        syncAtmosphere(bag, wireframeRef.current)
        applyLighting(bag, lightingRef.current)
        if (!bag.orbitSystem) applyCameraRig(bag)
        if (showMappingRef.current && !bag.orbitSystem && !bag.interiorView) rebuild()
        else if (!bag.orbitSystem && !surfaceBodyRef.current) rebuild()
      }
      syncDebugAfterView('Surface walk', on, was)
    }

    rebuild()
    if (orbitSystemRef.current) applyOrbitSystem(true)
    else if (interiorViewRef.current) applyInteriorView(true)
    else if (surfaceViewRef.current) applySurfaceView(true)

    let frame = 0
    const animate = () => {
      frame = requestAnimationFrame(animate)
      const dt = bag.clock.getDelta()
      bag.renderer.info.reset()
      const dbg = debugRef.current
      // Animated surfaces (gas bands drift, sea shimmer).
      const tNow = bag.clock.elapsedTime
      setStoneTime(bag.material, tNow)
      stepStoneCracks(bag.material, dt)
      syncShatter(bag, dt, cracksRef.current)
      syncStructureViz(bag, debugRef.current.structure, paramsRef.current, cracksRef.current)
      if (bag.solar) for (const planet of bag.solar.planets) setStoneTime(planet.material, tNow)
      // Studio helpers: Edit only; WORLD toggles the grid, AXES the planet's axes.
      syncWorldHelpers(
        bag,
        bag.viewportMode === 'edit' && !bag.orbitSystem && !isLookAroundView(bag),
        showWorldRef.current,
        showAxesGizmoRef.current,
      )
      const nameOf = (id: string) => systemBodiesRef.current.find((b) => b.id === id)?.label ?? id.slice(-4)

      if (bag.orbitSystem && bag.solar) {
        if (bag.accretion) {
          const done = tickAccretionAnim(
            bag.accretion,
            bag.solar,
            dt,
            orbitSettingsRef.current.playing,
            bag.fx,
          )
          if (done) {
            const collision = bag.accretion.collision
            onDebugEventRef.current?.(
              'merge',
              `Merge done · ${nameOf(collision.survivorId)} absorbed ${nameOf(collision.absorbedId)} → impact scar added`,
            )
            disposeAccretionAnim(bag.accretion)
            bag.accretion = null
            bag.collisionLockUntil = performance.now() + 900
            const phases = captureSolarPhases(bag.solar)
            systemBodiesRef.current = systemBodiesRef.current.map((body) =>
              typeof phases[body.id] === 'number' ? { ...body, phase: phases[body.id]! } : body,
            )
            onBodiesCollideRef.current(collision)
          }
        } else {
          const collision = tickSolarSystem(
            bag.solar,
            dt,
            orbitSettingsRef.current.playing,
            bag.atmospherePlaying,
            systemBodiesRef.current,
            historyRef.current,
          )
          if (collision && performance.now() >= bag.collisionLockUntil) {
            const survivorBody = systemBodiesRef.current.find((b) => b.id === collision.survivorId)
            const absorbedBody = systemBodiesRef.current.find((b) => b.id === collision.absorbedId)
            const survivorPlanet = bag.solar.planets.find((p) => p.id === collision.survivorId)
            const absorbedPlanet = bag.solar.planets.find((p) => p.id === collision.absorbedId)
            if (survivorBody && absorbedBody && survivorPlanet && absorbedPlanet) {
              onDebugEventRef.current?.(
                'collision',
                `HIT ${survivorBody.label} ← ${absorbedBody.label} · reach ${(survivorPlanet.collisionRadius + absorbedPlanet.collisionRadius).toFixed(2)}` +
                  ` · angle ${collision.impactAngleDeg ?? '?'}° · v ${collision.impactSpeed ?? '?'}` +
                  ` · survivor by score (sources×10 + scars×3 + size)`,
              )
              // Freeze React list until the visible merge finishes.
              bag.collisionLockUntil = Number.POSITIVE_INFINITY
              bag.accretion = startAccretionAnim(
                bag.solar,
                survivorPlanet,
                absorbedPlanet,
                collision,
                survivorBody,
                absorbedBody,
                bag.fx,
              )
              const splash = bag.accretion.splash
              if (splash) {
                splash.followId = collision.survivorId
                bag.scene.add(splash.group)
                bag.splashes.push(splash)
              }
            }
          }
        }
        if (dbg.collisionRadii || dbg.eventLog) {
          if (!bag.collisionDebug) {
            bag.collisionDebug = createCollisionDebug()
            bag.scene.add(bag.collisionDebug.group)
          }
          bag.collisionDebug.group.visible = dbg.collisionRadii
          const notes = updateCollisionDebug(bag.collisionDebug, bag.solar, nameOf)
          for (const n of notes) {
            onDebugEventRef.current?.(
              'approach',
              `Approach ${n.a} ↔ ${n.b} · d ${n.dist.toFixed(2)} / reach ${n.reach.toFixed(2)} = ${n.ratio.toFixed(2)}`,
            )
          }
        } else if (bag.collisionDebug) {
          disposeCollisionDebug(bag.collisionDebug)
          bag.collisionDebug = null
        }
      } else {
        if (bag.timelapse) {
          const tl = bag.timelapse
          const { began, done } = tickTimelapse(tl, bag.rock.geometry, dt)
          if (done) {
            restoreFinalPositions(bag.rock.geometry, tl.ch)
            bag.timelapse = null
            onDebugEventRef.current?.('timelapse', 'Timelapse done · final mesh restored bit-exact')
            applyDebugMaterial(bag, dbg, paramsRef.current, onDebugStatsRef.current)
          } else if (began !== null) {
            const st = TIMELAPSE_STAGES[began]!
            const share = st.term ? ` · ${(tl.ch.stats[st.term].share * 100).toFixed(0)}% of relief` : ''
            onDebugEventRef.current?.('timelapse', `Stage ${began + 1}: ${st.title}${share}`)
            applyDebugMaterial(bag, dbg, paramsRef.current, onDebugStatsRef.current)
          }
          renderTimelapseHud(bag)
        }
        if (spinRef.current && !isLookAroundView(bag)) {
          bag.rock.rotation.y += dt * VIEW_SPIN_RAD_PER_SEC
        }
        if (bag.interiorView) {
          bag.interiorLight.position.copy(bag.camera.position)
        }
        if (bag.surfaceView) {
          stepSurfaceFps(bag, dt)
          updateSurfaceSun(bag)
          const walkSurf = (surfaceBodyRef.current?.planet.params ?? paramsRef.current).surface
          syncGasScape(bag, dt, walkSurf?.kind === 'gas')
          const walk = walkBody()
          updateSurfaceGuideArrow(bag, walk)
          updateSurfaceDustFx(bag, walk, dt)
          syncMarkPlumes(bag, walk, dt, container.clientHeight)
          syncMistRibbons(bag, walk, dt, container.clientHeight)
        }
        if (bag.atmosphere && bag.atmosphereOn && bag.atmospherePlaying) {
          stepAtmosphere(bag.atmosphere, dt, bag.rock.geometry)
        }
      }

      if (!bag.surfaceView && bag.gasScape) syncGasScape(bag, dt, false)
      // Floating near-field stars: single-planet views only (the system has its own scale).
      bag.spaceDust.points.visible = !bag.orbitSystem && !bag.surfaceView
      setDistantSystemsVisible(bag.distant, bag.orbitSystem)
      flushSpareSolars(bag.distant)
      if (bag.orbitSystem) {
        stepDistantSystems(bag.distant, bag.camera)
        tickDistantSystems(bag.distant, dt, orbitSettingsRef.current.playing, bag.atmospherePlaying)
      }
      stepSystemFly(bag, dt, (id) => onSwitchSystemRef.current?.(id))
      if (bag.spaceDust.points.visible) stepSpaceDust(bag.spaceDust, dt, bag.camera, container.clientHeight)
      setSolarStarKind(bag.solar, starKindRef.current)
      // Impact splashes run to the end on their own, even after the merge has committed.
      if (bag.splashes.length) {
        bag.splashes = bag.splashes.filter((sp) => {
          // Ride along with the struck planet: the splash is simulated in the frame of the
          // impact moment, then the whole group is shifted to wherever the planet is now.
          const host = sp.followId ? bag.solar?.planets.find((pl) => pl.id === sp.followId) : undefined
          if (host) {
            host.holder.getWorldPosition(sp.group.position)
            sp.group.position.sub(sp.center)
          }
          const done = stepImpactSplash(sp, dt, bag.camera, container.clientHeight)
          if (done || !bag.orbitSystem) disposeImpactSplash(sp)
          return !done && bag.orbitSystem
        })
      }
      if (!bag.surfaceView && bag.markPlumes) syncMarkPlumes(bag, null, dt, container.clientHeight)
      if (!bag.surfaceView && bag.mistRibbons) syncMistRibbons(bag, null, dt, container.clientHeight)
      {
        const interiorParams = surfaceBodyRef.current?.planet.params ?? paramsRef.current
        syncAnatomy(bag, dt, interiorParams.surface?.kind ?? 'rock', container.clientHeight)
      }
      setStoneWalkSolid(bag.material, bag.surfaceView)
      syncEscapeTails(bag, dt, paramsRef.current, systemBodiesRef.current, container.clientHeight)

      if (bag.fx) {
        if (bag.surfaceView) bag.rock.getWorldPosition(bag.fx.anchor)
        stepFxParticles(bag.fx, dt)
      }

      if (!bag.surfaceView) bag.controls.update()

      bag.renderer.clear()
      cosmos.render(bag.renderer, bag.camera, bag.orbitSystem ? systemPosRef.current : undefined)
      bag.renderer.clearDepth()
      bag.renderer.render(bag.scene, bag.camera)
      bag.labelRenderer.render(bag.scene, bag.camera)

      syncMapCallouts()

      if (
        bag.viewportMode === 'edit' &&
        !bag.orbitSystem &&
        !isLookAroundView(bag) &&
        showAxesGizmoRef.current
      ) {
        const w = container.clientWidth
        const h = container.clientHeight
        const size = Math.min(88, Math.floor(Math.min(w, h) * 0.16))
        // Sit just left of the Edit tool column (which itself sits left of the palette),
        // so the gizmo never ends up under the palette.
        const cRect = container.getBoundingClientRect()
        const tools = container.parentElement?.querySelector('.edit-tools')?.getBoundingClientRect()
        const left = tools ? tools.left - cRect.left - size - 8 : w - size - 14
        const top = tools ? tools.top - cRect.top : 66
        const vx = Math.max(0, Math.round(left))
        const vy = Math.max(0, Math.round(h - top - size))
        bag.axesCorner.camera.position
          .copy(bag.camera.position)
          .sub(bag.controls.target)
          .normalize()
          .multiplyScalar(4)
        bag.axesCorner.camera.lookAt(0, 0, 0)
        bag.renderer.clearDepth()
        bag.renderer.setViewport(vx, vy, size, size)
        bag.renderer.setScissor(vx, vy, size, size)
        bag.renderer.setScissorTest(true)
        bag.renderer.render(bag.axesCorner.scene, bag.axesCorner.camera)
        bag.renderer.setScissorTest(false)
        bag.renderer.setViewport(0, 0, w, h)
      }

      if (dbg.perfOverlay) {
        const info = bag.renderer.info
        tickPerfOverlay(
          bag.perf,
          dt,
          {
            calls: info.render.calls,
            triangles: info.render.triangles,
            points: info.render.points,
            lines: info.render.lines,
            geometries: info.memory.geometries,
            textures: info.memory.textures,
          },
          [
            { label: 'Rock verts', value: `${bag.rock.geometry.getAttribute('position')?.count ?? 0}` },
            { label: 'Last build', value: `${bag.lastBuildMs.toFixed(1)} ms` },
            { label: 'Atmosphere pts', value: `${bag.atmosphere?.count ?? 0}` },
            { label: 'FX particles', value: `${bag.fx?.count ?? 0}` },
            { label: 'Planets', value: `${bag.solar?.planets.length ?? 0}` },
          ],
        )
      }
    }
    animate()

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (w === 0 || h === 0) return
      bag.camera.aspect = w / h
      bag.camera.updateProjectionMatrix()
      bag.renderer.setSize(w, h)
      bag.labelRenderer.setSize(w, h)
    })
    ro.observe(container)

    const bagApi = bag as SceneBag & {
      rebuild: () => void
      rebuildSolar: () => void
      applyOrbitSystem: (on: boolean) => void
      applyInteriorView: (on: boolean) => void
      applySurfaceView: (on: boolean) => void
    }
    bagApi.rebuild = rebuild
    bagApi.rebuildSolar = rebuildSolar
    bagApi.applyOrbitSystem = applyOrbitSystem
    bagApi.applyInteriorView = applyInteriorView
    bagApi.applySurfaceView = applySurfaceView

    const canvasEl = bag.renderer.domElement
    const onKeyDown = (e: KeyboardEvent) => {
      if (!bag.surfaceView || !bag.surfaceFps) return
      if (e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' || e.code === 'KeyQ' || e.code === 'KeyZ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        bag.surfaceFps.keys.add(e.code)
        e.preventDefault()
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      bag.surfaceFps?.keys.delete(e.code)
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!bag.surfaceView || !bag.surfaceFps || e.button !== 0) return
      bag.surfaceFps.dragging = true
      bag.surfaceFps.dragMoved = false
      bag.surfaceFps.downX = e.clientX
      bag.surfaceFps.downY = e.clientY
      bag.surfaceFps.lastX = e.clientX
      bag.surfaceFps.lastY = e.clientY
      canvasEl.setPointerCapture(e.pointerId)
    }
    const onPointerMove = (e: PointerEvent) => {
      const fps = bag.surfaceFps
      if (!bag.surfaceView || !fps) return
      if (fps.dragging) {
        const totalDx = e.clientX - fps.downX
        const totalDy = e.clientY - fps.downY
        if (Math.hypot(totalDx, totalDy) > SURFACE_CLICK_SLOP) fps.dragMoved = true
        const dx = e.clientX - fps.lastX
        const dy = e.clientY - fps.lastY
        fps.lastX = e.clientX
        fps.lastY = e.clientY
        fps.heading.applyAxisAngle(fps.camUp, -dx * SURFACE_LOOK_SENS)
        fps.pitch = Math.min(
          SURFACE_PITCH_MAX,
          Math.max(SURFACE_PITCH_MIN, fps.pitch - dy * SURFACE_LOOK_SENS),
        )
        applySurfacePose(bag)
        return
      }
      const memory = pickSurfaceMemoryFromClient(bag, walkBody(), e.clientX, e.clientY)
      const hovering = memory !== null
      if (hovering !== fps.hoverMemory) {
        fps.hoverMemory = hovering
        canvasEl.style.cursor = hovering ? 'pointer' : ''
      }
    }
    const finishSurfaceClick = (clientX: number, clientY: number) => {
      const memory = pickSurfaceMemoryFromClient(bag, walkBody(), clientX, clientY)
      noteSurfaceMemoryOpened(bag, memory)
      if (memory && bag.fx && bag.surfaceView) {
        triggerImprintCascadeFx(bag, walkBody(), memory, clientX, clientY)
      } else if (bag.fx && bag.surfaceView) {
        // Anywhere else on the crust: the grains still burst up from where you touched.
        triggerSurfaceScatterFx(bag, clientX, clientY)
      }
      if (memory) {
        // The gathered smoke over this mark now climbs into its column, as the panel opens.
        bag.risenMarks.add(memory.localPoint.join(','))
        if (bag.markPlumes) riseMarkPlumeNear(bag.markPlumes, new THREE.Vector3(...memory.localPoint))
      }
      onSurfaceMemoryPickRef.current?.(memory)
    }
    const onPointerUp = (e: PointerEvent) => {
      const fps = bag.surfaceFps
      if (!fps) return
      // Treat as a click unless the look-drag clearly moved (ignore button quirks on synthetic events).
      const wasClick = bag.surfaceView && fps.dragging && !fps.dragMoved
      fps.dragging = false
      try {
        canvasEl.releasePointerCapture(e.pointerId)
      } catch {
        /* already released */
      }
      if (wasClick) finishSurfaceClick(e.clientX, e.clientY)
    }
    const onClick = (e: MouseEvent) => {
      // Fallback for environments that collapse pointer sequences oddly.
      if (!bag.surfaceView || !bag.surfaceFps || bag.surfaceFps.dragMoved) return
      finishSurfaceClick(e.clientX, e.clientY)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    canvasEl.addEventListener('pointerdown', onPointerDown)
    canvasEl.addEventListener('pointermove', onPointerMove)
    canvasEl.addEventListener('pointerup', onPointerUp)
    canvasEl.addEventListener('pointercancel', onPointerUp)
    canvasEl.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      canvasEl.removeEventListener('pointerdown', onPointerDown)
      canvasEl.removeEventListener('pointermove', onPointerMove)
      canvasEl.removeEventListener('pointerup', onPointerUp)
      canvasEl.removeEventListener('pointercancel', onPointerUp)
      canvasEl.removeEventListener('click', onClick)
      bag.controls.dispose()
      disposeMappingShared(bag.mappingGroup)
      clearMapping(bag.mappingGroup)
      if (bag.accretion) {
        disposeAccretionAnim(bag.accretion)
        bag.accretion = null
      }
      disposeFxParticleSystem(bag.fx)
      setSharedStudioEnvironment(null)
      studioEnv.dispose()
      disposeCollisionDebug(bag.collisionDebug)
      bag.collisionDebug = null
      disposeGasHalo(bag.escapeTail)
      bag.escapeTail = null
      disposeGasScape(bag.gasScape)
      bag.gasScape = null
      disposeMarkPlumes(bag.markPlumes)
      bag.markPlumes = null
      disposeMistRibbons(bag.mistRibbons)
      bag.mistRibbons = null
      for (const sp of bag.splashes) disposeImpactSplash(sp)
      bag.splashes = []
      disposeSpaceDust(bag.spaceDust)
      disposeDistantSystems(bag.distant)
      disposeShatter(bag.shatter)
      bag.shatter = null
      disposeStructureViz(bag.structure)
      bag.structure = null
      disposeMappingCallouts(bag.mapCallouts)
      bag.mapCallouts = null
      disposePlanetAnatomy(bag.anatomy)
      bag.anatomy = null
      bag.material.visible = true
      for (const tail of bag.systemTails.values()) disposeGasHalo(tail)
      bag.systemTails.clear()
      bag.heatmapMaterial.dispose()
      bag.timelapseHud.remove()
      bag.perf.el.remove()
      cosmos.dispose()
      bag.fx = null
      clearSolar(bag)
      disposeStudioAtmosphere(bag)
      while (bag.worldGroup.children.length > 0) {
        const child = bag.worldGroup.children[0]!
        bag.worldGroup.remove(child)
        child.traverse((obj) => {
          const mesh = obj as THREE.Mesh
          if (mesh.geometry) mesh.geometry.dispose()
          const mat = mesh.material
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
          else if (mat) mat.dispose()
          const css = obj as CSS2DObject
          if (css.element?.parentNode) css.element.parentNode.removeChild(css.element)
        })
      }
      bag.axesCorner.axes.geometry.dispose()
      const axesMat = bag.axesCorner.axes.material
      if (Array.isArray(axesMat)) axesMat.forEach((m) => m.dispose())
      else axesMat.dispose()
      bag.rock.geometry.dispose()
      bag.material.dispose()
      if (bag.surfaceGuide?.el.parentNode) {
        bag.surfaceGuide.el.parentNode.removeChild(bag.surfaceGuide.el)
      }
      bag.surfaceGuide = null
      bag.renderer.dispose()
      if (bag.renderer.domElement.parentNode) {
        bag.renderer.domElement.parentNode.removeChild(bag.renderer.domElement)
      }
      if (bag.labelRenderer.domElement.parentNode) {
        bag.labelRenderer.domElement.parentNode.removeChild(bag.labelRenderer.domElement)
      }
      bagRef.current = null
    }
  }, [])

  useEffect(() => {
    const bag = bagRef.current as (SceneBag & { rebuild?: () => void }) | null
    if (!bag?.orbitSystem) bag?.rebuild?.()
  }, [revision])

  // A saved planet put on (or taken off) the single-planet stage.
  useEffect(() => {
    if (studioPlanetRef.current === studioPlanet) return
    studioPlanetRef.current = studioPlanet
    const bag = bagRef.current as (SceneBag & { rebuild?: () => void }) | null
    if (bag && !bag.orbitSystem) bag.rebuild?.()
  }, [studioPlanet])

  useEffect(() => {
    const bag = bagRef.current
    if (!bag) return
    bag.material.wireframe = wireframe
    bag.heatmapMaterial.wireframe = wireframe
    setSolarSystemWireframe(bag.solar, wireframe)
    for (const e of bag.distant.entries) {
      setSolarSystemWireframe(e.solar, wireframe)
      setSolarAtmosphereState(e.solar, atmosphereRef.current.visible, wireframe)
    }
    syncAtmosphere(bag, wireframe)
    if (bag.orbitSystem) {
      setSolarAtmosphereState(bag.solar, atmosphereRef.current.visible, wireframe)
    }
  }, [wireframe])

  useEffect(() => {
    const bag = bagRef.current as (SceneBag & { rebuild?: () => void }) | null
    if (!bag?.orbitSystem) bag?.rebuild?.()
  }, [showMapping])

  useEffect(() => {
    orbitSystemRef.current = orbitSystem
    const bag = bagRef.current as (SceneBag & { applyOrbitSystem?: (on: boolean) => void }) | null
    bag?.applyOrbitSystem?.(orbitSystem)
  }, [orbitSystem])

  useEffect(() => {
    interiorViewRef.current = interiorView
    const bag = bagRef.current as (SceneBag & { applyInteriorView?: (on: boolean) => void }) | null
    bag?.applyInteriorView?.(interiorView)
  }, [interiorView])

  useEffect(() => {
    surfaceViewRef.current = surfaceView
    const bag = bagRef.current as (SceneBag & { applySurfaceView?: (on: boolean) => void }) | null
    bag?.applySurfaceView?.(surfaceView)
  }, [surfaceView])

  useEffect(() => {
    const bag = bagRef.current as (SceneBag & { rebuildSolar?: () => void }) | null
    if (!bag?.orbitSystem) return
    const nextKey = systemMeshKey(systemBodies)
    if (bag.solarMeshKey !== nextKey || !bag.solar) {
      bag.rebuildSolar?.()
      return
    }
    syncSolarOrbits(bag.solar, systemBodies, orbitSettings)
  }, [systemBodies, orbitSettings])

  useEffect(() => {
    const bag = bagRef.current
    if (!bag?.orbitSystem || !bag.solar) return
    syncPlanetLabelHints(
      bag.solar,
      {
        pickMoverId: collideSelectMoverId,
        approach: approachPair,
      },
      (targetId) => onPickCollideTargetRef.current?.(targetId),
    )
  }, [collideSelectMoverId, approachPair, systemBodies, orbitSystem])

  // Top-bar Cracks: crack the stone (it shatters a moment later, see syncShatter). Turning it
  // off while shattered pulls the pieces back first; the cracks clear once it is whole.
  useEffect(() => {
    const bag = bagRef.current
    if (!bag) return
    if (!cracks && bag.shatter) {
      bag.shatter.target = 0
      return
    }
    setStoneCracks(bag.material, bag.seed, cracks)
  }, [cracks])

  // Other star systems: far stars at their offsets; clicking one (its glow or name) flies there.
  useEffect(() => {
    const bag = bagRef.current
    if (!bag) return
    // A finished fly-to: the new system is now at the origin, so move the camera with it.
    if (bag.pendingRecenter) {
      bag.camera.position.sub(bag.pendingRecenter)
      bag.controls.target.sub(bag.pendingRecenter)
      bag.controls.update()
      bag.pendingRecenter = null
    }
    syncDistantSystems(bag.distant, otherSystems, orbitSettingsRef.current, (solar) => {
      setSolarSystemWireframe(solar, wireframeRef.current)
      setSolarAtmosphereState(solar, atmosphereRef.current.visible, wireframeRef.current)
    })
    bag.distant.onPick = (id) => {
      const sys = otherSystemsRef.current.find((x) => x.id === id)
      if (sys) startSystemFly(bag, new THREE.Vector3(...sys.offset), 7.5, id)
    }
  }, [otherSystems, orbitSettings])

  // Click a star (this system's dwarf, or a far one) to zoom in on it. Screen-space pick, so the
  // small glows are easy to hit; a drag (orbiting the camera) never counts as a click.
  useEffect(() => {
    const bag = bagRef.current
    if (!bag || !orbitSystem) return
    const canvasEl = bag.renderer.domElement
    let downX = 0
    let downY = 0
    const onDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
    }
    const onUp = (e: PointerEvent) => {
      if (e.button !== 0 || collideSelectMoverIdRef.current) return
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return
      const rect = canvasEl.getBoundingClientRect()
      const px = (v: THREE.Vector3) => {
        const q = v.clone().project(bag.camera)
        if (q.z > 1) return Infinity
        const sx = rect.left + ((q.x + 1) / 2) * rect.width
        const sy = rect.top + ((1 - q.y) / 2) * rect.height
        return Math.hypot(sx - e.clientX, sy - e.clientY)
      }
      let best: { id: string | null; pos: THREE.Vector3; d: number } | null = null
      const home = new THREE.Vector3()
      const dHome = px(home)
      if (dHome < 34) best = { id: null, pos: home, d: dHome }
      for (const sys of otherSystemsRef.current) {
        const pos = new THREE.Vector3(...sys.offset)
        const d = px(pos)
        if (d < 30 && (!best || d < best.d)) best = { id: sys.id, pos, d }
      }
      if (!best) return
      startSystemFly(bag, best.pos, best.id ? 7.5 : 3.6, best.id)
    }
    canvasEl.addEventListener('pointerdown', onDown)
    canvasEl.addEventListener('pointerup', onUp)
    return () => {
      canvasEl.removeEventListener('pointerdown', onDown)
      canvasEl.removeEventListener('pointerup', onUp)
    }
  }, [orbitSystem])

  useEffect(() => {
    const bag = bagRef.current
    if (!bag || !orbitSystem) return
    const canvasEl = bag.renderer.domElement
    let downX = 0
    let downY = 0
    let moved = false

    const planetFromObject = (obj: THREE.Object3D) => {
      if (!bag.solar) return undefined
      let cur: THREE.Object3D | null = obj
      while (cur) {
        const match = bag.solar.planets.find((p) => p.mesh === cur || p.holder === cur)
        if (match) return match
        cur = cur.parent
      }
      return undefined
    }

    const onDown = (e: PointerEvent) => {
      if (!collideSelectMoverIdRef.current || e.button !== 0) return
      downX = e.clientX
      downY = e.clientY
      moved = false
    }
    const onMove = (e: PointerEvent) => {
      if (!collideSelectMoverIdRef.current) return
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) moved = true
    }
    const onUp = (e: PointerEvent) => {
      const moverId = collideSelectMoverIdRef.current
      if (!moverId || moved || e.button !== 0 || !bag.solar) return
      const rect = canvasEl.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      orbitPickNdc.current.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      )
      orbitPickRaycaster.current.setFromCamera(orbitPickNdc.current, bag.camera)
      const roots = bag.solar.planets.map((p) => p.holder)
      const hits = orbitPickRaycaster.current.intersectObjects(roots, true)
      if (hits.length === 0) return
      const planet = planetFromObject(hits[0]!.object)
      if (!planet || planet.id === moverId) return
      onPickCollideTargetRef.current?.(planet.id)
    }

    canvasEl.addEventListener('pointerdown', onDown)
    canvasEl.addEventListener('pointermove', onMove)
    canvasEl.addEventListener('pointerup', onUp)
    return () => {
      canvasEl.removeEventListener('pointerdown', onDown)
      canvasEl.removeEventListener('pointermove', onMove)
      canvasEl.removeEventListener('pointerup', onUp)
    }
  }, [orbitSystem])

  useEffect(() => {
    const bag = bagRef.current as (SceneBag & { rebuild?: () => void }) | null
    if (!bag || bag.orbitSystem) return
    if (bag.surfaceView || bag.interiorView) {
      if (bag.surfaceView) resetSurfaceGuide(bag)
      bag.rebuild?.()
      if (bag.surfaceView) updateSurfaceGuideArrow(bag, walkBody())
    } else if (bag.rock.userData.denseSurface) {
      // Back to the studio: drop the dense walk mesh for the normal-resolution one.
      bag.rebuild?.()
    }
  }, [surfaceBody, surfaceView, interiorView])

  return <div className="fossil-canvas" ref={containerRef} aria-label="Data Fossil viewport" />
})

export default FossilCanvas
