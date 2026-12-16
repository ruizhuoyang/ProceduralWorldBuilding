// The other star systems, seen from the active one: at each system's place in the galaxy
// (relative to the active system, which always sits at the origin) the same grainy particle star
// the active system uses — so arriving there is seamless — plus a soft glow that only shows from
// far away, and a small clickable name tag. Clicking flies the camera there.
import * as THREE from 'three'
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import { createGrainStar, type GrainStar } from './grainStar'
import {
  createSolarSystem,
  disposeSolarSystem,
  setSolarStarKind,
  syncSolarOrbits,
  tickSolarSystem,
  starKindLook,
  type SolarSystem,
  type StarKind,
} from './solarSystem'
import { systemMeshKey, type SystemBody } from './systemBodies'
import type { OrbitSystemSettings } from './orbit'

export type DistantSystemInfo = {
  id: string
  name: string
  star: StarKind
  /** Position relative to the active system's star. */
  offset: [number, number, number]
  /** Its planets: drawn (orbits and all) out there too, so flying in shows them already moving. */
  bodies: SystemBody[]
}

type Entry = {
  id: string
  group: THREE.Group
  sprite: THREE.Sprite
  grain: GrainStar
  core: THREE.Mesh
  label: CSS2DObject
  key: string
  /** The system's planets + orbits (its star is drawn by grain/core above). */
  solar: SolarSystem | null
  solarKey: string
}

export type DistantSystems = {
  root: THREE.Group
  entries: Entry[]
  texture: THREE.CanvasTexture
  onPick: ((id: string) => void) | null
  /**
   * Solar systems handed over on a switch: the one just left waits here (keyed by its mesh key)
   * for its distant entry to adopt it, so neither side rebuilds. Unclaimed ones are disposed.
   */
  spare: Map<string, SolarSystem>
}

function makeGlowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.12, 'rgba(255,255,255,0.85)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.22)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createDistantSystems(): DistantSystems {
  const root = new THREE.Group()
  root.name = 'distantSystems'
  return { root, entries: [], texture: makeGlowTexture(), onPick: null, spare: new Map() }
}

function disposeEntry(e: Entry) {
  e.label.element.remove()
  e.group.removeFromParent()
  e.sprite.material.dispose()
  e.grain.dispose()
  e.core.geometry.dispose()
  ;(e.core.material as THREE.Material).dispose()
  disposeSolarSystem(e.solar)
  e.solar = null
}

/** Identifies a system's planets for hand-over, ignoring orbit phase (it keeps moving). */
export function handoffKey(bodies: SystemBody[]): string {
  return systemMeshKey(bodies.map((b) => ({ ...b, phase: 0 })))
}

/** Distant look: the entry draws the star, and planet name tags stay off (too small to read). */
function setSolarDistant(solar: SolarSystem, distant: boolean) {
  solar.star.visible = !distant
  solar.grain.points.visible = !distant
  for (const planet of solar.planets) {
    for (const child of planet.holder.children) {
      if (child instanceof CSS2DObject) child.visible = !distant
    }
  }
}

/**
 * Switching in: take the arriving system's live planets out of the distant set so they carry on
 * as the active system (same objects, same orbit phases — nothing pops). Returns null if that
 * system has no matching solar here.
 */
export function takeDistantSolar(d: DistantSystems, meshKey: string): SolarSystem | null {
  for (const e of d.entries) {
    if (!e.solar || e.solarKey !== meshKey) continue
    const solar = e.solar
    e.solar = null
    e.solarKey = ''
    solar.root.removeFromParent()
    solar.root.position.set(0, 0, 0)
    setSolarDistant(solar, false)
    return solar
  }
  return null
}

/** Switching out: keep the system just left so its distant entry can adopt it. */
export function stashSpareSolar(d: DistantSystems, meshKey: string, solar: SolarSystem) {
  solar.root.removeFromParent()
  const old = d.spare.get(meshKey)
  if (old && old !== solar) disposeSolarSystem(old)
  d.spare.set(meshKey, solar)
}

/** Dispose hand-overs nobody claimed (the frame after a switch / rebuild). */
export function flushSpareSolars(d: DistantSystems) {
  if (!d.spare.size) return
  for (const solar of d.spare.values()) disposeSolarSystem(solar)
  d.spare.clear()
}

/** Rebuild / move the far stars to match the current list (cheap: a handful of sprites). */
export function syncDistantSystems(
  d: DistantSystems,
  list: DistantSystemInfo[],
  settings: OrbitSystemSettings,
  /** Applies the scene's wireframe / atmosphere state to a newly built solar. */
  apply?: (solar: SolarSystem) => void,
) {
  const keep = new Set(list.map((s) => s.id))
  d.entries = d.entries.filter((e) => {
    if (keep.has(e.id)) return true
    disposeEntry(e)
    return false
  })
  for (const s of list) {
    const look = starKindLook(s.star)
    const key = `${s.star}|${s.name}`
    let e = d.entries.find((x) => x.id === s.id)
    if (!e) {
      const group = new THREE.Group()
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: d.texture,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          toneMapped: false,
        }),
      )
      group.add(sprite)
      // Same star as createSolarSystem builds (radius, seed, core) so the hand-off is invisible.
      const grain = createGrainStar(0.55)
      group.add(grain.points)
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 24, 16),
        new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false }),
      )
      group.add(core)
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'fossil-system-label'
      const id = s.id
      el.addEventListener('pointerdown', (ev) => ev.stopPropagation())
      el.addEventListener('click', (ev) => {
        ev.stopPropagation()
        d.onPick?.(id)
      })
      const label = new CSS2DObject(el)
      label.position.set(0, -1.1, 0)
      label.center.set(0.5, 0)
      group.add(label)
      d.root.add(group)
      e = { id: s.id, group, sprite, grain, core, label, key: '', solar: null, solarKey: '' }
      d.entries.push(e)
    }
    e.group.position.set(...s.offset)
    if (e.key !== key) {
      e.key = key
      e.sprite.material.color.setHex(look.light)
      e.sprite.scale.setScalar(2.6 * look.scale)
      const mat = e.grain.points.material as THREE.ShaderMaterial
      ;(mat.uniforms.uTint!.value as THREE.Color).setRGB(...look.tint)
      e.grain.points.scale.setScalar(look.scale)
      ;(e.core.material as THREE.MeshBasicMaterial).color.setHex(look.core)
      e.core.scale.setScalar(look.scale)
      e.label.element.textContent = s.name
      e.label.element.title = `Fly to ${s.name}`
    }
    const meshKey = handoffKey(s.bodies)
    if (!e.solar || e.solarKey !== meshKey) {
      disposeSolarSystem(e.solar)
      const handed = d.spare.get(meshKey)
      if (handed) d.spare.delete(meshKey)
      e.solar = handed ?? createSolarSystem(s.bodies, settings)
      e.solarKey = meshKey
      setSolarDistant(e.solar, true)
      e.group.add(e.solar.root)
      if (!handed) apply?.(e.solar)
    }
    syncSolarOrbits(e.solar, s.bodies, settings)
    setSolarStarKind(e.solar, s.star)
  }
}

/** Keep the far planets moving (no collisions out there — those happen where you are). */
export function tickDistantSystems(d: DistantSystems, dt: number, playing: boolean, particles: boolean) {
  for (const e of d.entries) if (e.solar) tickSolarSystem(e.solar, dt, playing, particles)
}

/** The far glow keeps distant stars findable; it fades out on approach (gone by ~9 units),
 *  leaving only the particle star — exactly what the system looks like once it is active. */
export function stepDistantSystems(d: DistantSystems, camera: THREE.Camera) {
  for (const e of d.entries) {
    const dist = camera.position.distanceTo(e.group.position)
    e.sprite.material.opacity = THREE.MathUtils.smoothstep(dist, 9, 22) * 0.9
    e.sprite.visible = e.sprite.material.opacity > 0.01
  }
}

export function setDistantSystemsVisible(d: DistantSystems, visible: boolean) {
  d.root.visible = visible
  for (const e of d.entries) e.label.visible = visible
}

export function disposeDistantSystems(d: DistantSystems | null | undefined) {
  if (!d) return
  for (const e of d.entries) disposeEntry(e)
  d.entries = []
  d.root.removeFromParent()
  d.texture.dispose()
}
