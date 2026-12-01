// The other star systems, seen from the active one: at each system's place in the galaxy
// (relative to the active system, which always sits at the origin) the same grainy particle star
// the active system uses — so arriving there is seamless — plus a soft glow that only shows from
// far away, and a small clickable name tag. Clicking flies the camera there.
import * as THREE from 'three'
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import { createGrainStar, type GrainStar } from './grainStar'
import { starKindLook, type StarKind } from './solarSystem'

export type DistantSystemInfo = {
  id: string
  name: string
  star: StarKind
  /** Position relative to the active system's star. */
  offset: [number, number, number]
}

type Entry = {
  id: string
  group: THREE.Group
  sprite: THREE.Sprite
  grain: GrainStar
  core: THREE.Mesh
  label: CSS2DObject
  key: string
}

export type DistantSystems = {
  root: THREE.Group
  entries: Entry[]
  texture: THREE.CanvasTexture
  onPick: ((id: string) => void) | null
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
  return { root, entries: [], texture: makeGlowTexture(), onPick: null }
}

function disposeEntry(e: Entry) {
  e.label.element.remove()
  e.group.removeFromParent()
  e.sprite.material.dispose()
  e.grain.dispose()
  e.core.geometry.dispose()
  ;(e.core.material as THREE.Material).dispose()
}

/** Rebuild / move the far stars to match the current list (cheap: a handful of sprites). */
export function syncDistantSystems(d: DistantSystems, list: DistantSystemInfo[]) {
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
      e = { id: s.id, group, sprite, grain, core, label, key: '' }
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
  }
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
