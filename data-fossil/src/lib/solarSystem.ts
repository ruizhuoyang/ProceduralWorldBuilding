import * as THREE from 'three'
import { createGrainStar, type GrainStar } from './grainStar'
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import {
  createAtmosphere,
  disposeAtmosphere,
  setAtmosphereSizeMul,
  stepAtmosphere,
  type AtmosphereSystem,
} from './atmosphere'
import {
  orbitRadiusAt,
  orbitSpeedWithPace,
  orbitTiltRadians,
  planetDisplayScale,
  resolveEccentricity,
  resolveOrbitDistance,
  type OrbitSystemSettings,
} from './orbit'
import { buildFormedPlanetGeometry } from './planetFormation'
import { applyStoneNoiseParams, enableStoneNoiseMaterial } from './stoneNoiseMaterial'
import { createStoneMaterial } from './surfaceMaterial'
import {
  bodyCollisionRadius,
  colorForAbsorbed,
  pickSurvivor,
  worldToMeshLocal,
  type BodyCollision,
  type SystemBody,
} from './systemBodies'
import type { FossilHistoryEntry } from './history'

export type PlanetBody = {
  id: string
  pivot: THREE.Group
  holder: THREE.Group
  mesh: THREE.Mesh
  orbitLine: THREE.Line
  semiMajor: number
  eccentricity: number
  orbitSpeed: number
  spinSpeed: number
  nodeAngle: number
  phase: number
  material: THREE.MeshStandardMaterial
  atmosphere: AtmosphereSystem | null
  atmosphereSavedVisible: boolean
  /** Approximate unscaled mesh radius for collision. */
  meanRadius: number
  collisionRadius: number
}

export type SolarSystem = {
  root: THREE.Group
  star: THREE.Mesh
  /** Grainy particle body drawn around the small hot core. */
  grain: GrainStar
  starLight: THREE.PointLight
  planets: PlanetBody[]
}

const TAU = Math.PI * 2
const ORBIT_SEGS = 96
const _worldA = new THREE.Vector3()
const _worldB = new THREE.Vector3()
const _local = new THREE.Vector3()
const _dir = new THREE.Vector3()

function solarAtmosphereSizeMul(scale: number): number {
  return Math.min(3.8, Math.max(2.0, 0.5 / Math.max(0.08, scale)))
}

function orbitPoints(semiMajor: number, ecc: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= ORBIT_SEGS; i++) {
    const a = (i / ORBIT_SEGS) * TAU
    const r = orbitRadiusAt(semiMajor, ecc, a)
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))
  }
  return pts
}

function makeOrbitLine(semiMajor: number, ecc: number): THREE.Line {
  const geo = new THREE.BufferGeometry().setFromPoints(orbitPoints(semiMajor, ecc))
  const mat = new THREE.LineBasicMaterial({
    color: 0xc9a77a,
    transparent: true,
    opacity: 0.45,
  })
  return new THREE.Line(geo, mat)
}

function setOrbitLine(line: THREE.Line, semiMajor: number, ecc: number) {
  const prev = line.geometry
  line.geometry = new THREE.BufferGeometry().setFromPoints(orbitPoints(semiMajor, ecc))
  prev.dispose()
}

const _m3 = new THREE.Matrix3()

/** World-space orbital velocity of a planet (finite difference along its orbit). */
function planetVelocityWorld(planet: PlanetBody, out: THREE.Vector3) {
  const eps = 1e-3
  const p0 = planet.phase
  const r0 = orbitRadiusAt(planet.semiMajor, planet.eccentricity, p0)
  const r1 = orbitRadiusAt(planet.semiMajor, planet.eccentricity, p0 + eps)
  out
    .set(Math.cos(p0 + eps) * r1 - Math.cos(p0) * r0, 0, Math.sin(p0 + eps) * r1 - Math.sin(p0) * r0)
    .multiplyScalar(planet.orbitSpeed / eps)
  return out.applyMatrix3(_m3.setFromMatrix4(planet.pivot.matrixWorld))
}

function placePlanet(planet: PlanetBody) {
  const r = orbitRadiusAt(planet.semiMajor, planet.eccentricity, planet.phase)
  planet.holder.position.set(Math.cos(planet.phase) * r, 0, Math.sin(planet.phase) * r)
}

export type PlanetLabelHints = {
  pickMoverId: string | null
  approach: { moverId: string; targetId: string } | null
}

function planetLabelEl(planet: PlanetBody): HTMLElement | null {
  const label = planet.holder.children.find((child) => child instanceof CSS2DObject) as
    | CSS2DObject
    | undefined
  return label?.element ?? null
}

/** Highlight chase / pickable labels — no Meet markers in the scene. */
export function syncPlanetLabelHints(
  system: SolarSystem | null | undefined,
  hints: PlanetLabelHints,
  onPickTarget?: (targetId: string) => void,
) {
  if (!system) return
  const approach = hints.approach
  const targetPlanet = approach
    ? system.planets.find((p) => p.id === approach.targetId)
    : undefined
  const targetLabel = targetPlanet ? planetLabelEl(targetPlanet)?.dataset.baseLabel : undefined

  for (const planet of system.planets) {
    const el = planetLabelEl(planet)
    if (!el) continue
    const base = el.dataset.baseLabel || el.textContent || planet.id
    el.dataset.baseLabel = base.replace(/\s*→.*$/, '').trim() || planet.id

    el.classList.remove(
      'fossil-planet-label--pickable',
      'fossil-planet-label--chase-mover',
      'fossil-planet-label--chase-target',
    )
    el.style.pointerEvents = ''
    el.style.cursor = ''
    el.onclick = null

    if (hints.pickMoverId && planet.id !== hints.pickMoverId) {
      el.classList.add('fossil-planet-label--pickable')
      el.textContent = el.dataset.baseLabel
      el.style.pointerEvents = 'auto'
      el.style.cursor = 'pointer'
      el.onclick = (e) => {
        e.preventDefault()
        e.stopPropagation()
        onPickTarget?.(planet.id)
      }
      continue
    }
    if (approach?.moverId === planet.id) {
      el.classList.add('fossil-planet-label--chase-mover')
      el.textContent = `${el.dataset.baseLabel} → ${targetLabel || 'target'}`
      continue
    }
    if (approach?.targetId === planet.id) {
      el.classList.add('fossil-planet-label--chase-target')
      el.textContent = el.dataset.baseLabel
      continue
    }
    el.textContent = el.dataset.baseLabel
  }
}

export function syncSolarOrbits(
  system: SolarSystem,
  bodies: SystemBody[],
  settings: OrbitSystemSettings,
) {
  for (let i = 0; i < system.planets.length; i++) {
    const planet = system.planets[i]!
    const body = bodies.find((item) => item.id === planet.id)
    if (!body) continue
    const semiMajor = resolveOrbitDistance(body.orbit, i, settings.spread)
    const eccentricity = resolveEccentricity(body.orbit, settings.shape)
    const scale = planetDisplayScale(body.orbit.size)
    planet.semiMajor = semiMajor
    planet.eccentricity = eccentricity
    planet.orbitSpeed = orbitSpeedWithPace(semiMajor, body.orbit.pace)
    planet.nodeAngle = body.nodeAngle
    planet.spinSpeed = body.spinSpeed
    planet.pivot.rotation.set(
      orbitTiltRadians(body.orbit.tilt),
      planet.nodeAngle + Math.PI * 0.5,
      0,
      'YXZ',
    )
    planet.mesh.scale.setScalar(scale)
    planet.collisionRadius = bodyCollisionRadius(body, planet.meanRadius)
    if (planet.atmosphere) setAtmosphereSizeMul(planet.atmosphere, solarAtmosphereSizeMul(scale))
    const label = planet.holder.children.find((child) => child instanceof CSS2DObject)
    if (label) {
      label.position.set(0, scale * 1.35, 0)
      // Keep the scene label in step with renames (chase suffix "→ …" is preserved).
      const el = (label as CSS2DObject).element
      if (el.dataset.baseLabel !== body.label) {
        const suffix = (el.textContent ?? '').match(/\s*→.*$/)?.[0] ?? ''
        el.dataset.baseLabel = body.label
        el.textContent = body.label + suffix
      }
    }
    setOrbitLine(planet.orbitLine, semiMajor, eccentricity)
    planet.orbitLine.visible = settings.showOrbits
    placePlanet(planet)
  }
}

function addPlanetBody(
  root: THREE.Group,
  planets: PlanetBody[],
  body: SystemBody,
  index: number,
) {
  const built = buildFormedPlanetGeometry(body.planet)
  const material = createStoneMaterial()
  enableStoneNoiseMaterial(material)
  applyStoneNoiseParams(material, {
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

  const mesh = new THREE.Mesh(built.geometry, material)
  const orbitLine = makeOrbitLine(2.4, 0)

  const pivot = new THREE.Group()
  pivot.rotation.order = 'YXZ'

  const holder = new THREE.Group()
  holder.add(mesh)
  const scale = planetDisplayScale(body.orbit.size)
  const atmosphere = createAtmosphere(
    built.geometry,
    built.seed,
    { ...body.planet.atmosphere, height: Math.max(body.planet.atmosphere.height, 0.08) },
    {
      maxCount: 2800,
      sizeMul: solarAtmosphereSizeMul(scale),
      limb: 0.12,
    },
  )
  if (atmosphere) mesh.add(atmosphere.points)

  const labelEl = document.createElement('div')
  labelEl.className = 'fossil-planet-label'
  labelEl.textContent = body.label
  labelEl.dataset.baseLabel = body.label
  const label = new CSS2DObject(labelEl)
  holder.add(label)

  pivot.add(orbitLine)
  pivot.add(holder)
  root.add(pivot)

  planets.push({
    id: body.id,
    pivot,
    holder,
    mesh,
    orbitLine,
    semiMajor: 2.4,
    eccentricity: 0,
    orbitSpeed: 0.2,
    spinSpeed: body.spinSpeed,
    nodeAngle: body.nodeAngle,
    phase: body.phase,
    material,
    atmosphere,
    atmosphereSavedVisible: body.planet.atmosphere.visible,
    meanRadius: built.meanRadius,
    collisionRadius: bodyCollisionRadius(body, built.meanRadius),
  })

  // Silence unused index lint in case of future spacing logic.
  void index
}

/** Star classes for the different systems: tint of the grain star, core and light. */
export type StarKind = 'yellow' | 'red' | 'blue' | 'white'

export const STAR_KINDS: { value: StarKind; label: string }[] = [
  { value: 'yellow', label: 'Yellow dwarf' },
  { value: 'red', label: 'Red dwarf' },
  { value: 'blue', label: 'Blue giant' },
  { value: 'white', label: 'White dwarf' },
]

const STAR_LOOK: Record<StarKind, { tint: [number, number, number]; core: number; light: number; scale: number }> = {
  yellow: { tint: [1, 1, 1], core: 0xfff1d6, light: 0xffd9a0, scale: 1 },
  red: { tint: [1.05, 0.55, 0.38], core: 0xffb08a, light: 0xff8a5c, scale: 0.8 },
  blue: { tint: [0.62, 0.82, 1.35], core: 0xe4f0ff, light: 0xa8c8ff, scale: 1.35 },
  white: { tint: [0.92, 0.97, 1.15], core: 0xffffff, light: 0xeef3ff, scale: 0.6 },
}

export function starKindLook(kind: StarKind) {
  return STAR_LOOK[kind] ?? STAR_LOOK.yellow
}

/** Recolour / resize the system's star for its class. */
export function setSolarStarKind(system: SolarSystem | null, kind: StarKind) {
  if (!system) return
  const look = STAR_LOOK[kind] ?? STAR_LOOK.yellow
  const mat = system.grain.points.material as THREE.ShaderMaterial
  ;(mat.uniforms.uTint!.value as THREE.Color).setRGB(...look.tint)
  ;(system.star.material as THREE.MeshBasicMaterial).color.setHex(look.core)
  system.starLight.color.setHex(look.light)
  system.grain.points.scale.setScalar(look.scale)
  system.star.scale.setScalar(look.scale)
}

export function createSolarSystem(
  bodies: SystemBody[],
  settings: OrbitSystemSettings,
): SolarSystem {
  const root = new THREE.Group()
  root.name = 'solarSystem'

  // Small white-hot core; the visible body is a grainy particle star around it.
  const starGeo = new THREE.SphereGeometry(0.16, 24, 16)
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false })
  const star = new THREE.Mesh(starGeo, starMat)
  root.add(star)
  const grain = createGrainStar(0.55)
  root.add(grain.points)

  const starLight = new THREE.PointLight(0xffd9a0, 2.2, 40, 1.6)
  starLight.position.set(0, 0.2, 0)
  root.add(starLight)

  const planets: PlanetBody[] = []
  bodies.forEach((body, index) => addPlanetBody(root, planets, body, index))

  const system = { root, star, grain, starLight, planets }
  syncSolarOrbits(system, bodies, settings)
  return system
}

export function disposeSolarSystem(system: SolarSystem | null | undefined) {
  if (!system) return
  for (const planet of system.planets) {
    if (planet.atmosphere) {
      planet.atmosphere.points.removeFromParent()
      disposeAtmosphere(planet.atmosphere)
    }
    planet.mesh.geometry.dispose()
    planet.material.dispose()
    planet.orbitLine.geometry.dispose()
    ;(planet.orbitLine.material as THREE.Material).dispose()
    planet.pivot.traverse((obj) => {
      const css = obj as CSS2DObject
      if (css.element?.parentNode) css.element.parentNode.removeChild(css.element)
    })
  }
  system.star.geometry.dispose()
  system.grain.dispose()
  ;(system.star.material as THREE.Material).dispose()
  if (system.root.parent) system.root.parent.remove(system.root)
  system.root.clear()
}

export function captureSolarPhases(system: SolarSystem | null | undefined): Record<string, number> {
  const out: Record<string, number> = {}
  if (!system) return out
  for (const planet of system.planets) out[planet.id] = planet.phase
  return out
}

export function applySolarPhases(system: SolarSystem, phases: Record<string, number>) {
  for (const planet of system.planets) {
    if (typeof phases[planet.id] === 'number') {
      planet.phase = phases[planet.id]!
      placePlanet(planet)
    }
  }
}

export type PairContact = {
  dist: number
  /** Sum of the two collision radii. */
  reach: number
  /** Same-orbit angular gate (anti-tunneling) fired. */
  sameTrack: boolean
  hit: boolean
}

/** The contact rule used by tickSolarSystem — exported so the debug layer draws the same test. */
export function pairContact(
  pa: PlanetBody,
  pb: PlanetBody,
  worldA: THREE.Vector3,
  worldB: THREE.Vector3,
): PairContact {
  const dist = worldA.distanceTo(worldB)
  const reach = pa.collisionRadius + pb.collisionRadius
  // Same-track angular gate: catches near-miss tunneling when centers share a circle.
  const dSemi = Math.abs(pa.semiMajor - pb.semiMajor)
  const dPhase = Math.abs(Math.atan2(Math.sin(pa.phase - pb.phase), Math.cos(pa.phase - pb.phase)))
  const sameTrack = dSemi < 0.2 && dPhase < 0.28
  return { dist, reach, sameTrack, hit: dist <= reach || sameTrack }
}

/**
 * Advance orbits, then test pairwise contact in world space.
 * Orbit paths may cross visually without a hit until both bodies occupy nearby 3D positions.
 */
export function tickSolarSystem(
  system: SolarSystem,
  dt: number,
  playing = true,
  particlesPlaying = false,
  bodies?: SystemBody[],
  history?: FossilHistoryEntry[],
): BodyCollision | null {
  if (playing) {
    system.star.rotation.y += dt * 0.25
    for (const planet of system.planets) {
      planet.phase += dt * planet.orbitSpeed
      planet.mesh.rotation.y += dt * planet.spinSpeed
      placePlanet(planet)
    }
  } else {
    for (const planet of system.planets) placePlanet(planet)
  }

  if (particlesPlaying) {
    for (const planet of system.planets) {
      if (!planet.atmosphere || !planet.atmosphere.points.visible) continue
      stepAtmosphere(planet.atmosphere, dt, planet.mesh.geometry)
    }
  }

  if (!bodies || bodies.length < 2) return null

  // placePlanet only writes local transforms — refresh world matrices before contact tests.
  system.root.updateMatrixWorld(true)

  for (let i = 0; i < system.planets.length; i++) {
    const pa = system.planets[i]!
    pa.holder.getWorldPosition(_worldA)
    for (let j = i + 1; j < system.planets.length; j++) {
      const pb = system.planets[j]!
      pb.holder.getWorldPosition(_worldB)
      if (!pairContact(pa, pb, _worldA, _worldB).hit) continue

      const bodyA = bodies.find((b) => b.id === pa.id)
      const bodyB = bodies.find((b) => b.id === pb.id)
      if (!bodyA || !bodyB) continue

      const [survivorBody, absorbedBody] = pickSurvivor(bodyA, bodyB)
      const survivorPlanet = survivorBody.id === pa.id ? pa : pb
      const absorbedPlanet = absorbedBody.id === pa.id ? pa : pb

      const contact = new THREE.Vector3().lerpVectors(
        survivorPlanet.id === pa.id ? _worldA : _worldB,
        absorbedPlanet.id === pa.id ? _worldA : _worldB,
        0.5,
      )
      worldToMeshLocal(contact, survivorPlanet.mesh, _local)
      if (_local.lengthSq() < 1e-8) _local.set(0, 1, 0)
      else _local.normalize().multiplyScalar(survivorPlanet.meanRadius * 0.95)

      const absWorld = new THREE.Vector3()
      const surWorld = new THREE.Vector3()
      absorbedPlanet.holder.getWorldPosition(absWorld)
      survivorPlanet.holder.getWorldPosition(surWorld)
      _dir.copy(surWorld).sub(absWorld)
      if (_dir.lengthSq() < 1e-8) _dir.set(1, 0, 0)
      else _dir.normalize()
      const inv = new THREE.Matrix4().copy(survivorPlanet.mesh.matrixWorld).invert()
      _dir.transformDirection(inv).normalize()

      // Angle of attack from the relative orbital velocity vs. the contact normal.
      const vSur = planetVelocityWorld(survivorPlanet, new THREE.Vector3())
      const vRel = planetVelocityWorld(absorbedPlanet, new THREE.Vector3()).sub(vSur)
      const normal = absWorld.clone().sub(surWorld).normalize()
      const speed = vRel.length()
      const impactAngleDeg =
        speed > 1e-5
          ? Math.round(THREE.MathUtils.radToDeg(Math.acos(Math.min(1, Math.abs(vRel.dot(normal)) / speed))))
          : undefined

      return {
        survivorId: survivorBody.id,
        absorbedId: absorbedBody.id,
        impactAngleDeg,
        impactSpeed: Math.round(speed * 100) / 100,
        localPoint: [_local.x, _local.y, _local.z],
        direction: [_dir.x, _dir.y, _dir.z],
        color: colorForAbsorbed(absorbedBody, history ?? []),
        phase: survivorPlanet.phase,
        nodeAngle: survivorPlanet.nodeAngle,
        orbit: { ...survivorBody.orbit },
        at: Date.now(),
      }
    }
  }

  return null
}

export function setSolarAtmosphereState(
  system: SolarSystem | null | undefined,
  visible: boolean,
  wireframe: boolean,
) {
  if (!system) return
  for (const planet of system.planets) {
    if (!planet.atmosphere) continue
    planet.atmosphere.points.visible = !wireframe && (visible || planet.atmosphereSavedVisible)
  }
}

export function setSolarSystemWireframe(system: SolarSystem | null | undefined, wireframe: boolean) {
  if (!system) return
  for (const planet of system.planets) {
    planet.material.wireframe = wireframe
  }
}

export const ORBIT_HOME = {
  position: new THREE.Vector3(0, 9.5, 16),
  target: new THREE.Vector3(0, 0, 0),
}
