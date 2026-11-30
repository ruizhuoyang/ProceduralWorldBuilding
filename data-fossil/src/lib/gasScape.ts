// Inside a gas giant's upper atmosphere (surface panorama of a gas planet).
//
// There is no ground: the walker drifts above a sea of white cloud tops. Overhead the deeper,
// hotter haze glows through in turbulent warm filaments (rust, coral, lilac veils), the sun
// burns through the murk, and everything fades into a pale haze toward the horizon. Clouds are
// soft billboard puffs in a patch that travels with the walker (puffs that fall behind wrap
// round to the far side), sorted back-to-front every frame and slowly carried by the zonal wind.
import * as THREE from 'three'

const NOISE = /* glsl */ `
  float gsHash(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  float gsNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(gsHash(i), gsHash(i + vec3(1, 0, 0)), f.x), mix(gsHash(i + vec3(0, 1, 0)), gsHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(gsHash(i + vec3(0, 0, 1)), gsHash(i + vec3(1, 0, 1)), f.x), mix(gsHash(i + vec3(0, 1, 1)), gsHash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z
    );
  }
  float gsFbm(vec3 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      s += gsNoise(p) * a;
      p = p * 2.03 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return s / 0.96875;
  }
`

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_FRAG = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 uUp;
  uniform vec3 uSun;
  uniform vec3 uHaze;
  uniform float uTime;
  uniform float uSeed;
  ${NOISE}
  void main() {
    vec3 d = normalize(vDir);
    float e = dot(d, uUp);
    // Domain-warped turbulence: billowing, filamentary haze like a lit nebula.
    vec3 p = d * 2.4 + vec3(uSeed, uSeed * 0.37, uTime * 0.006);
    vec3 q = vec3(gsFbm(p), gsFbm(p + vec3(5.2, 1.3, 2.8)), gsFbm(p + vec3(1.7, 9.2, 4.1)));
    float f = gsFbm(p + 3.4 * q + vec3(0.0, uTime * 0.004, 0.0));
    float r = gsFbm(p * 2.1 + 4.2 * q + 1.0);
    vec3 deep = vec3(0.30, 0.08, 0.07);
    vec3 rust = vec3(0.74, 0.27, 0.17);
    vec3 coral = vec3(0.97, 0.58, 0.40);
    vec3 lilac = vec3(0.72, 0.64, 0.82);
    vec3 cream = vec3(1.0, 0.93, 0.84);
    vec3 col = mix(deep, rust, smoothstep(0.22, 0.6, f));
    col = mix(col, coral, smoothstep(0.42, 0.78, f * (0.6 + r)));
    col = mix(col, lilac, smoothstep(0.5, 0.82, q.y) * 0.55);
    col = mix(col, cream, pow(smoothstep(0.58, 0.92, r), 2.0) * 0.55);
    // Aerial perspective: the horizon dissolves into pale haze.
    float hz = 1.0 - smoothstep(0.0, 0.3, abs(e));
    col = mix(col, uHaze, hz * 0.7);
    // Sun burning through the murk.
    float sd = max(dot(d, uSun), 0.0);
    col += vec3(1.0, 0.86, 0.66) * (pow(sd, 5.0) * 0.32 + pow(sd, 48.0) * 0.9 + pow(sd, 600.0) * 2.0);
    // Below the cloud deck: the deep, hot glow of the lower atmosphere.
    col = mix(col, mix(uHaze, rust, 0.45), smoothstep(0.0, -0.3, e));
    gl_FragColor = vec4(col, 1.0);
  }
`

const CLOUD_VERT = /* glsl */ `
  attribute vec2 aCorner;
  attribute vec3 aCenter;
  attribute float aSize;
  attribute float aSeed;
  varying vec2 vUv;
  varying float vSeed;
  varying float vDist;
  varying float vSize;
  void main() {
    // Puffs lie mostly flat along the cloud deck (tilted a little toward the viewer), so a
    // puff just below the walker reads as a patch of cloud tops, not a wall across the view.
    vec3 up = normalize(aCenter);
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 R = normalize(camRight - up * dot(camRight, up) + vec3(1e-5));
    vec3 F = cross(up, R);
    vec3 V = normalize(F * 0.8 + up * 0.45);
    vec3 world = aCenter + R * aCorner.x * aSize * 1.4 + V * aCorner.y * aSize * 0.9;
    vec4 mv = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mv;
    vUv = aCorner;
    vSeed = aSeed;
    vDist = -mv.z;
    vSize = aSize;
  }
`

const CLOUD_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying float vSeed;
  varying float vDist;
  varying float vSize;
  uniform vec3 uLit;
  uniform vec3 uShade;
  uniform vec3 uHaze;
  uniform float uFog;
  uniform float uOpacity;
  uniform float uTime;
  ${NOISE}
  void main() {
    float r = length(vUv);
    if (r > 1.0) discard;
    vec3 np = vec3(vUv * 2.2 + vSeed * 31.0, vSeed * 7.0 + uTime * 0.03);
    float n = gsFbm(np);
    // Billowy edge: noise eats into the disc so no two puffs share an outline.
    float body = 1.0 - smoothstep(0.3, 1.0, r + (n - 0.5) * 0.7);
    if (body <= 0.002) discard;
    // Sunlit tops (far edge of the flat puff), shadowed lilac-grey bellies.
    float up = vUv.y * 0.5 + 0.5;
    vec3 col = mix(uShade, uLit, smoothstep(0.1, 0.8, up + (n - 0.5) * 0.5));
    float fog = 1.0 - exp(-vDist * uFog);
    col = mix(col, uHaze, fog);
    // Thin out puffs right under the lens so they never blanket the view.
    float nearFade = smoothstep(vSize * 0.5, vSize * 2.2, vDist);
    gl_FragColor = vec4(col, body * uOpacity * nearFade * (1.0 - fog * 0.35));
  }
`

export type GasScape = {
  group: THREE.Group
  sky: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>
  clouds: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  count: number
  /** Unit direction (from planet centre) of each puff. */
  dir: Float32Array
  /** Altitude above the local cloud-top radius. */
  alt: Float32Array
  centerAttr: THREE.BufferAttribute
  index: THREE.BufferAttribute
  order: Uint32Array
  depth: Float32Array
  seeded: boolean
  /** Walker direction last frame — a big jump (new planet, re-seat) reseeds the patch. */
  last: THREE.Vector3
  time: number
  fog: THREE.FogExp2
}

/** Angular radius (rad) of the cloud patch carried around the walker. */
const CAP = 0.42
/** Zonal wind carrying the puffs (rad/s around the spin axis). */
const WIND = 0.006

export const GAS_HAZE = new THREE.Color('#c9a094')

export function createGasScape(count = 1600): GasScape {
  const group = new THREE.Group()
  group.name = 'gasScape'

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(4, 48, 24),
    new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uUp: { value: new THREE.Vector3(0, 1, 0) },
        uSun: { value: new THREE.Vector3(1, 0.3, 0).normalize() },
        uHaze: { value: GAS_HAZE.clone() },
        uTime: { value: 0 },
        uSeed: { value: 0 },
      },
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
    }),
  )
  sky.renderOrder = -100
  sky.frustumCulled = false
  group.add(sky)

  const corners = new Float32Array(count * 8)
  const centers = new Float32Array(count * 12)
  const sizes = new Float32Array(count * 4)
  const seeds = new Float32Array(count * 4)
  const dir = new Float32Array(count * 3)
  const alt = new Float32Array(count)
  const cornerSet = [-1, -1, 1, -1, 1, 1, -1, 1]
  for (let i = 0; i < count; i++) {
    corners.set(cornerSet, i * 8)
    const kind = Math.random()
    let size: number
    // Everything sits below the eye: a sea of cloud tops under an open, glowing sky.
    if (kind < 0.8) {
      // The deck: a lumpy floor of cloud tops.
      alt[i] = Math.random() * 0.008
      size = 0.008 + Math.random() * 0.018
    } else {
      // Towers billowing up out of the deck.
      alt[i] = 0.004 + Math.random() * 0.01
      size = 0.012 + Math.random() * 0.02
    }
    const sd = Math.random()
    for (let k = 0; k < 4; k++) {
      sizes[i * 4 + k] = size
      seeds[i * 4 + k] = sd
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('aCorner', new THREE.BufferAttribute(corners, 2))
  const centerAttr = new THREE.BufferAttribute(centers, 3).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('aCenter', centerAttr)
  // three.js needs a "position" attribute for bounds; the shader ignores it.
  geo.setAttribute('position', centerAttr)
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  const index = new THREE.BufferAttribute(new Uint32Array(count * 6), 1).setUsage(THREE.DynamicDrawUsage)
  geo.setIndex(index)

  const clouds = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      vertexShader: CLOUD_VERT,
      fragmentShader: CLOUD_FRAG,
      uniforms: {
        uLit: { value: new THREE.Color('#fff4ea') },
        uShade: { value: new THREE.Color('#a39aa6') },
        uHaze: { value: GAS_HAZE.clone() },
        uFog: { value: 2.4 },
        uOpacity: { value: 0.82 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    }),
  )
  clouds.frustumCulled = false
  clouds.renderOrder = 5
  group.add(clouds)

  return {
    group,
    sky,
    clouds,
    count,
    dir,
    alt,
    centerAttr,
    index,
    order: new Uint32Array(count),
    depth: new Float32Array(count),
    seeded: false,
    last: new THREE.Vector3(),
    time: 0,
    fog: new THREE.FogExp2(GAS_HAZE.getHex(), 2.2),
  }
}

const _w = new THREE.Vector3()
const _t1 = new THREE.Vector3()
const _t2 = new THREE.Vector3()
const _u = new THREE.Vector3()
const _fwd = new THREE.Vector3()

function seedPatch(scape: GasScape, walker: THREE.Vector3) {
  _w.copy(walker).normalize()
  _t1.set(1, 0, 0)
  if (Math.abs(_w.x) > 0.9) _t1.set(0, 0, 1)
  _t1.cross(_w).normalize()
  _t2.crossVectors(_w, _t1)
  for (let i = 0; i < scape.count; i++) {
    // Uniform over the cap: distance ∝ sqrt(rand).
    const ang = Math.sqrt(Math.random()) * CAP
    const phi = Math.random() * Math.PI * 2
    _u.copy(_w)
      .multiplyScalar(Math.cos(ang))
      .addScaledVector(_t1, Math.sin(ang) * Math.cos(phi))
      .addScaledVector(_t2, Math.sin(ang) * Math.sin(phi))
      .normalize()
    scape.dir[i * 3] = _u.x
    scape.dir[i * 3 + 1] = _u.y
    scape.dir[i * 3 + 2] = _u.z
  }
  scape.seeded = true
}

export type GasScapeFrame = {
  camera: THREE.PerspectiveCamera
  /** Walker foot (world; the planet sits at the origin, unrotated, during the walk). */
  foot: THREE.Vector3
  up: THREE.Vector3
  sunDir: THREE.Vector3
  seed: number
}

const COS_CAP = Math.cos(CAP)

export function stepGasScape(scape: GasScape, dt: number, f: GasScapeFrame) {
  const step = Math.min(Math.max(dt, 0), 0.05)
  scape.time += step
  _w.copy(f.foot).normalize()
  if (!scape.seeded || _w.dot(scape.last) < Math.cos(CAP * 0.5)) seedPatch(scape, f.foot)
  scape.last.copy(_w)
  const R = f.foot.length()
  _w.copy(f.foot).normalize()

  const { dir, alt, count } = scape
  const centers = scape.centerAttr.array as Float32Array
  const cw = Math.cos(WIND * step)
  const sw = Math.sin(WIND * step)
  f.camera.getWorldDirection(_fwd)
  const cam = f.camera.position
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    // Zonal wind: rotate about the spin axis.
    let x = dir[i3]!
    let z = dir[i3 + 2]!
    const nx = cw * x - sw * z
    z = sw * x + cw * z
    x = nx
    _u.set(x, dir[i3 + 1]!, z)
    // Fell out of the patch behind the walker → reappear on the opposite side, ahead.
    const c = _u.dot(_w)
    if (c < COS_CAP) _u.multiplyScalar(-1).addScaledVector(_w, 2 * c).normalize()
    dir[i3] = _u.x
    dir[i3 + 1] = _u.y
    dir[i3 + 2] = _u.z
    const rr = R + alt[i]!
    const px = _u.x * rr
    const py = _u.y * rr
    const pz = _u.z * rr
    for (let k = 0; k < 4; k++) {
      const o = i * 12 + k * 3
      centers[o] = px
      centers[o + 1] = py
      centers[o + 2] = pz
    }
    scape.depth[i] = (px - cam.x) * _fwd.x + (py - cam.y) * _fwd.y + (pz - cam.z) * _fwd.z
    scape.order[i] = i
  }
  scape.centerAttr.needsUpdate = true

  // Back-to-front so the soft puffs layer correctly with normal alpha blending.
  const depth = scape.depth
  scape.order.sort((a, b) => depth[b]! - depth[a]!)
  const idx = scape.index.array as Uint32Array
  for (let n = 0; n < count; n++) {
    const q = scape.order[n]! * 4
    const o = n * 6
    idx[o] = q
    idx[o + 1] = q + 1
    idx[o + 2] = q + 2
    idx[o + 3] = q
    idx[o + 4] = q + 2
    idx[o + 5] = q + 3
  }
  scape.index.needsUpdate = true

  scape.sky.position.copy(cam)
  const su = scape.sky.material.uniforms
  ;(su.uUp!.value as THREE.Vector3).copy(f.up)
  ;(su.uSun!.value as THREE.Vector3).copy(f.sunDir).normalize()
  su.uTime!.value = scape.time
  su.uSeed!.value = (f.seed % 997) * 0.173
  const cu = scape.clouds.material.uniforms
  cu.uTime!.value = scape.time
}

export function disposeGasScape(scape: GasScape | null | undefined) {
  if (!scape) return
  scape.group.removeFromParent()
  scape.sky.geometry.dispose()
  scape.sky.material.dispose()
  scape.clouds.geometry.dispose()
  scape.clouds.material.dispose()
}
