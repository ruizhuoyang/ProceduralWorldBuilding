// Visual debug layers (Class 11): reveal the data and algorithms behind the fossil.
//  - Displacement heatmap: which term (digits / fBm / landforms / grain) shaped each vertex
//  - Timelapse: rebuild the rock one term at a time
//  - Collision layer: the exact contact test the stellar system runs every frame
//  - Performance overlay: renderer.info + particle budgets, written straight to the DOM
import * as THREE from 'three'
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import {
  createDisplacementSampler,
  DISPLACEMENT_RADIUS_FLOOR,
  type DisplacementSample,
} from './buildFossilGeometry'
import { pairContact, type SolarSystem } from './solarSystem'
import type { FossilParams } from './types'

// ─── Shared types ───────────────────────────────────────────────────────

export type HeatmapChannel = 'off' | 'dominant' | 'digit' | 'fbm' | 'landform' | 'grain'

export type DebugSettings = {
  heatmap: HeatmapChannel
  /** Overlay: the rules and parameters that generated the stone (digits → seed → field). */
  rules: boolean
  /** Draw the generator's structures on the stone: digit centres, landform sites, Voronoi cells. */
  structure: boolean
  collisionRadii: boolean
  eventLog: boolean
  perfOverlay: boolean
}

export const DEFAULT_DEBUG: DebugSettings = {
  heatmap: 'off',
  rules: false,
  structure: false,
  collisionRadii: false,
  eventLog: false,
  perfOverlay: false,
}

export type DebugEventKind = 'build' | 'timelapse' | 'approach' | 'collision' | 'merge' | 'view'

export type DebugEvent = {
  id: number
  t: number
  kind: DebugEventKind
  text: string
}

export type TermKey = 'digit' | 'fbm' | 'landform' | 'grain'
export const TERM_KEYS: TermKey[] = ['digit', 'fbm', 'landform', 'grain']

export const TERM_INFO: Record<TermKey, { label: string; color: string; formula: string }> = {
  digit: { label: 'Digit bumps', color: '#e0a050', formula: '(d/9)·digitStrength · falloff(angle)' },
  fbm: { label: 'fBm noise', color: '#4fb3bf', formula: 'fbm(dir·scale, octaves)·noiseStrength' },
  landform: { label: 'Landforms', color: '#c46fd0', formula: 'Σ volcano / basin / cave / ridge sites' },
  grain: { label: 'Surface grain', color: '#bfc4c9', formula: 'fbm3(dir·scale·6.5)·0.04·grain' },
}

// ─── Displacement channels ──────────────────────────────────────────────

export type TermStats = { min: number; max: number; meanAbs: number; share: number }

export type DisplacementChannels = {
  count: number
  /** Unit direction of every vertex (the undeformed sphere). */
  dirs: Float32Array
  terms: Record<TermKey, Float32Array>
  stats: Record<TermKey, TermStats>
  baseRadius: number
  radiusMax: number
  /** Polar scale from the surface oblateness (1 = sphere). */
  flatten: number
  /** Positions of the finished mesh, restored after a timelapse. */
  finalPositions: Float32Array
  sampleMs: number
}

/**
 * Re-sample the four displacement terms for an existing fossil mesh. Displacement is purely
 * radial, so each vertex direction recovers its unit-sphere sample point exactly.
 */
export function computeDisplacementChannels(
  params: FossilParams,
  geometry: THREE.BufferGeometry,
): DisplacementChannels | null {
  const pos = geometry.getAttribute('position') as THREE.BufferAttribute | undefined
  if (!pos || pos.count === 0) return null
  const t0 = performance.now()
  const { sample } = createDisplacementSampler(params)
  const flatten = 1 - (params.surface?.oblateness ?? 0)
  const count = pos.count
  const dirs = new Float32Array(count * 3)
  const terms: Record<TermKey, Float32Array> = {
    digit: new Float32Array(count),
    fbm: new Float32Array(count),
    landform: new Float32Array(count),
    grain: new Float32Array(count),
  }
  const s: DisplacementSample = { digit: 0, fbm: 0, landform: 0, grain: 0 }
  const sumAbs: Record<TermKey, number> = { digit: 0, fbm: 0, landform: 0, grain: 0 }
  const mins: Record<TermKey, number> = { digit: Infinity, fbm: Infinity, landform: Infinity, grain: Infinity }
  const maxs: Record<TermKey, number> = { digit: -Infinity, fbm: -Infinity, landform: -Infinity, grain: -Infinity }

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i) / flatten
    const z = pos.getZ(i)
    const len = Math.hypot(x, y, z) || 1
    const dx = x / len
    const dy = y / len
    const dz = z / len
    dirs[i * 3] = dx
    dirs[i * 3 + 1] = dy
    dirs[i * 3 + 2] = dz
    sample(dx, dy, dz, s)
    for (const k of TERM_KEYS) {
      const v = s[k]
      terms[k][i] = v
      sumAbs[k] += Math.abs(v)
      if (v < mins[k]) mins[k] = v
      if (v > maxs[k]) maxs[k] = v
    }
  }

  const total = TERM_KEYS.reduce((acc, k) => acc + sumAbs[k], 0) || 1
  const stats = {} as Record<TermKey, TermStats>
  for (const k of TERM_KEYS) {
    stats[k] = {
      min: Number.isFinite(mins[k]) ? mins[k] : 0,
      max: Number.isFinite(maxs[k]) ? maxs[k] : 0,
      meanAbs: sumAbs[k] / count,
      share: sumAbs[k] / total,
    }
  }

  return {
    count,
    dirs,
    terms,
    stats,
    baseRadius: params.baseRadius,
    radiusMax: params.radiusMax,
    flatten,
    finalPositions: new Float32Array(pos.array as Float32Array),
    sampleMs: performance.now() - t0,
  }
}

// ─── Heatmap colors ─────────────────────────────────────────────────────

const _c = new THREE.Color()
const _neg = new THREE.Color('#3d7bd9')
const _zero = new THREE.Color('#2a2a2e')
const _pos = new THREE.Color('#f0a040')
const TERM_COLORS: Record<TermKey, THREE.Color> = {
  digit: new THREE.Color(TERM_INFO.digit.color),
  fbm: new THREE.Color(TERM_INFO.fbm.color),
  landform: new THREE.Color(TERM_INFO.landform.color),
  grain: new THREE.Color(TERM_INFO.grain.color),
}

function ensureColorAttr(geometry: THREE.BufferGeometry, count: number): THREE.BufferAttribute {
  let attr = geometry.getAttribute('color') as THREE.BufferAttribute | undefined
  if (!attr || attr.count !== count) {
    attr = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
    geometry.setAttribute('color', attr)
  }
  return attr
}

/**
 * dominant: hue = the term with the largest |displacement| at that vertex, brightness = its size.
 * single term: diverging map, blue = pushed in, orange = pushed out, normalised by max |value|.
 */
export function writeHeatmapColors(
  geometry: THREE.BufferGeometry,
  ch: DisplacementChannels,
  channel: Exclude<HeatmapChannel, 'off'>,
) {
  const attr = ensureColorAttr(geometry, ch.count)
  const arr = attr.array as Float32Array

  if (channel === 'dominant') {
    let peak = 1e-6
    for (let i = 0; i < ch.count; i++) {
      for (const k of TERM_KEYS) peak = Math.max(peak, Math.abs(ch.terms[k][i]!))
    }
    for (let i = 0; i < ch.count; i++) {
      let best: TermKey = 'fbm'
      let bestAbs = -1
      for (const k of TERM_KEYS) {
        const a = Math.abs(ch.terms[k][i]!)
        if (a > bestAbs) {
          bestAbs = a
          best = k
        }
      }
      const t = 0.25 + 0.75 * Math.sqrt(bestAbs / peak)
      _c.copy(_zero).lerp(TERM_COLORS[best], t)
      arr[i * 3] = _c.r
      arr[i * 3 + 1] = _c.g
      arr[i * 3 + 2] = _c.b
    }
  } else {
    const values = ch.terms[channel]
    let peak = 0
    for (let i = 0; i < ch.count; i++) peak = Math.max(peak, Math.abs(values[i]!))
    if (peak < 1e-5) {
      // Term contributes nothing (e.g. no landform layers enabled): flat neutral grey.
      arr.fill(0.33)
      attr.needsUpdate = true
      return
    }
    for (let i = 0; i < ch.count; i++) {
      const v = values[i]! / peak
      _c.copy(_zero).lerp(v >= 0 ? _pos : _neg, Math.min(1, Math.abs(v)))
      arr[i * 3] = _c.r
      arr[i * 3 + 1] = _c.g
      arr[i * 3 + 2] = _c.b
    }
  }
  attr.needsUpdate = true
}

export function createHeatmapMaterial(): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({ vertexColors: true })
}

// ─── Timelapse ──────────────────────────────────────────────────────────

export type TimelapseStage = {
  /** Term being added this stage (null = sphere hold / final shading). */
  term: TermKey | null
  title: string
  ramp: number
  hold: number
}

export const TIMELAPSE_STAGES: TimelapseStage[] = [
  { term: null, title: 'Base icosphere · r = baseRadius', ramp: 0, hold: 1.1 },
  { term: 'digit', title: '+ Digit bumps · Fibonacci-spiral regions', ramp: 1.3, hold: 0.7 },
  { term: 'fbm', title: '+ fBm noise · seeded 3D Perlin', ramp: 1.3, hold: 0.7 },
  { term: 'landform', title: '+ Landforms · volcano / basin / cave sites', ramp: 1.3, hold: 0.7 },
  { term: 'grain', title: '+ Surface grain · fine fBm', ramp: 1.0, hold: 0.6 },
  { term: null, title: 'Stone shader · height LUT + mottling', ramp: 0, hold: 1.4 },
]

export type TimelapseState = {
  ch: DisplacementChannels
  stage: number
  t: number
  weights: Record<TermKey, number>
}

export function startTimelapse(ch: DisplacementChannels): TimelapseState {
  return { ch, stage: 0, t: 0, weights: { digit: 0, fbm: 0, landform: 0, grain: 0 } }
}

function smooth(x: number) {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}

/**
 * Advance the timelapse and write partial positions: r = base + Σ wₖ·termₖ (clamped as in the builder).
 * Returns the stage index that just began (for logging) or null, and done = true when finished.
 */
export function tickTimelapse(
  tl: TimelapseState,
  geometry: THREE.BufferGeometry,
  dt: number,
): { began: number | null; done: boolean } {
  let began: number | null = null
  if (tl.t === 0 && tl.stage === 0) began = 0
  tl.t += dt
  let stage = TIMELAPSE_STAGES[tl.stage]!
  while (tl.t >= stage.ramp + stage.hold) {
    if (stage.term) tl.weights[stage.term] = 1
    tl.t -= stage.ramp + stage.hold
    tl.stage++
    if (tl.stage >= TIMELAPSE_STAGES.length) return { began, done: true }
    began = tl.stage
    stage = TIMELAPSE_STAGES[tl.stage]!
  }
  if (stage.term) tl.weights[stage.term] = stage.ramp > 0 ? smooth(tl.t / stage.ramp) : 1

  const pos = geometry.getAttribute('position') as THREE.BufferAttribute
  if (pos.count !== tl.ch.count) return { began, done: true }
  const arr = pos.array as Float32Array
  const { dirs, terms, baseRadius, radiusMax } = tl.ch
  const w = tl.weights
  for (let i = 0; i < tl.ch.count; i++) {
    let r =
      baseRadius +
      w.digit * terms.digit[i]! +
      w.fbm * terms.fbm[i]! +
      w.landform * terms.landform[i]! +
      w.grain * terms.grain[i]!
    r = Math.min(radiusMax, Math.max(DISPLACEMENT_RADIUS_FLOOR, r))
    arr[i * 3] = dirs[i * 3]! * r
    arr[i * 3 + 1] = dirs[i * 3 + 1]! * r * tl.ch.flatten
    arr[i * 3 + 2] = dirs[i * 3 + 2]! * r
  }
  pos.needsUpdate = true
  geometry.computeVertexNormals()
  return { began, done: false }
}

export function restoreFinalPositions(geometry: THREE.BufferGeometry, ch: DisplacementChannels) {
  const pos = geometry.getAttribute('position') as THREE.BufferAttribute
  if (pos.count !== ch.count) return
  ;(pos.array as Float32Array).set(ch.finalPositions)
  pos.needsUpdate = true
  geometry.computeVertexNormals()
}

// ─── Collision layer ────────────────────────────────────────────────────

type PlanetDebug = {
  sphere: THREE.LineSegments
  label: CSS2DObject
}

export type CollisionDebug = {
  group: THREE.Group
  planets: Map<string, PlanetDebug>
  pairLines: THREE.LineSegments
  pairLabel: CSS2DObject
  sphereGeo: THREE.WireframeGeometry
  /** Pairs currently flagged as "approaching" (for the event log hysteresis). */
  near: Set<string>
}

/** History caps at 12 fossils → at most 66 pairs; leave headroom. */
const MAX_PAIRS = 128
const RING_SAFE = new THREE.Color('#4fb3bf')
const RING_NEAR = new THREE.Color('#f0c040')
const RING_HIT = new THREE.Color('#ff4d4d')

function debugLabel(className: string): CSS2DObject {
  const el = document.createElement('div')
  el.className = className
  return new CSS2DObject(el)
}

export function createCollisionDebug(): CollisionDebug {
  const group = new THREE.Group()
  group.name = 'debug:collision'
  // Fixed-capacity buffers: replacing attributes every frame would leak GL buffers.
  const pairGeo = new THREE.BufferGeometry()
  const cap = MAX_PAIRS * 2
  pairGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage))
  pairGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage))
  pairGeo.setDrawRange(0, 0)
  const pairLines = new THREE.LineSegments(
    pairGeo,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthTest: false }),
  )
  pairLines.renderOrder = 10
  pairLines.frustumCulled = false
  group.add(pairLines)
  const pairLabel = debugLabel('fossil-debug-label fossil-debug-label--pair')
  group.add(pairLabel)
  return {
    group,
    planets: new Map(),
    pairLines,
    pairLabel,
    sphereGeo: new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1, 2)),
    near: new Set(),
  }
}

const _wa = new THREE.Vector3()
const _wb = new THREE.Vector3()
const _mid = new THREE.Vector3()

export type ApproachNote = { a: string; b: string; ratio: number; dist: number; reach: number }

/**
 * Sync rings, pair lines and labels with the solar system. Ring radius = collisionRadius (world).
 * Ratio = dist / reach: < 1 is a hit, < 2 is flagged as an approach.
 * Returns newly-approaching pairs so the canvas can log them.
 */
export function updateCollisionDebug(
  dbg: CollisionDebug,
  system: SolarSystem,
  nameOf: (id: string) => string,
): ApproachNote[] {
  const notes: ApproachNote[] = []
  const alive = new Set(system.planets.map((p) => p.id))
  for (const [id, pd] of dbg.planets) {
    if (alive.has(id)) continue
    dbg.group.remove(pd.sphere, pd.label)
    ;(pd.sphere.material as THREE.Material).dispose()
    pd.label.element.remove()
    dbg.planets.delete(id)
  }

  system.root.updateMatrixWorld(true)
  const minRatio = new Map<string, number>()
  const planets = system.planets
  const n = planets.length
  const geo = dbg.pairLines.geometry
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute
  const colAttr = geo.getAttribute('color') as THREE.BufferAttribute
  const pos = posAttr.array as Float32Array
  const col = colAttr.array as Float32Array
  let best: { ratio: number; text: string } | null = null
  let p = 0

  for (let i = 0; i < n; i++) {
    const pa = planets[i]!
    pa.holder.getWorldPosition(_wa)
    for (let j = i + 1; j < n; j++) {
      const pb = planets[j]!
      pb.holder.getWorldPosition(_wb)
      const c = pairContact(pa, pb, _wa, _wb)
      const ratio = c.dist / Math.max(1e-6, c.reach)
      const color = c.hit ? RING_HIT : ratio < 2 ? RING_NEAR : RING_SAFE
      if (p < MAX_PAIRS) {
        pos.set([_wa.x, _wa.y, _wa.z, _wb.x, _wb.y, _wb.z], p * 6)
        col.set([color.r, color.g, color.b, color.r, color.g, color.b], p * 6)
        p++
      }
      for (const id of [pa.id, pb.id]) minRatio.set(id, Math.min(minRatio.get(id) ?? Infinity, ratio))
      if (!best || ratio < best.ratio) {
        _mid.lerpVectors(_wa, _wb, 0.5)
        dbg.pairLabel.position.copy(_mid)
        best = {
          ratio,
          text:
            `${nameOf(pa.id)} ↔ ${nameOf(pb.id)}\n` +
            `d ${c.dist.toFixed(2)} / reach ${c.reach.toFixed(2)} = ${ratio.toFixed(2)}` +
            (c.sameTrack ? '\nsame-track gate ON' : ''),
        }
      }
      const key = pa.id < pb.id ? `${pa.id}|${pb.id}` : `${pb.id}|${pa.id}`
      if (ratio < 2 && !dbg.near.has(key)) {
        dbg.near.add(key)
        notes.push({ a: nameOf(pa.id), b: nameOf(pb.id), ratio, dist: c.dist, reach: c.reach })
      } else if (ratio > 2.5) {
        dbg.near.delete(key)
      }
    }
  }

  geo.setDrawRange(0, p * 2)
  posAttr.needsUpdate = true
  colAttr.needsUpdate = true
  dbg.pairLabel.visible = best !== null
  dbg.pairLabel.element.textContent = best?.text ?? ''
  dbg.pairLabel.element.classList.toggle('fossil-debug-label--hot', (best?.ratio ?? 9) < 2)

  for (const planet of planets) {
    let pd = dbg.planets.get(planet.id)
    if (!pd) {
      const sphere = new THREE.LineSegments(
        dbg.sphereGeo,
        new THREE.LineBasicMaterial({ color: RING_SAFE, transparent: true, opacity: 0.55, depthTest: false }),
      )
      sphere.renderOrder = 10
      const label = debugLabel('fossil-debug-label')
      dbg.group.add(sphere, label)
      pd = { sphere, label }
      dbg.planets.set(planet.id, pd)
    }
    planet.holder.getWorldPosition(_wa)
    pd.sphere.position.copy(_wa)
    pd.sphere.scale.setScalar(planet.collisionRadius)
    const ratio = minRatio.get(planet.id) ?? Infinity
    ;(pd.sphere.material as THREE.LineBasicMaterial).color.copy(
      ratio <= 1 ? RING_HIT : ratio < 2 ? RING_NEAR : RING_SAFE,
    )
    pd.label.position.copy(_wa).add(_mid.set(0, planet.collisionRadius * 1.15, 0))
    pd.label.element.textContent =
      `r ${planet.collisionRadius.toFixed(2)} · a ${planet.semiMajor.toFixed(1)} · e ${planet.eccentricity.toFixed(2)}`
  }
  return notes
}

export function disposeCollisionDebug(dbg: CollisionDebug | null | undefined) {
  if (!dbg) return
  dbg.group.removeFromParent()
  for (const pd of dbg.planets.values()) {
    ;(pd.sphere.material as THREE.Material).dispose()
    pd.label.element.remove()
  }
  dbg.planets.clear()
  dbg.pairLabel.element.remove()
  dbg.pairLines.geometry.dispose()
  ;(dbg.pairLines.material as THREE.Material).dispose()
  dbg.sphereGeo.dispose()
}

// ─── Performance overlay ────────────────────────────────────────────────

export type PerfSample = {
  calls: number
  triangles: number
  points: number
  lines: number
  geometries: number
  textures: number
}

export type PerfOverlay = {
  el: HTMLDivElement
  frames: number
  acc: number
  worstMs: number
  fps: number
}

export function createPerfOverlay(container: HTMLElement): PerfOverlay {
  const el = document.createElement('div')
  el.className = 'fossil-perf'
  el.hidden = true
  container.appendChild(el)
  return { el, frames: 0, acc: 0, worstMs: 0, fps: 0 }
}

function fmt(n: number) {
  return n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : `${n}`
}

/**
 * Accumulate frame time; refresh the DOM 4×/s only. Writing straight to the element keeps the
 * overlay itself from re-rendering React every frame (which would skew the numbers it shows).
 */
export function tickPerfOverlay(
  perf: PerfOverlay,
  dt: number,
  info: PerfSample,
  extra: { label: string; value: string }[],
) {
  perf.frames++
  perf.acc += dt
  perf.worstMs = Math.max(perf.worstMs, dt * 1000)
  if (perf.acc < 0.25) return
  perf.fps = perf.frames / perf.acc
  const rows: [string, string][] = [
    ['FPS', `${perf.fps.toFixed(0)}  (${((perf.acc / perf.frames) * 1000).toFixed(1)} ms, worst ${perf.worstMs.toFixed(0)})`],
    ['Draw calls', `${info.calls}`],
    ['Triangles', fmt(info.triangles)],
    ['Points', fmt(info.points)],
    ['Lines', fmt(info.lines)],
    ['GPU geo / tex', `${info.geometries} / ${info.textures}`],
    ...extra.map((e): [string, string] => [e.label, e.value]),
  ]
  perf.el.innerHTML = rows
    .map(([k, v]) => `<div class="fossil-perf__row"><span>${k}</span><b>${v}</b></div>`)
    .join('')
  perf.el.classList.toggle('fossil-perf--warn', perf.fps < 40)
  perf.frames = 0
  perf.acc = 0
  perf.worstMs = 0
}
