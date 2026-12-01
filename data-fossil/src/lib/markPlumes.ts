// Surface landmarks as smoke columns: every impact mark sends up a twisting plume, tinted with
// the absorbed fossil's colour at the base and bleaching to cloud-white as it climbs, leaning
// in the wind. Tall enough to rise over the horizon, so marks can be found from far away.
// (The cyclone spiral painted on the ground around each mark lives in the stone shader.)
import * as THREE from 'three'
import { WISP_FRAG_PARS, WISP_VERT_PARS, wispVertMain } from './wispNoise'

export type PlumeMark = {
  /** Ground point under the mark (world). */
  base: THREE.Vector3
  /** Local up at the mark (unit, world). */
  up: THREE.Vector3
  /** Fossil colour of the mark. */
  color: string
  seed: number
}

const PER_MARK = 620
/** Column height and top radius (planet radius ≈ 1; the walker's eye is ~0.016 up). */
const HEIGHT = 0.42
const TOP_RADIUS = 0.055
/** Helical strands twisted round the column axis. */
const STRANDS = 3

const VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aT;
  attribute float aSize;
  uniform float uPixelScale;
  varying vec3 vColor;
  varying float vT;
  varying float vNear;
  ${WISP_VERT_PARS}
  void main() {
    vColor = aColor;
    vT = aT;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(aSize * uPixelScale / max(0.001, -mv.z), 220.0);
    // Standing in or beside a column: thin the puffs at the lens so it never blankets the view.
    vNear = smoothstep(0.08, 0.32, -mv.z);
    ${wispVertMain('aSize')}
  }
`

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vT;
  varying float vNear;
  uniform float uOpacity;
  ${WISP_FRAG_PARS}
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float fade = smoothstep(0.0, 0.06, vT) * (1.0 - smoothstep(0.72, 1.0, vT));
    float edge = (1.0 - smoothstep(0.4, 1.0, r)) * fade * vNear;
    if (edge < 0.01) discard;
    // One shared 3D field across all sprites: folded sheets and fine filaments, not blobs.
    vec2 f = wispField(wispWorld());
    // Tinted at the root, bleaching to cloud white as it rises; filaments catch the light.
    vec3 white = vec3(0.84, 0.86, 0.9);
    vec3 col = mix(vColor, white, smoothstep(0.04, 0.5, vT));
    // Folds stay shadowed, filaments catch the light; the plume thins as it climbs.
    col *= 0.4 + 0.3 * f.x + 0.6 * f.y;
    gl_FragColor = vec4(col, f.x * edge * uOpacity * (1.0 - 0.45 * vT));
  }
`

export type MarkPlumes = {
  points: THREE.Points
  marks: PlumeMark[]
  /** Per particle: mark index, height 0..1, angle, radius jitter, rise speed. */
  mark: Uint16Array
  t: Float32Array
  theta: Float32Array
  jit: Float32Array
  speed: Float32Array
  /** 1 = base skirt (spreads along the ground), 0 = column. */
  skirt: Uint8Array
  pos: Float32Array
  posAttr: THREE.BufferAttribute
  tAttr: THREE.BufferAttribute
  sizeAttr: THREE.BufferAttribute
  material: THREE.ShaderMaterial
  frames: Array<{ e1: THREE.Vector3; e2: THREE.Vector3; wind: THREE.Vector3 }>
  time: number
  key: string
  /** Per mark: 0 = smoke gathered low over the mark, 1 = column risen (after it is opened). */
  rise: Float32Array
  riseTarget: Float32Array
}

export function createMarkPlumes(marks: PlumeMark[], key: string): MarkPlumes {
  const n = Math.max(1, marks.length) * PER_MARK
  const pos = new Float32Array(n * 3)
  const color = new Float32Array(n * 3)
  const tArr = new Float32Array(n)
  const size = new Float32Array(n)
  const seed = new Float32Array(n)
  const mark = new Uint16Array(n)
  const theta = new Float32Array(n)
  const jit = new Float32Array(n)
  const speed = new Float32Array(n)
  const skirt = new Uint8Array(n)
  const c = new THREE.Color()
  marks.forEach((m, mi) => {
    c.set(m.color)
    for (let k = 0; k < PER_MARK; k++) {
      const i = mi * PER_MARK + k
      mark[i] = mi
      tArr[i] = Math.random()
      theta[i] = Math.random() * Math.PI * 2
      jit[i] = Math.random()
      speed[i] = 0.014 + Math.random() * 0.012
      skirt[i] = Math.random() < 0.16 ? 1 : 0
      seed[i] = Math.random()
      color[i * 3] = c.r
      color[i * 3 + 1] = c.g
      color[i * 3 + 2] = c.b
    }
  })
  const geo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)
  const tAttr = new THREE.BufferAttribute(tArr, 1).setUsage(THREE.DynamicDrawUsage)
  const sizeAttr = new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('position', posAttr)
  geo.setAttribute('aT', tAttr)
  geo.setAttribute('aSize', sizeAttr)
  geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3))
  void seed
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uPixelScale: { value: 600 },
      uOpacity: { value: 0.5 },
      uWispTime: { value: 0 },
      uWispScale: { value: 24 },
    },
    transparent: true,
    depthWrite: false,
  })
  const points = new THREE.Points(geo, material)
  points.frustumCulled = false
  points.name = 'markPlumes'
  points.visible = marks.length > 0

  // Each mark: a tangent frame and its own wind direction (columns lean different ways).
  const frames = marks.map((m) => {
    const ref = Math.abs(m.up.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)
    const e1 = new THREE.Vector3().crossVectors(ref, m.up).normalize()
    const e2 = new THREE.Vector3().crossVectors(m.up, e1)
    const a = m.seed * 6.283
    const wind = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a))
    return { e1, e2, wind }
  })

  return {
    points,
    marks,
    mark,
    t: tArr,
    theta,
    jit,
    speed,
    skirt,
    pos,
    posAttr,
    tAttr,
    sizeAttr,
    material,
    frames,
    time: 0,
    key,
    rise: new Float32Array(marks.length),
    riseTarget: new Float32Array(marks.length),
  }
}

export function stepMarkPlumes(p: MarkPlumes, dt: number, camera: THREE.PerspectiveCamera, viewHeight: number) {
  const step = Math.min(Math.max(dt, 0), 0.05)
  p.time += step
  // Columns climb slowly (~3–4 s) once their mark has been opened.
  const rk = 1 - Math.exp(-step * 0.9)
  for (let m = 0; m < p.rise.length; m++) p.rise[m] = p.rise[m]! + (p.riseTarget[m]! - p.rise[m]!) * rk
  const { pos, t, theta, jit, speed, skirt, mark } = p
  const size = p.sizeAttr.array as Float32Array
  for (let i = 0; i < t.length; i++) {
    const m = p.marks[mark[i]!]
    if (!m) continue
    const f = p.frames[mark[i]!]!
    // Gathered (rise 0): the column is pressed into a low, wide swirl hugging the mark.
    const rise = p.rise[mark[i]!]!
    const colH = HEIGHT * (0.1 + 0.9 * Math.pow(rise, 1.3))
    const spread = 1 + (1 - rise) * 1.6
    const tt = (t[i]! + step * speed[i]! * (skirt[i] ? 0.5 : 1)) % 1
    t[i] = tt
    let h: number
    let r: number
    if (skirt[i]) {
      // Base skirt: a low, wide swirl of cloud where the column touches down.
      h = 0.004 + tt * 0.025
      r = 0.03 + tt * (0.12 + jit[i]! * 0.06)
    } else {
      // Funnel: narrow at the ground, widening and loosening as it climbs.
      h = tt * colH
      r = (0.008 + TOP_RADIUS * Math.pow(tt, 1.1) * (0.75 + ((jit[i]! * 7.31) % 1) * 0.5)) * spread
    }
    let th: number
    if (skirt[i]) {
      theta[i] = theta[i]! + step * 0.2
      th = theta[i]!
    } else {
      // Twisted rope: each puff rides one of a few helical strands that wind up the column
      // and spin, faster near the ground.
      const strand = Math.floor(jit[i]! * STRANDS)
      th = (strand / STRANDS) * Math.PI * 2 + (theta[i]! - Math.PI) * 0.18 + tt * 9 - p.time * (0.3 + 0.3 * (1 - tt))
    }
    // Lean with the wind, plus a slow sinuous sway of the whole column.
    const lean = tt * tt * colH * 0.32
    const sway = Math.sin(tt * 4.2 + p.time * 0.15 + m.seed * 9) * 0.022 * tt
    const ox = f.e1.x * Math.cos(th) * r + f.e2.x * Math.sin(th) * r + f.wind.x * lean + f.e2.x * sway
    const oy = f.e1.y * Math.cos(th) * r + f.e2.y * Math.sin(th) * r + f.wind.y * lean + f.e2.y * sway
    const oz = f.e1.z * Math.cos(th) * r + f.e2.z * Math.sin(th) * r + f.wind.z * lean + f.e2.z * sway
    pos[i * 3] = m.base.x + m.up.x * h + ox
    pos[i * 3 + 1] = m.base.y + m.up.y * h + oy
    pos[i * 3 + 2] = m.base.z + m.up.z * h + oz
    size[i] = (skirt[i] ? 0.05 : 0.02 + 0.06 * tt * (0.4 + 0.6 * rise)) * (0.7 + ((jit[i]! * 3.7) % 1) * 0.6)
  }
  p.posAttr.needsUpdate = true
  p.tAttr.needsUpdate = true
  p.sizeAttr.needsUpdate = true
  p.material.uniforms.uWispTime!.value = p.time * 0.5
  p.material.uniforms.uPixelScale!.value =
    viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
}

const _segA = new THREE.Vector3()
const _segB = new THREE.Vector3()
const _onRay = new THREE.Vector3()
const _onSeg = new THREE.Vector3()

/**
 * Which column a click ray passes through (closest along the ray), or -1. The column is treated
 * as a slightly fat segment from the mark up to its top, following the lean.
 */
export function pickMarkPlume(p: MarkPlumes, ray: THREE.Ray, maxRayDist = Infinity): number {
  let best = -1
  let bestT = maxRayDist
  p.marks.forEach((m, i) => {
    const f = p.frames[i]!
    _segA.copy(m.base)
    const colH = HEIGHT * (0.1 + 0.9 * Math.pow(p.rise[i] ?? 0, 1.3))
    _segB.copy(m.base).addScaledVector(m.up, colH).addScaledVector(f.wind, colH * 0.32)
    ray.distanceSqToSegment(_segA, _segB, _onRay, _onSeg)
    const r = 0.05 + TOP_RADIUS * (_onSeg.distanceTo(_segA) / colH)
    if (_onRay.distanceTo(_onSeg) > r) return
    const t = _onRay.distanceTo(ray.origin)
    if (t < bestT) {
      bestT = t
      best = i
    }
  })
  return best
}

/** Start the column of the mark nearest to `dir` (rock-local direction) rising. */
export function riseMarkPlumeNear(p: MarkPlumes, dir: THREE.Vector3, instant = false) {
  let best = -1
  let bestDot = -Infinity
  const d = dir.clone().normalize()
  p.marks.forEach((m, i) => {
    const dot = m.up.dot(d)
    if (dot > bestDot) {
      bestDot = dot
      best = i
    }
  })
  if (best < 0 || bestDot < 0.97) return
  p.riseTarget[best] = 1
  if (instant) p.rise[best] = 1
}

export function disposeMarkPlumes(p: MarkPlumes | null | undefined) {
  if (!p) return
  p.points.removeFromParent()
  p.points.geometry.dispose()
  p.material.dispose()
}
