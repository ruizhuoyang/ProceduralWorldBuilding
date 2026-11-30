// Surface landmarks as smoke columns: every impact mark sends up a twisting plume, tinted with
// the absorbed fossil's colour at the base and bleaching to cloud-white as it climbs, leaning
// in the wind. Tall enough to rise over the horizon, so marks can be found from far away.
// (The cyclone spiral painted on the ground around each mark lives in the stone shader.)
import * as THREE from 'three'

export type PlumeMark = {
  /** Ground point under the mark (world). */
  base: THREE.Vector3
  /** Local up at the mark (unit, world). */
  up: THREE.Vector3
  /** Fossil colour of the mark. */
  color: string
  seed: number
}

const PER_MARK = 900
/** Column height and top radius (planet radius ≈ 1; the walker's eye is ~0.016 up). */
const HEIGHT = 0.42
const TOP_RADIUS = 0.055
/** Helical strands twisted round the column axis. */
const STRANDS = 3

const VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aT;
  attribute float aSize;
  attribute float aSeed;
  uniform float uPixelScale;
  varying vec3 vColor;
  varying float vT;
  varying float vSeed;
  varying float vNear;
  void main() {
    vColor = aColor;
    vT = aT;
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(aSize * uPixelScale / max(0.001, -mv.z), 180.0);
    // Standing in or beside a column: thin the puffs at the lens so it never blankets the view.
    vNear = smoothstep(0.04, 0.16, -mv.z);
  }
`

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vT;
  varying float vSeed;
  varying float vNear;
  uniform float uOpacity;
  float h21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float n2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
  }
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    // Billowy edge so overlapping puffs read as smoke, not discs.
    float n = n2(p * 2.6 + vSeed * 17.0) * 0.6 + n2(p * 5.3 + vSeed * 31.0) * 0.4;
    float body = 1.0 - smoothstep(0.25, 1.0, r + (n - 0.5) * 0.6);
    if (body < 0.01) discard;
    // Tinted at the root, bleaching to cloud white as it rises; lit tops, shaded bellies.
    vec3 white = vec3(0.93, 0.94, 0.96);
    vec3 col = mix(vColor, white, smoothstep(0.04, 0.5, vT));
    col *= 0.72 + 0.28 * (0.5 - p.y * 0.5) + (n - 0.5) * 0.15;
    float fade = smoothstep(0.0, 0.06, vT) * (1.0 - smoothstep(0.72, 1.0, vT));
    gl_FragColor = vec4(col, body * fade * vNear * uOpacity);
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
      speed[i] = 0.035 + Math.random() * 0.03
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
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uPixelScale: { value: 600 }, uOpacity: { value: 0.55 } },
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
  }
}

export function stepMarkPlumes(p: MarkPlumes, dt: number, camera: THREE.PerspectiveCamera, viewHeight: number) {
  const step = Math.min(Math.max(dt, 0), 0.05)
  p.time += step
  const { pos, t, theta, jit, speed, skirt, mark } = p
  const size = p.sizeAttr.array as Float32Array
  for (let i = 0; i < t.length; i++) {
    const m = p.marks[mark[i]!]
    if (!m) continue
    const f = p.frames[mark[i]!]!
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
      h = tt * HEIGHT
      r = 0.008 + TOP_RADIUS * Math.pow(tt, 1.1) * (0.75 + ((jit[i]! * 7.31) % 1) * 0.5)
    }
    let th: number
    if (skirt[i]) {
      theta[i] = theta[i]! + step * 0.5
      th = theta[i]!
    } else {
      // Twisted rope: each puff rides one of a few helical strands that wind up the column
      // and spin, faster near the ground.
      const strand = Math.floor(jit[i]! * STRANDS)
      th = (strand / STRANDS) * Math.PI * 2 + (theta[i]! - Math.PI) * 0.18 + tt * 9 - p.time * (0.9 + 0.8 * (1 - tt))
    }
    // Lean with the wind, plus a slow sinuous sway of the whole column.
    const lean = tt * tt * HEIGHT * 0.32
    const sway = Math.sin(tt * 4.2 + p.time * 0.35 + m.seed * 9) * 0.022 * tt
    const ox = f.e1.x * Math.cos(th) * r + f.e2.x * Math.sin(th) * r + f.wind.x * lean + f.e2.x * sway
    const oy = f.e1.y * Math.cos(th) * r + f.e2.y * Math.sin(th) * r + f.wind.y * lean + f.e2.y * sway
    const oz = f.e1.z * Math.cos(th) * r + f.e2.z * Math.sin(th) * r + f.wind.z * lean + f.e2.z * sway
    pos[i * 3] = m.base.x + m.up.x * h + ox
    pos[i * 3 + 1] = m.base.y + m.up.y * h + oy
    pos[i * 3 + 2] = m.base.z + m.up.z * h + oz
    size[i] = (skirt[i] ? 0.028 : 0.01 + 0.034 * tt) * (0.7 + ((jit[i]! * 3.7) % 1) * 0.6)
  }
  p.posAttr.needsUpdate = true
  p.tAttr.needsUpdate = true
  p.sizeAttr.needsUpdate = true
  p.material.uniforms.uPixelScale!.value =
    viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
}

export function disposeMarkPlumes(p: MarkPlumes | null | undefined) {
  if (!p) return
  p.points.removeFromParent()
  p.points.geometry.dispose()
  p.material.dispose()
}
