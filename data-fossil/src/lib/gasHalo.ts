// Circling gas around a gas giant: a thin, warped disk of haze that orbits the planet.
//
// Gas lifted out of the upper atmosphere stays bound and is sheared by differential rotation
// (inner gas laps the outer, Keplerian ω ∝ a^-1.5), so a few feeding streams wind up into
// spiral filaments that slowly sink back toward the cloud tops, like an accretion swirl.
// Particles are evaluated in world space each frame from orbital elements; the planet itself
// hides the far half (depth-tested, additive), and its shadow darkens the night side.
import * as THREE from 'three'

export type GasHalo = {
  points: THREE.Points
  count: number
  /** Orbital radius in planet radii. */
  a: Float32Array
  theta: Float32Array
  /** Height above the disk plane (planet radii). */
  h: Float32Array
  seed: Float32Array
  pos: Float32Array
  /** 0 = inner (cloud-top haze), 1 = outer edge. */
  span: Float32Array
  posAttr: THREE.BufferAttribute
  spanAttr: THREE.BufferAttribute
  material: THREE.ShaderMaterial
  time: number
}

/** Halo reach, in planet radii. */
const A_IN = 1.02
const A_OUT = 2.35
/** Feeding streams: each becomes one spiral arm once the shear winds it up. */
const STREAMS = 5
/** Particle shares by seed: [0, HAZE) cloud-top haze, [HAZE, STREAM_FROM) belt, rest streams. */
const HAZE_SHARE = 0.22
const STREAM_FROM = 0.68
/** Centre and width of the circling belt (planet radii). */
const BELT_A = 1.62
const BELT_W = 0.2

const VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSpan;
  uniform float uPixelScale;
  uniform float uSize;
  uniform vec3 uCenter;
  uniform vec3 uLight;
  uniform float uRadius;
  varying float vSeed;
  varying float vSpan;
  varying float vLit;
  void main() {
    vSeed = aSeed;
    vSpan = aSpan;
    vec3 rel = position - uCenter;
    float day = dot(normalize(rel), uLight);
    // Planet shadow: the cylinder behind the planet, away from the star.
    float along = dot(rel, uLight);
    float off = length(rel - uLight * along);
    float shadow = along < 0.0 ? smoothstep(uRadius * 0.9, uRadius * 1.08, off) : 1.0;
    vLit = (0.3 + 0.7 * smoothstep(-0.45, 0.7, day)) * mix(0.18, 1.0, shadow);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = uSize * (0.45 + aSeed * 0.9) * (0.7 + aSpan * 0.9);
    gl_PointSize = min(size * uPixelScale / max(0.001, -mv.z), 64.0);
  }
`

const FRAG = /* glsl */ `
  varying float vSeed;
  varying float vSpan;
  varying float vLit;
  uniform float uOpacity;
  uniform vec3 uInner;
  uniform vec3 uOuter;
  uniform vec3 uAccent;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;
    float soft = exp(-r2 * 4.0);
    vec3 col = mix(uInner, uOuter, smoothstep(0.0, 0.85, vSpan));
    // Rare warm / lilac accents scattered through the filaments.
    float acc = step(0.93, fract(vSeed * 37.31));
    col = mix(col, uAccent, acc * 0.7);
    // Fade in at the outer edge and out where the gas sinks into the cloud tops.
    float fade = smoothstep(0.0, 0.08, vSpan) * (1.0 - smoothstep(0.9, 1.0, vSpan));
    fade = max(fade, (1.0 - smoothstep(0.0, 0.08, vSpan)) * 0.55);
    gl_FragColor = vec4(col * soft * fade * vLit * uOpacity * (0.6 + vSeed * 0.6), 1.0);
  }
`

function gaussian() {
  let u = 0
  let v = 0
  while (u === 0) u = Math.random()
  while (v === 0) v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** Fresh orbit for particle i: outer feeding streams, or the close cloud-top haze. */
function respawn(halo: GasHalo, i: number, scatter: boolean) {
  const sd = halo.seed[i]!
  if (sd < HAZE_SHARE) {
    // Envelope haze hugging the cloud tops.
    halo.a[i] = A_IN + Math.random() * 0.16
    halo.theta[i] = Math.random() * Math.PI * 2
  } else if (sd < STREAM_FROM) {
    // The circling belt: a soft torus that just keeps orbiting.
    halo.a[i] = BELT_A + gaussian() * BELT_W
    halo.theta[i] = Math.random() * Math.PI * 2
  } else {
    const stream = Math.floor(fract(sd * 7.13) * STREAMS)
    halo.a[i] = scatter ? A_IN + 0.05 + Math.random() * (A_OUT - A_IN - 0.05) : A_OUT - Math.random() * 0.25
    // Streams are fed from points that slowly precess, so the arms keep re-forming.
    halo.theta[i] = (stream / STREAMS) * Math.PI * 2 + halo.time * 0.05 + gaussian() * 0.16
  }
  halo.h[i] = gaussian() * 0.035 * halo.a[i]!
}

function fract(x: number) {
  return x - Math.floor(x)
}

export function createGasHalo(count = 16000): GasHalo {
  const a = new Float32Array(count)
  const theta = new Float32Array(count)
  const h = new Float32Array(count)
  const seed = new Float32Array(count)
  const pos = new Float32Array(count * 3)
  const span = new Float32Array(count)
  for (let i = 0; i < count; i++) seed[i] = Math.random()
  const geo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)
  const spanAttr = new THREE.BufferAttribute(span, 1).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('position', posAttr)
  geo.setAttribute('aSpan', spanAttr)
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uPixelScale: { value: 600 },
      uSize: { value: 0.1 },
      uOpacity: { value: 0.1 },
      uCenter: { value: new THREE.Vector3() },
      uLight: { value: new THREE.Vector3(1, 0, 0) },
      uRadius: { value: 1 },
      uInner: { value: new THREE.Color('#f4e6cf') },
      uOuter: { value: new THREE.Color('#d98a5a') },
      uAccent: { value: new THREE.Color('#b9a3d8') },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const points = new THREE.Points(geo, material)
  points.frustumCulled = false
  points.name = 'gasHalo'
  const halo: GasHalo = { points, count, a, theta, h, seed, pos, span, posAttr, spanAttr, material, time: 0 }
  for (let i = 0; i < count; i++) respawn(halo, i, true)
  return halo
}

export type GasHaloFrame = {
  /** Planet centre (world). */
  center: THREE.Vector3
  /** Visible planet radius (world). */
  radius: number
  /** Spin axis (world, unit) — the halo orbits in the plane normal to it. */
  axis: THREE.Vector3
  /** Unit vector toward the star / key light (world). */
  toLight: THREE.Vector3
  /** 0–1: how much gas circles the planet. */
  strength: number
  /** Planet palette: light (zones), mid (belts), accent. */
  colors?: { inner: string; outer: string }
  fov: number
  viewportHeight: number
  /** Readability exaggeration for small bodies (system view). */
  sizeMul?: number
}

const _e1 = new THREE.Vector3()
const _e2 = new THREE.Vector3()
const _ref = new THREE.Vector3()

export function stepGasHalo(halo: GasHalo, dt: number, f: GasHaloFrame) {
  const step = Math.min(Math.max(dt, 0), 0.05)
  halo.time += step
  const strength = Math.max(0, Math.min(1, f.strength))
  const R = Math.max(0.05, f.radius)
  _ref.set(1, 0, 0)
  if (Math.abs(f.axis.x) > 0.9) _ref.set(0, 0, 1)
  _e1.crossVectors(f.axis, _ref).normalize()
  _e2.crossVectors(f.axis, _e1).normalize()
  const cap = Math.floor(halo.count * strength)
  const { a, theta, h, seed, pos, span } = halo
  const t = halo.time
  for (let i = 0; i < halo.count; i++) {
    const i3 = i * 3
    if (i >= cap) {
      // Parked inside the planet: hidden by depth, costs nothing visible.
      pos[i3] = f.center.x
      pos[i3 + 1] = f.center.y
      pos[i3 + 2] = f.center.z
      span[i] = 0
      continue
    }
    const ai = a[i]!
    // Keplerian shear: inner gas laps the outer.
    theta[i]! += step * 0.55 * Math.pow(ai, -1.5)
    if (seed[i]! >= STREAM_FROM) {
      // Streams slowly sink toward the cloud tops, then are re-fed at the rim.
      a[i] = ai - step * 0.045 * (ai - 0.95)
      if (a[i]! < A_IN + 0.04) respawn(halo, i, false)
    }
    const th = theta[i]!
    // Belt gas breathes in and out a little so the torus reads as turbulent, not a rigid ring.
    const aa = a[i]! + (seed[i]! >= HAZE_SHARE && seed[i]! < STREAM_FROM ? Math.sin(th * 3 + seed[i]! * 40 + t * 0.4) * 0.05 : 0)
    // Gentle warp of the disk plane so it reads as gas, not a hard ring.
    const warp = Math.sin(th * 2 + seed[i]! * 6.28 + t * 0.2) * 0.03 * aa
    const y = (h[i]! + warp) * R
    const rr = aa * R
    const c = Math.cos(th) * rr
    const s = Math.sin(th) * rr
    pos[i3] = f.center.x + _e1.x * c + _e2.x * s + f.axis.x * y
    pos[i3 + 1] = f.center.y + _e1.y * c + _e2.y * s + f.axis.y * y
    pos[i3 + 2] = f.center.z + _e1.z * c + _e2.z * s + f.axis.z * y
    span[i] = (aa - A_IN) / (A_OUT - A_IN)
  }
  halo.posAttr.needsUpdate = true
  halo.spanAttr.needsUpdate = true
  const u = halo.material.uniforms
  u.uPixelScale!.value = f.viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(f.fov) / 2))
  u.uSize!.value = R * 0.085 * (f.sizeMul ?? 1)
  u.uOpacity!.value = (0.16 + strength * 0.22) * Math.min(1.6, f.sizeMul ?? 1)
  ;(u.uCenter!.value as THREE.Vector3).copy(f.center)
  ;(u.uLight!.value as THREE.Vector3).copy(f.toLight).normalize()
  u.uRadius!.value = R
  if (f.colors) {
    ;(u.uInner!.value as THREE.Color).set(f.colors.inner)
    ;(u.uOuter!.value as THREE.Color).set(f.colors.outer)
  }
  halo.points.visible = strength > 0.001
}

export function disposeGasHalo(halo: GasHalo | null | undefined) {
  if (!halo) return
  halo.points.removeFromParent()
  halo.points.geometry.dispose()
  halo.material.dispose()
}
