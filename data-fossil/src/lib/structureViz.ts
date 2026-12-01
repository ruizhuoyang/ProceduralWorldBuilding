// Debug layer (Class 11 · "Data structure visualization"): draw the structures the generator
// works from, right on the stone — digit bump centres, landform sites, and the Voronoi cells
// the cracks and the shatter follow. Everything sits just above the real displaced surface
// (same sampler as the mesh), and the group is parented to the rock so it turns with it.
import * as THREE from 'three'
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import { createDisplacementSampler, DISPLACEMENT_RADIUS_FLOOR, type DisplacementSample } from './buildFossilGeometry'
import { buildPlateCentres, buildRiftCentres, nearestCentre } from './cracks'
import { BUMP_ANGULAR_RADIUS } from './digitRegions'
import type { LandformKind } from './landforms'
import type { FossilParams } from './types'

export type StructureViz = {
  group: THREE.Group
  key: string
  labels: CSS2DObject[]
  disposables: { dispose: () => void }[]
}

const KIND_COLOR: Record<LandformKind, number> = {
  volcano: 0xff7a45,
  basin: 0x5fb0ff,
  cave: 0xc46fd0,
  ridge: 0x9be27a,
}

const LIFT = 1.022

export function structureKey(params: FossilParams, cracks: boolean): string {
  return JSON.stringify([
    params.digits,
    params.digitStrength,
    params.noiseStrength,
    params.noiseScale,
    params.fbmOctaves,
    params.normalStrength,
    params.baseRadius,
    params.radiusMax,
    params.landformLayers,
    params.surface?.kind,
    params.surface?.relief,
    cracks,
  ])
}

export function createStructureViz(params: FossilParams, cracks: boolean): StructureViz {
  const { seed, regions, landformSites, sample } = createDisplacementSampler(params)
  const s: DisplacementSample = { digit: 0, fbm: 0, landform: 0, grain: 0 }
  // Point on the actual surface (slightly lifted) for a unit direction.
  const onSurface = (d: THREE.Vector3, lift = LIFT) => {
    sample(d.x, d.y, d.z, s)
    let r = params.baseRadius + s.fbm + s.digit + s.grain + s.landform
    r = Math.min(params.radiusMax, Math.max(DISPLACEMENT_RADIUS_FLOOR, r))
    return d.clone().multiplyScalar(r * lift)
  }

  const group = new THREE.Group()
  group.name = 'structureViz'
  const labels: CSS2DObject[] = []
  const disposables: { dispose: () => void }[] = []

  const addPoints = (pts: number[], color: number, size: number, opacity: number) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    const m = new THREE.PointsMaterial({ color, size, sizeAttenuation: false, transparent: true, opacity, depthWrite: false })
    const p = new THREE.Points(g, m)
    p.renderOrder = 6
    group.add(p)
    disposables.push(g, m)
  }
  // Lines are drawn as dense fat dots: WebGL lines are 1 px and vanish on the pale stone.
  const addLine = (pts: THREE.Vector3[], color: number, opacity: number, loop: boolean, size = 3.2) => {
    const dense: number[] = []
    const n = loop ? pts.length : pts.length - 1
    for (let i = 0; i < n; i++) {
      const a = pts[i]!
      const b = pts[(i + 1) % pts.length]!
      for (let k = 0; k < 6; k++) {
        const t = k / 6
        dense.push(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)
      }
    }
    addPoints(dense, color, size, opacity)
  }
  const addLabel = (text: string, at: THREE.Vector3, cls: string) => {
    const el = document.createElement('div')
    el.className = `structure-label ${cls}`
    el.textContent = text
    const o = new CSS2DObject(el)
    o.position.copy(at)
    group.add(o)
    labels.push(o)
  }
  // Ring of angular radius `ang` around unit direction `c` (on the surface).
  const ring = (c: THREE.Vector3, ang: number, color: number, opacity: number) => {
    const a = new THREE.Vector3(0, 1, 0)
    if (Math.abs(c.dot(a)) > 0.9) a.set(1, 0, 0)
    const u = a.cross(c).normalize()
    const v = c.clone().cross(u).normalize()
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < 64; i++) {
      const t = (i / 64) * Math.PI * 2
      const d = c
        .clone()
        .multiplyScalar(Math.cos(ang))
        .addScaledVector(u, Math.sin(ang) * Math.cos(t))
        .addScaledVector(v, Math.sin(ang) * Math.sin(t))
        .normalize()
      pts.push(onSurface(d))
    }
    addLine(pts, color, opacity, true)
  }

  // ── Voronoi cells (borders where the nearest centre changes on a lat-long grid). ──
  if (cracks) {
    const rifts = buildRiftCentres(seed)
    const plates = buildPlateCentres(seed)
    const W = 360
    const H = 180
    const dirs: THREE.Vector3[] = []
    const rCell = new Int16Array(W * H)
    const pCell = new Int16Array(W * H)
    for (let j = 0; j < H; j++) {
      const th = ((j + 0.5) / H) * Math.PI
      for (let i = 0; i < W; i++) {
        const ph = (i / W) * Math.PI * 2
        const d = new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph))
        const k = j * W + i
        dirs.push(d)
        rCell[k] = nearestCentre(d, rifts)
        pCell[k] = nearestCentre(d, plates)
      }
    }
    const riftPts: number[] = []
    const platePts: number[] = []
    const mid = new THREE.Vector3()
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i
        for (const n of [j * W + ((i + 1) % W), j + 1 < H ? (j + 1) * W + i : -1]) {
          if (n < 0) continue
          const isRift = rCell[k] !== rCell[n]
          const isPlate = !isRift && pCell[k] !== pCell[n]
          if (!isRift && !isPlate) continue
          mid.copy(dirs[k]!).add(dirs[n]!).normalize()
          const p = onSurface(mid)
          ;(isRift ? riftPts : platePts).push(p.x, p.y, p.z)
        }
      }
    }
    addPoints(platePts, 0x3f8f9c, 2.2, 0.75)
    addPoints(riftPts, 0x1fd8f0, 3.6, 1)
    // Cell centres.
    const cPts: number[] = []
    for (const c of rifts) {
      const p = onSurface(c, LIFT * 1.004)
      cPts.push(p.x, p.y, p.z)
    }
    addPoints(cPts, 0xffffff, 7, 1)
  }

  // ── Landform sites: reach rings (ridges: their spine). ──
  for (const site of landformSites) {
    const c = new THREE.Vector3(site.x, site.y, site.z).normalize()
    const color = KIND_COLOR[site.kind]
    if (site.kind === 'ridge') {
      const axis = new THREE.Vector3(site.ax, site.ay, site.az)
      const n = c.clone().cross(axis).normalize()
      const len = site.radius * site.aspect
      const pts: THREE.Vector3[] = []
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * 2 - 1
        pts.push(onSurface(c.clone().applyAxisAngle(n, t * len)))
      }
      addLine(pts, color, 1, false, 4.5)
      ring(c, site.radius, color, 0.6)
    } else {
      ring(c, site.radius, color, 1)
    }
    const centre = onSurface(c, LIFT * 1.01)
    const cg = new THREE.BufferGeometry().setFromPoints([centre])
    const cm = new THREE.PointsMaterial({ color, size: 9, sizeAttenuation: false })
    group.add(new THREE.Points(cg, cm))
    disposables.push(cg, cm)
  }

  // ── Digit bump centres: marker + falloff ring + the digit itself. ──
  for (const r of regions) {
    const c = new THREE.Vector3(...r.center).normalize()
    ring(c, BUMP_ANGULAR_RADIUS, 0xe0a050, 0.85)
    const p = onSurface(c, LIFT * 1.01)
    const g = new THREE.BufferGeometry().setFromPoints([p])
    const m = new THREE.PointsMaterial({ color: 0xe0a050, size: 11, sizeAttenuation: false })
    group.add(new THREE.Points(g, m))
    disposables.push(g, m)
    addLabel(String(r.digit), onSurface(c, LIFT * 1.06), 'structure-label--digit')
  }

  return { group, key: structureKey(params, cracks), labels, disposables }
}

export function disposeStructureViz(v: StructureViz | null | undefined) {
  if (!v) return
  for (const l of v.labels) l.element.remove()
  v.group.removeFromParent()
  for (const d of v.disposables) d.dispose()
}
