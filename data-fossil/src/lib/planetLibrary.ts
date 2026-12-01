// Planets formed by collisions in the stellar system, kept in their own tray row.
// Each entry stores the whole system body (planet state + orbit) and a rendered thumbnail, so a
// formed planet can be dropped back into the system later.
import * as THREE from 'three'
import { buildFormedPlanetGeometry, isImpactScar, type FormedPlanetState } from './planetFormation'
import { applyStoneNoiseParams, enableStoneNoiseMaterial } from './stoneNoiseMaterial'
import { createStoneMaterial } from './surfaceMaterial'
import type { SystemBody } from './systemBodies'

export type SavedPlanet = {
  id: string
  /** Changes when the planet changes (new impacts, rename) — triggers a re-save. */
  signature: string
  label: string
  thumb: string
  savedAt: number
  body: SystemBody
}

const KEY = 'data-fossil-planets-v1'
export const SAVED_PLANETS_MAX = 12

/** A body counts as a formed planet once it has taken at least one impact. */
export function isFormedPlanet(body: SystemBody): boolean {
  return body.planet.scars.some(isImpactScar)
}

export function planetSignature(body: SystemBody): string {
  return `${body.id}|${body.planet.scars.length}|${body.label}`
}

export function loadSavedPlanets(): SavedPlanet[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const list = JSON.parse(raw) as unknown
    if (!Array.isArray(list)) return []
    return list.filter(
      (p): p is SavedPlanet =>
        !!p && typeof p === 'object' && typeof (p as SavedPlanet).id === 'string' && !!(p as SavedPlanet).body?.planet,
    )
  } catch {
    return []
  }
}

export function saveSavedPlanets(list: SavedPlanet[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(-SAVED_PLANETS_MAX)))
  } catch {
    /* storage full — keep the in-memory list */
  }
}

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let queue: Promise<unknown> = Promise.resolve()

function ensureRenderer(size: number) {
  if (renderer) return
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(size, size)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.setClearColor(0x000000, 0)
  scene = new THREE.Scene()
  scene.add(new THREE.AmbientLight(0xd4d1cb, 0.7))
  const key = new THREE.DirectionalLight(0xfff0e0, 1.6)
  key.position.set(3, 3.5, 3)
  const rim = new THREE.DirectionalLight(0xffc98f, 0.9)
  rim.position.set(-2.5, 1.5, -3)
  scene.add(key, rim)
  camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30)
}

/** Render a formed planet (with its impact imprints) to a small thumbnail data URL. */
export function renderPlanetThumb(planet: FormedPlanetState, size = 160): Promise<string> {
  const job = queue.then(async () => {
    ensureRenderer(size)
    const built = buildFormedPlanetGeometry(planet)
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
    // Turn the newest impact toward the camera so the thumbnail shows the planet's history.
    const last = planet.scars[planet.scars.length - 1]
    if (last) {
      const d = new THREE.Vector3(...last.localPoint).normalize()
      mesh.quaternion.setFromUnitVectors(d, new THREE.Vector3(0.25, 0.2, 1).normalize())
    }
    scene!.add(mesh)
    const r = Math.max(0.5, built.radiusMax)
    camera!.position.set(0, 0, r * 4.4)
    camera!.lookAt(0, 0, 0)
    try {
      await renderer!.compileAsync(scene!, camera!)
    } catch {
      /* compile inside render() */
    }
    renderer!.clear()
    renderer!.render(scene!, camera!)
    let url = ''
    try {
      url = renderer!.domElement.toDataURL('image/webp', 0.85)
    } catch {
      url = ''
    }
    scene!.remove(mesh)
    built.geometry.dispose()
    material.dispose()
    return url
  })
  queue = job.catch(() => undefined)
  return job
}
