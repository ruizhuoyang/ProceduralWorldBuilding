// Surface atmosphere particles (Class 06 A3). View and Edit, and planets in the stellar system.
//
// Not an even dusting of dots: particles are born on folded "veils" of a 3D noise field over the
// crust, then carried along the surface by 3D curl noise (divergence-free, so they stretch into
// filaments instead of clumping), with the chosen field — vortex, curl or wind — as the drift.
// The shell slowly breathes in height. Size sets the character: small = crisp points whose motion
// you can follow; large = soft, faint puffs that pile up into drifting mist. Additive glow, a few
// brighter sparks, brightest toward the limb.

import * as THREE from 'three'
import type { AtmosphereParams } from './types'

const vertexShader = /* glsl */ `
attribute float aLife;
attribute float aMaxLife;
attribute float aBright;
uniform float uSize;
uniform float uGlow;
uniform float uLimb;
varying float vFade;
varying float vBright;

void main() {
  float t = clamp(aLife / max(aMaxLife, 0.001), 0.0, 1.0);
  vFade = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.78, 1.0, t));
  if (aLife <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec3 worldN = normalize(mat3(modelMatrix) * position);
  vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
  float fres = pow(1.0 - abs(dot(worldN, viewDir)), 1.65);
  vFade *= mix(uLimb, 1.0, fres) * uGlow;
  vBright = aBright;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uSize * (72.0 / max(1.4, -mv.z)) * (0.45 + fres * 0.25) * (0.7 + aBright * 0.5);
  gl_Position = projectionMatrix * mv;
}
`

const fragmentShader = /* glsl */ `
uniform vec3 uColor;
/** 0 = crisp points (fine particles), 1 = soft mist puffs. */
uniform float uSoft;
varying float vFade;
varying float vBright;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot(p, p);
  if (d > 1.0) discard;
  float crisp = exp(-d * 11.0) * 1.6;
  float mist = exp(-d * 2.4) * 0.3;
  float a = mix(crisp, mist, uSoft) * vFade * vBright;
  gl_FragColor = vec4(uColor, a);
}
`

function hash01(n: number): number {
  let x = (n | 0) * 374761393
  x = (x ^ (x >>> 13)) * 1274126177
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

const ATMO_COUNT_MAX = 18000

export function atmosphereCount(amount: number): number {
  if (amount <= 0.001) return 0
  const t = Math.min(2, Math.max(0, amount))
  return Math.max(48, Math.min(ATMO_COUNT_MAX * 2, Math.round(t * ATMO_COUNT_MAX)))
}

export function atmospherePointSize(size: number, sizeMul = 1): number {
  return (0.12 + Math.min(0.5, Math.max(0, size)) * 3.2) * Math.max(0.01, sizeMul)
}

/** Size slider → how misty (vs. crisp) the sprites are. */
function softnessFor(size: number): number {
  const t = Math.min(1, Math.max(0, (size - 0.12) / 0.3))
  return t * t * (3 - 2 * t)
}

export type AtmosphereSystem = {
  points: THREE.Points
  positions: Float32Array
  /** Unused by the flow (kept for callers); motion is advected directly from the field. */
  velocities: Float32Array
  radii: Float32Array
  /** Per-particle height above the crust (veil undulation), before the slow breathing. */
  lift: Float32Array
  phase: Float32Array
  life: Float32Array
  maxLife: Float32Array
  bright: Float32Array
  count: number
  height: number
  speed: number
  seed: number
  mode: AtmosphereParams['fieldMode']
  paramSize: number
  sizeMul: number
  time: number
  spawnCounter: number
}

/** Smooth 3D field in [0, 1] built from a few rotated sine products (cheap, seamless on a sphere). */
function field3(x: number, y: number, z: number, f: number, s: number): number {
  const a = Math.sin(x * f * 1.07 + s) * Math.cos(y * f * 0.93 - s * 0.7)
  const b = Math.sin(y * f * 1.21 + s * 1.3) * Math.cos(z * f * 1.13 + s * 0.4)
  const c = Math.sin(z * f * 0.89 - s * 0.9) * Math.cos(x * f * 1.17 + s * 1.9)
  return 0.5 + (a + b + c) / 6
}

/** Divergence-free 3D curl noise (two octaves); magnitude ~1. */
function curl(x: number, y: number, z: number, t: number, freq: number, out: THREE.Vector3) {
  out.set(0, 0, 0)
  let f = freq
  let amp = 1
  let phase = 0
  for (let o = 0; o < 2; o++) {
    const ay = f * y + t * 0.31 + phase
    const az = f * z * 1.13 - t * 0.23 + phase
    const bz = f * z * 0.97 + t * 0.27 - phase
    const bx = f * x * 1.21 + t * 0.19 + phase
    const cx = f * x * 1.07 - t * 0.29 - phase
    const cy = f * y * 0.89 + t * 0.21 + phase
    const dAdy = Math.cos(ay) * Math.cos(az)
    const dAdz = -1.13 * Math.sin(ay) * Math.sin(az)
    const dBdz = 0.97 * Math.cos(bz) * Math.cos(bx)
    const dBdx = -1.21 * Math.sin(bz) * Math.sin(bx)
    const dCdx = 1.07 * Math.cos(cx) * Math.cos(cy)
    const dCdy = -0.89 * Math.sin(cx) * Math.sin(cy)
    out.x += (dCdy - dBdz) * amp
    out.y += (dAdz - dCdx) * amp
    out.z += (dBdx - dAdy) * amp
    f *= 2.3
    amp *= 0.5
    phase += 1.7
  }
  return out
}

function surfacePoint(
  sys: AtmosphereSystem,
  geometry: THREE.BufferGeometry,
  salt: number,
  out: { x: number; y: number; z: number; nx: number; ny: number; nz: number },
): boolean {
  const pos = geometry.getAttribute('position')
  const nrm = geometry.getAttribute('normal')
  const index = geometry.getIndex()
  if (!pos || pos.count < 1) return false
  const triCount = index ? Math.floor(index.count / 3) : Math.floor(pos.count / 3)
  const ti = Math.floor(hash01(sys.seed + salt * 19 + 7) * Math.max(1, triCount)) % Math.max(1, triCount)
  let i0: number
  let i1: number
  let i2: number
  if (index && triCount > 0) {
    i0 = index.getX(ti * 3)
    i1 = index.getX(ti * 3 + 1)
    i2 = index.getX(ti * 3 + 2)
  } else {
    const vi = ti % pos.count
    i0 = vi
    i1 = (vi + 1) % pos.count
    i2 = (vi + 2) % pos.count
  }
  let u = hash01(sys.seed + salt * 29)
  let v = hash01(sys.seed + salt * 31)
  if (u + v > 1) {
    u = 1 - u
    v = 1 - v
  }
  const w = 1 - u - v
  out.x = pos.getX(i0) * u + pos.getX(i1) * v + pos.getX(i2) * w
  out.y = pos.getY(i0) * u + pos.getY(i1) * v + pos.getY(i2) * w
  out.z = pos.getZ(i0) * u + pos.getZ(i1) * v + pos.getZ(i2) * w
  if (nrm) {
    out.nx = nrm.getX(i0) * u + nrm.getX(i1) * v + nrm.getX(i2) * w
    out.ny = nrm.getY(i0) * u + nrm.getY(i1) * v + nrm.getY(i2) * w
    out.nz = nrm.getZ(i0) * u + nrm.getZ(i1) * v + nrm.getZ(i2) * w
  } else {
    out.nx = out.x
    out.ny = out.y
    out.nz = out.z
  }
  const l = Math.hypot(out.nx, out.ny, out.nz) || 1
  out.nx /= l
  out.ny /= l
  out.nz /= l
  return true
}

const _sp = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 1 }

/**
 * Respawn particle i on the crust, preferring the folded veils of a slowly drifting 3D field —
 * so the haze gathers into sheets and streaks, with sparse single grains between them.
 */
function spawnOnSurface(sys: AtmosphereSystem, i: number, geometry: THREE.BufferGeometry) {
  let best = -1
  let bx = 0
  let by = 0
  let bz = 0
  let br = 1
  let bv = 0
  for (let k = 0; k < 4; k++) {
    sys.spawnCounter += 1
    if (!surfacePoint(sys, geometry, i * 7 + sys.spawnCounter * 131, _sp)) return
    const r = Math.hypot(_sp.x, _sp.y, _sp.z) || 1
    const nx = _sp.x / r
    const ny = _sp.y / r
    const nz = _sp.z / r
    // Veil: thin ridges where the field crosses its mid-level.
    const f = field3(nx, ny, nz, 3.2, sys.seed * 0.001 + sys.time * 0.05)
    const veil = 1 - Math.min(1, Math.abs(f - 0.5) * 6)
    const score = veil + hash01(sys.seed + i * 13 + sys.spawnCounter) * 0.35
    if (score > best) {
      best = score
      bv = veil
      bx = nx
      by = ny
      bz = nz
      br = r
    }
  }
  const ix = i * 3
  sys.radii[i] = br
  // Undulating shell: height follows a second field, so the veils ripple in and out.
  const wave = field3(bx, by, bz, 2.1, sys.seed * 0.002 + 4.1)
  // Veil grains lift well clear of the crust into floating membranes; the rest stay low.
  sys.lift[i] =
    sys.height * (0.4 + wave * 1.2) +
    bv * bv * (0.05 + sys.height * 1.6) * (0.6 + wave * 0.8) +
    (hash01(sys.seed + i * 37) - 0.5) * sys.height * 0.25
  sys.phase[i] = hash01(sys.seed + i * 41) * Math.PI * 2
  const h = br + sys.lift[i]!
  sys.positions[ix] = bx * h
  sys.positions[ix + 1] = by * h
  sys.positions[ix + 2] = bz * h
  // Veils glow brighter than the loose grains between them; a few sparks stand out.
  sys.bright[i] =
    hash01(sys.seed + i * 53 + sys.spawnCounter) < 0.05 ? 2.2 : (0.5 + hash01(sys.seed + i * 59) * 0.4) * (0.7 + bv * 0.9)
  const life = 9 + hash01(sys.seed + i * 17 + sys.spawnCounter) * 12
  sys.maxLife[i] = life
  sys.life[i] = life
}

export function createAtmosphere(
  geometry: THREE.BufferGeometry,
  seed: number,
  params: AtmosphereParams,
  options?: { maxCount?: number; sizeMul?: number; limb?: number },
): AtmosphereSystem | null {
  let count = atmosphereCount(params.amount)
  if (options?.maxCount != null) count = Math.min(count, options.maxCount)
  if (count === 0) return null
  const sizeMul = Math.max(0.01, options?.sizeMul ?? 1)

  const positions = new Float32Array(count * 3)
  const life = new Float32Array(count)
  const maxLife = new Float32Array(count)
  const bright = new Float32Array(count)

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute('aLife', new THREE.BufferAttribute(life, 1).setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute('aMaxLife', new THREE.BufferAttribute(maxLife, 1).setUsage(THREE.DynamicDrawUsage))
  geo.setAttribute('aBright', new THREE.BufferAttribute(bright, 1).setUsage(THREE.DynamicDrawUsage))

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uSize: { value: atmospherePointSize(params.size, sizeMul) },
      uGlow: { value: params.glow },
      uLimb: { value: options?.limb ?? 0.7 },
      uColor: { value: new THREE.Color(params.color) },
      uSoft: { value: softnessFor(params.size) },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: THREE.AdditiveBlending,
  })
  const points = new THREE.Points(geo, mat)
  points.name = 'atmosphere'
  points.frustumCulled = false

  const sys: AtmosphereSystem = {
    points,
    positions,
    velocities: new Float32Array(count * 3),
    radii: new Float32Array(count),
    lift: new Float32Array(count),
    phase: new Float32Array(count),
    life,
    maxLife,
    bright,
    count,
    height: params.height,
    speed: params.speed,
    seed,
    mode: params.fieldMode,
    paramSize: params.size,
    sizeMul,
    time: 0,
    spawnCounter: 0,
  }
  for (let i = 0; i < count; i++) {
    spawnOnSurface(sys, i, geometry)
    // Stagger ages so the first frame is not one synchronous birth.
    sys.life[i] = sys.maxLife[i]! * (0.15 + hash01(seed + i * 3) * 0.85)
  }
  return sys
}

export function applyAtmosphereLook(sys: AtmosphereSystem, params: AtmosphereParams) {
  sys.speed = params.speed
  sys.mode = params.fieldMode
  sys.paramSize = params.size
  const mat = sys.points.material as THREE.ShaderMaterial
  mat.uniforms.uSize.value = atmospherePointSize(params.size, sys.sizeMul)
  mat.uniforms.uSoft.value = softnessFor(params.size)
  mat.uniforms.uGlow.value = params.glow
  mat.uniforms.uColor.value = new THREE.Color(params.color)
}

export function setAtmosphereSizeMul(sys: AtmosphereSystem, sizeMul: number) {
  sys.sizeMul = Math.max(0.01, sizeMul)
  const mat = sys.points.material as THREE.ShaderMaterial
  mat.uniforms.uSize.value = atmospherePointSize(sys.paramSize, sys.sizeMul)
}

const _c = new THREE.Vector3()

export function stepAtmosphere(sys: AtmosphereSystem, dt: number, geometry: THREE.BufferGeometry) {
  const step = Math.min(0.05, Math.max(0, dt))
  if (step <= 0 || sys.count === 0) return
  sys.time += step
  const t = sys.time
  // Field speed (radians of arc per second at speed = 1).
  const k = 0.05 + sys.speed * 0.32

  for (let i = 0; i < sys.count; i++) {
    sys.life[i]! -= step
    if (sys.life[i]! <= 0) spawnOnSurface(sys, i, geometry)

    const ix = i * 3
    let x = sys.positions[ix]!
    let y = sys.positions[ix + 1]!
    let z = sys.positions[ix + 2]!
    const len = Math.hypot(x, y, z) || 1
    const nx = x / len
    const ny = y / len
    const nz = z / len

    // Curl noise carries the haze into filaments …
    curl(nx * 1.7, ny * 1.7, nz * 1.7, t * 0.35, 1.6, _c)
    let vx = _c.x * 0.6
    let vy = _c.y * 0.6
    let vz = _c.z * 0.6
    // … riding the chosen drift.
    if (sys.mode === 'vortex') {
      // Spin about the vertical axis, faster near the equator band.
      vx += -nz * 0.9
      vz += nx * 0.9
    } else if (sys.mode === 'wind') {
      vx += 0.85
      vz += 0.15
    } else {
      vx *= 1.6
      vy *= 1.6
      vz *= 1.6
    }
    // Keep only the part along the surface.
    const vn = vx * nx + vy * ny + vz * nz
    vx -= vn * nx
    vy -= vn * ny
    vz -= vn * nz

    x = nx + vx * k * step
    y = ny + vy * k * step
    z = nz + vz * k * step
    const l2 = Math.hypot(x, y, z) || 1
    // Breathing shell: each grain bobs slowly around its veil height.
    const h = sys.radii[i]! + sys.lift[i]! + Math.sin(t * 0.45 + sys.phase[i]!) * sys.height * 0.25
    sys.positions[ix] = (x / l2) * h
    sys.positions[ix + 1] = (y / l2) * h
    sys.positions[ix + 2] = (z / l2) * h
  }

  const geo = sys.points.geometry
  geo.getAttribute('position').needsUpdate = true
  geo.getAttribute('aLife').needsUpdate = true
  geo.getAttribute('aMaxLife').needsUpdate = true
  geo.getAttribute('aBright').needsUpdate = true
}

export function disposeAtmosphere(sys: AtmosphereSystem | null | undefined) {
  if (!sys) return
  sys.points.geometry.dispose()
  const mat = sys.points.material
  if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
  else mat.dispose()
}
