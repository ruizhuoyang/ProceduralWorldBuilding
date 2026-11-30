// Planet anatomy: the Interior view as a cutaway diagram.
//
// A quarter of the body (x > 0, z > 0) is clipped away. The two exposed cut faces are half
// discs painted with the planet's layered structure by radius — crust, mantle, molten outer
// core, metal inner core for solid worlds; misty, softly blended gas shells over a small core
// for gas giants. Each layer gets a label, like an anatomy plate. The rock mesh keeps its own
// surface outside the cut; its inside (back faces) reads as the crust between the cut faces'
// rim and the irregular outer surface.
import * as THREE from 'three'
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import type { SurfaceKind } from './surfaceMaterial'

/** 0 rock · 1 molten · 2 water · 3 gas · 4 metal · 5 ice */
type LayerStyle = 0 | 1 | 2 | 3 | 4 | 5

export type AnatomyLayer = {
  name: string
  /** Outer radius as a fraction of the cut-face radius (layers listed inside → out). */
  r: number
  a: string
  b: string
  /** Emissive strength (molten rock, metallic hydrogen). */
  glow: number
  style: LayerStyle
}

const L = (name: string, r: number, a: string, b: string, glow: number, style: LayerStyle): AnatomyLayer => ({
  name,
  r,
  a,
  b,
  glow,
  style,
})

/** Layered structure per surface class (inside → out). */
export function anatomyLayers(kind: SurfaceKind): AnatomyLayer[] {
  switch (kind) {
    case 'metal':
      return [
        L('Inner core · solid Fe–Ni', 0.42, '#d9d9de', '#9a9aa2', 0.05, 4),
        L('Outer core · molten iron', 0.74, '#ff8a3a', '#c2401a', 0.9, 1),
        L('Silicate mantle', 0.93, '#6b5a4c', '#4a3e35', 0, 0),
        L('Crust', 1, '#3b3a3c', '#252427', 0, 0),
      ]
    case 'crystal':
      return [
        L('Inner core · metal', 0.24, '#d4d4d8', '#8f8f96', 0.05, 4),
        L('Outer core · magma', 0.44, '#ff7a30', '#b8381a', 0.85, 1),
        L('Mantle · silica melt', 0.78, '#4a5866', '#2a333c', 0.05, 0),
        L('Crystal crust · quartz', 1, '#26313a', '#11171c', 0, 5),
      ]
    case 'liquid':
      return [
        L('Rocky core', 0.3, '#8c6a4f', '#5a4434', 0.12, 0),
        L('High-pressure ice', 0.56, '#d4eaf5', '#9cc6de', 0, 5),
        L('Deep ocean', 0.86, '#1f4f9c', '#0f2c63', 0.04, 2),
        L('Surface ocean', 1, '#4f8fdb', '#2a63b8', 0, 2),
      ]
    case 'ice':
      return [
        L('Core · iron & rock', 0.3, '#c99a72', '#7a5a42', 0.25, 0),
        L('Rocky mantle', 0.62, '#5e4b3f', '#3e3129', 0, 0),
        L('Subsurface ocean', 0.84, '#2f74b0', '#163e6e', 0.08, 2),
        L('Ice shell', 1, '#eef4f8', '#b9cfdd', 0, 5),
      ]
    case 'gas':
      return [
        L('Core · rock & ice', 0.18, '#a5683e', '#5d3a22', 0.45, 0),
        L('Metallic hydrogen', 0.62, '#4a74ff', '#1b2f9c', 0.7, 3),
        L('Molecular hydrogen', 0.92, '#f2d3a4', '#b8875a', 0.12, 3),
        L('Cloud deck', 1, '#efe2cc', '#c79a6b', 0.05, 3),
      ]
    default:
      return [
        L('Inner core · solid iron', 0.26, '#dcdcdf', '#9b9ba3', 0.05, 4),
        L('Outer core · liquid metal', 0.46, '#ff8f3c', '#c6421b', 0.95, 1),
        L('Mantle · hot rock', 0.86, '#9a5a3a', '#5e3426', 0.12, 0),
        L('Crust', 1, '#6f6660', '#45403c', 0, 0),
      ]
  }
}

const MAX_LAYERS = 6

const NOISE = /* glsl */ `
  float anHash(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  float anNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(anHash(i), anHash(i + vec3(1, 0, 0)), f.x), mix(anHash(i + vec3(0, 1, 0)), anHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(anHash(i + vec3(0, 0, 1)), anHash(i + vec3(1, 0, 1)), f.x), mix(anHash(i + vec3(0, 1, 1)), anHash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z
    );
  }
  float anFbm(vec3 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      s += anNoise(p) * a;
      p = p * 2.03 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return s / 0.96875;
  }
`

const WALL_VERT = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  varying vec3 vP;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vP = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`

const WALL_FRAG = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  varying vec3 vP;
  uniform float uRadius;
  /** Surface radius along each cut face, by in-plane angle (row 0: x = 0 face, row 1: z = 0 face). */
  uniform sampler2D uProfile;
  uniform int uCount;
  uniform float uR[${MAX_LAYERS}];
  uniform vec3 uA[${MAX_LAYERS}];
  uniform vec3 uB[${MAX_LAYERS}];
  uniform float uGlow[${MAX_LAYERS}];
  uniform float uStyle[${MAX_LAYERS}];
  uniform float uTime;
  uniform float uSeed;
  uniform float uGas;
  /** Hovered layer index (-1 = none) and its eased highlight amount 0..1. */
  uniform float uHover;
  uniform float uHoverAmt;
  ${NOISE}

  // Colour of layer i at in-plane point q (r = radius fraction, h/y = plane coords).
  vec3 layerColor(int i, vec3 q, float r, out float glow) {
    vec3 a = uA[0];
    vec3 b = uB[0];
    float st = uStyle[0];
    glow = uGlow[0];
    for (int k = 0; k < ${MAX_LAYERS}; k++) {
      if (k == i) { a = uA[k]; b = uB[k]; st = uStyle[k]; glow = uGlow[k]; }
    }
    vec3 p = q * 7.0 + uSeed;
    vec3 c;
    if (st < 0.5) {
      // Rock: grainy fBm, fine fractures and embedded mineral specks.
      float n = anFbm(p);
      float cr = abs(anFbm(p * 0.6 + 4.0) - 0.5);
      c = mix(b, a, smoothstep(0.25, 0.8, n));
      c *= 1.0 - (1.0 - smoothstep(0.004, 0.014, cr)) * 0.45;
      float speck = step(0.985, anHash(floor(q * 260.0) + uSeed));
      c = mix(c, vec3(0.86, 0.62, 0.32), speck * 0.7);
    } else if (st < 1.5) {
      // Molten: slow convection cells, brighter seams.
      float n = anFbm(p * 0.8 + vec3(0.0, uTime * 0.05, uTime * 0.03));
      float seam = 1.0 - smoothstep(0.0, 0.08, abs(n - 0.5));
      c = mix(b, a, smoothstep(0.3, 0.7, n)) + vec3(1.0, 0.8, 0.45) * seam * 0.6;
      glow *= 0.75 + 0.5 * n;
    } else if (st < 2.5) {
      // Water: depth gradient with soft, drifting light shafts.
      float n = anFbm(p * 0.5 + vec3(uTime * 0.03, 0.0, 0.0));
      c = mix(b, a, smoothstep(0.2, 0.85, n));
    } else if (st < 3.5) {
      // Gas: swirling haze carried round the centre, faster inside.
      float ang = atan(q.y, q.x) + uTime * 0.12 / max(r, 0.15);
      vec3 sp = vec3(cos(ang), sin(ang), 0.0) * r * 5.0 + uSeed;
      vec3 w = vec3(anFbm(sp), anFbm(sp + 5.2), 0.0) - 0.5;
      float n = anFbm(sp * 1.4 + w * 2.6 + vec3(0.0, 0.0, uTime * 0.04));
      c = mix(b, a, smoothstep(0.2, 0.85, n));
      glow *= 0.6 + 0.8 * n;
    } else if (st < 4.5) {
      // Metal: crystalline grains (Widmanstätten-like) with a satin sheen.
      vec3 cell = floor(q * 38.0);
      float g = anHash(cell + uSeed);
      float n = anFbm(p * 1.6);
      c = mix(b, a, 0.35 + 0.45 * g + 0.2 * n);
    } else {
      // Ice / glass: banded layers with fine bubbles.
      float n = anFbm(vec3(r * 30.0, q.y * 3.0, uSeed));
      c = mix(b, a, smoothstep(0.2, 0.8, n));
      float bub = step(0.992, anHash(floor(q * 300.0) + uSeed));
      c = mix(c, vec3(1.0), bub * 0.5);
    }
    return c;
  }

  void main() {
    #include <clipping_planes_fragment>
    // Each cut face is a plane through the centre: (h, y) are its in-plane coordinates.
    float h = length(vP.xz);
    float wallId = vP.x > vP.z ? 1.0 : 0.0;
    vec3 q = vec3(h, vP.y, wallId * 1.7) / uRadius;
    float rr = length(vec2(h, vP.y));
    // The stone's real outline in this direction: the face stops exactly at the surface.
    float phi = atan(vP.y, max(h, 1e-5));
    float rs = texture2D(uProfile, vec2(phi / 3.14159265 + 0.5, (wallId + 0.5) * 0.5)).r;
    if (rr > rs) discard;
    // Layer coordinate: outer layers scale with the local surface radius (crust and mantle
    // follow every lump), inner ones with the mean radius, so the core stays round.
    float v = rr / uRadius;
    float u = rr / max(rs, 1e-4);
    float r = mix(v, u, smoothstep(0.15, 0.8, v));
    int idx = uCount - 1;
    for (int k = ${MAX_LAYERS - 1}; k >= 0; k--) {
      if (k < uCount && r <= uR[k]) idx = k;
    }
    float g0;
    vec3 col = layerColor(idx, q, r, g0);
    float glow = g0;
    // Boundary to the next layer out: gas blends softly, solids get a thin dark seam.
    float outer = uR[0];
    float inner = 0.0;
    for (int k = 0; k < ${MAX_LAYERS}; k++) {
      if (k == idx) outer = uR[k];
      if (k == idx - 1) inner = uR[k];
    }
    if (uGas > 0.5) {
      if (idx < uCount - 1) {
        float g1;
        vec3 next = layerColor(idx + 1, q, r, g1);
        float t = smoothstep(outer - 0.07, outer + 0.07, r + (anFbm(q * 9.0 + uSeed) - 0.5) * 0.08);
        col = mix(col, next, t * 0.5);
        glow = mix(glow, g1, t * 0.5);
      }
    } else {
      float seam = 1.0 - smoothstep(0.0, 0.006, min(abs(r - outer), abs(r - inner)));
      col *= 1.0 - seam * 0.55;
    }
    // Soft shading across the face so it does not read as a flat sticker; the two faces of the
    // cut catch the light differently so the corner between them reads.
    col *= 0.78 + 0.22 * (1.0 - r * 0.6);
    col *= q.z > 0.5 ? 1.0 : 0.8;
    // Hover: lift the whole band a little and trace its edges with a warm glowing line.
    if (abs(float(idx) - uHover) < 0.5 && uHoverAmt > 0.001) {
      col *= 1.0 + 0.28 * uHoverAmt;
      float edgeLine = 1.0 - smoothstep(0.0, 0.012, min(abs(r - outer), idx == 0 ? 1.0 : abs(r - inner)));
      col += vec3(1.0, 0.78, 0.5) * edgeLine * 0.55 * uHoverAmt;
    }
    gl_FragColor = vec4(col + col * glow * 1.6, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/** Misty puffs drifting just in front of a gas giant's cut faces. */
const MIST_VERT = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  attribute vec3 aColor;
  attribute float aSize;
  uniform float uPixelScale;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = min(aSize * uPixelScale / max(0.001, -mvPosition.z), 96.0);
    #include <clipping_planes_vertex>
  }
`

const MIST_FRAG = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  varying vec3 vColor;
  uniform float uOpacity;
  void main() {
    #include <clipping_planes_fragment>
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;
    gl_FragColor = vec4(vColor * exp(-r2 * 3.5) * uOpacity, 1.0);
  }
`

// ── Exploded "layers" view ─────────────────────────────────────────────────────────────────
//
// Every layer is also built as a slab: the shell between its inner and outer radius, limited to
// a polar cap (half-angle α) and an azimuth range Φ. With α = π and Φ = 3π/2 a slab is that
// layer's whole shell minus the cut quarter — exactly the cutaway. Animating α down to a cap,
// Φ up to 2π and pulling the slabs apart vertically turns the cutaway into a stacked "anatomy
// of a planet" plate; opening one slab back to α = π shows that layer as a complete sphere.

const SLAB_VERT = /* glsl */ `
  varying vec3 vO;
  varying vec3 vN;
  void main() {
    vO = position;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SLAB_FRAG = /* glsl */ `
  varying vec3 vO;
  varying vec3 vN;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform float uGlow;
  uniform float uStyle;
  uniform float uTime;
  uniform float uSeed;
  uniform float uRadius;
  uniform float uOpacity;
  uniform float uHi;
  ${NOISE}
  void main() {
    vec3 q = vO / uRadius;
    vec3 p = q * 7.0 + uSeed;
    float glow = uGlow;
    vec3 c;
    if (uStyle < 0.5) {
      float n = anFbm(p);
      float cr = abs(anFbm(p * 0.6 + 4.0) - 0.5);
      c = mix(uB, uA, smoothstep(0.25, 0.8, n));
      c *= 1.0 - (1.0 - smoothstep(0.004, 0.014, cr)) * 0.45;
      float speck = step(0.985, anHash(floor(q * 260.0) + uSeed));
      c = mix(c, vec3(0.86, 0.62, 0.32), speck * 0.7);
    } else if (uStyle < 1.5) {
      float n = anFbm(p * 0.8 + vec3(0.0, uTime * 0.05, uTime * 0.03));
      float seam = 1.0 - smoothstep(0.0, 0.08, abs(n - 0.5));
      c = mix(uB, uA, smoothstep(0.3, 0.7, n)) + vec3(1.0, 0.8, 0.45) * seam * 0.6;
      glow *= 0.75 + 0.5 * n;
    } else if (uStyle < 2.5) {
      float n = anFbm(p * 0.5 + vec3(uTime * 0.03, 0.0, 0.0));
      c = mix(uB, uA, smoothstep(0.2, 0.85, n));
    } else if (uStyle < 3.5) {
      vec3 w = vec3(anFbm(p * 0.6), anFbm(p * 0.6 + 5.2), anFbm(p * 0.6 + 9.1)) - 0.5;
      float n = anFbm(p * 0.8 + w * 2.6 + vec3(0.0, 0.0, uTime * 0.04));
      c = mix(uB, uA, smoothstep(0.2, 0.85, n));
      glow *= 0.6 + 0.8 * n;
    } else if (uStyle < 4.5) {
      float g = anHash(floor(q * 38.0) + uSeed);
      float n = anFbm(p * 1.6);
      c = mix(uB, uA, 0.35 + 0.45 * g + 0.2 * n);
    } else {
      float n = anFbm(vec3(length(q) * 30.0, q.y * 3.0, uSeed));
      c = mix(uB, uA, smoothstep(0.2, 0.8, n));
      float bub = step(0.992, anHash(floor(q * 300.0) + uSeed));
      c = mix(c, vec3(1.0), bub * 0.5);
    }
    // Two-sided soft key light from the upper right (view space).
    float diff = abs(dot(normalize(vN), normalize(vec3(0.45, 0.7, 0.55))));
    vec3 col = (c * (0.42 + 0.68 * diff) + c * glow * 1.4) * (1.0 + 0.22 * uHi);
    gl_FragColor = vec4(col, uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/** Shell between r0 and r1, polar cap θ ≤ α around +y, azimuth φ ∈ [φ0, φ0 + Φ] (φ from +x toward +z). */
function buildSlabGeometry(r0: number, r1: number, alpha: number, phi0: number, phiLen: number): THREE.BufferGeometry {
  const pos: number[] = []
  const nor: number[] = []
  const idx: number[] = []
  const SEG = 72
  const RING = 24
  const full = phiLen >= Math.PI * 2 - 1e-4
  const grid = (
    rows: number,
    cols: number,
    at: (u: number, v: number) => [number, number, number, number, number, number],
  ) => {
    const base = pos.length / 3
    for (let j = 0; j <= rows; j++) {
      for (let k = 0; k <= cols; k++) {
        const [x, y, z, nx, ny, nz] = at(j / rows, k / cols)
        pos.push(x, y, z)
        nor.push(nx, ny, nz)
      }
    }
    for (let j = 0; j < rows; j++) {
      for (let k = 0; k < cols; k++) {
        const a = base + j * (cols + 1) + k
        const b = a + cols + 1
        idx.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }
  const sph = (r: number, th: number, ph: number, sign: number): [number, number, number, number, number, number] => {
    const s = Math.sin(th)
    const x = s * Math.cos(ph)
    const y = Math.cos(th)
    const z = s * Math.sin(ph)
    return [x * r, y * r, z * r, x * sign, y * sign, z * sign]
  }
  // Outer and inner cap surfaces.
  grid(RING, SEG, (u, v) => sph(r1, u * alpha, phi0 + v * phiLen, 1))
  if (r0 > 1e-4) grid(RING, SEG, (u, v) => sph(r0, u * alpha, phi0 + v * phiLen, -1))
  // Rim of the cap (θ = α): the layer's thickness seen from the side.
  if (alpha < Math.PI - 1e-3) {
    grid(1, SEG, (u, v) => {
      const ph = phi0 + v * phiLen
      const r = r0 + (r1 - r0) * u
      const s = Math.sin(alpha)
      const c = Math.cos(alpha)
      return [s * Math.cos(ph) * r, c * r, s * Math.sin(ph) * r, c * Math.cos(ph), -s, c * Math.sin(ph)]
    })
  }
  // Cut faces at both ends of the azimuth range (the cutaway's walls).
  if (!full) {
    for (const [ph, side] of [
      [phi0, -1],
      [phi0 + phiLen, 1],
    ] as const) {
      const nx = -Math.sin(ph) * side
      const nz = Math.cos(ph) * side
      grid(RING, 2, (u, v) => {
        const th = u * alpha
        const r = r0 + (r1 - r0) * v
        const s = Math.sin(th)
        return [s * Math.cos(ph) * r, Math.cos(th) * r, s * Math.sin(ph) * r, nx, 0, nz]
      })
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  geo.setIndex(idx)
  return geo
}

export type AnatomyMode = 'cutaway' | 'stack' | 'focus'

type Slab = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  r0: number
  r1: number
  /** Cap half-angle in the stacked plate. */
  alphaStack: number
  /** Vertical position in the stacked plate. */
  stackY: number
  label: CSS2DObject
  labelY: number
}

export type CameraGoal = { position: THREE.Vector3; target: THREE.Vector3; minDistance: number }

function layerNote(layer: AnatomyLayer): string {
  return [
    'Solid rock — silicate minerals that creep and flow only over millions of years.',
    'Molten and convecting; this churning liquid drives the planet’s magnetic field.',
    'Liquid water, darker, colder and denser with depth.',
    'Gas squeezed by the weight above; deeper down it glows and behaves like a fluid.',
    'Solid iron–nickel, crystallised under immense pressure and heat.',
    'Ice and glassy crystal, layered as it froze.',
  ][layer.style]!
}

const ease = (t: number) => t * t * (3 - 2 * t)

export type PlanetAnatomy = {
  group: THREE.Group
  /** Cutaway parts (cut faces, crust back faces, core ball, leaders, labels, mist). */
  cut: THREE.Group
  /** Exploded slabs. */
  stack: THREE.Group
  slabs: Slab[]
  layers: AnatomyLayer[]
  planes: THREE.Plane[]
  wallMaterial: THREE.ShaderMaterial
  backMaterial: THREE.MeshStandardMaterial
  coreMaterial: THREE.MeshStandardMaterial | null
  mist: THREE.Points | null
  mistData: { r: Float32Array; phi: Float32Array; d: Float32Array; side: Uint8Array; speed: Float32Array } | null
  radius: number
  labels: CSS2DObject[]
  key: string
  time: number
  mode: AnatomyMode
  focus: number
  /** 0 = cutaway … 1 = stacked plate. */
  explode: number
  /** 0 = stacked … 1 = focused layer opened to a full sphere. */
  open: number
  /** Last geometry state built, to skip rebuilding while idle. */
  built: string
  /** The studio rock (outer surface) is hidden once the slabs start to separate. */
  hideRock: boolean
  /** Layer under the pointer (-1 none), and per-layer eased hover amounts. */
  hover: number
  hoverAmt: number[]
  goal: CameraGoal
  goalVersion: number
  hud: HTMLDivElement
  card: HTMLDivElement
  canvas: HTMLElement
  camera: THREE.PerspectiveCamera
  raycaster: THREE.Raycaster
  down: { x: number; y: number } | null
  listeners: Array<[string, (e: PointerEvent) => void]>
}

/** Clip planes (world space): removes the x > 0 ∧ z > 0 quarter (use with clipIntersection). */
export function anatomyClipPlanes(): THREE.Plane[] {
  return [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)]
}

/** Inner radius (stays inside the mesh in every direction — the cut faces' rim) and outer reach. */
function meshRadii(geometry: THREE.BufferGeometry): { inner: number; outer: number } {
  const pos = geometry.getAttribute('position')
  let min = Infinity
  let max = 0
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const l = v.length()
    min = Math.min(min, l)
    max = Math.max(max, l)
  }
  if (!Number.isFinite(min)) return { inner: 1, outer: 1 }
  return { inner: min * 0.995, outer: max }
}

const PROFILE_BINS = 512

/**
 * Surface radius along both cut planes, by in-plane angle φ ∈ [-π/2, π/2] (from the face's
 * horizontal axis toward +y). Exact: every mesh edge that crosses the plane contributes its
 * crossing point; empty bins are filled by interpolation. Row 0 = x = 0 face (horizontal +z),
 * row 1 = z = 0 face (horizontal +x).
 */
function sectionProfile(geometry: THREE.BufferGeometry): { rows: [Float32Array, Float32Array]; mean: number } {
  const pos = geometry.getAttribute('position')
  const index = geometry.getIndex()
  const rows: [Float32Array, Float32Array] = [new Float32Array(PROFILE_BINS), new Float32Array(PROFILE_BINS)]
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const triCount = index ? index.count / 3 : pos.count / 3
  const vid = (t: number, k: number) => (index ? index.getX(t * 3 + k) : t * 3 + k)
  const put = (row: 0 | 1, h: number, y: number) => {
    if (h < -1e-4) return
    const phi = Math.atan2(y, Math.max(h, 0))
    const bin = Math.min(PROFILE_BINS - 1, Math.max(0, Math.floor((phi / Math.PI + 0.5) * PROFILE_BINS)))
    const r = Math.hypot(h, y)
    if (r > rows[row][bin]!) rows[row][bin] = r
  }
  for (let t = 0; t < triCount; t++) {
    for (let k = 0; k < 3; k++) {
      a.fromBufferAttribute(pos, vid(t, k))
      b.fromBufferAttribute(pos, vid(t, (k + 1) % 3))
      // Plane x = 0 → face 0 (horizontal axis +z).
      if ((a.x <= 0) !== (b.x <= 0)) {
        const f = a.x / (a.x - b.x)
        put(0, a.z + (b.z - a.z) * f, a.y + (b.y - a.y) * f)
      }
      // Plane z = 0 → face 1 (horizontal axis +x).
      if ((a.z <= 0) !== (b.z <= 0)) {
        const f = a.z / (a.z - b.z)
        put(1, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f)
      }
    }
  }
  let sum = 0
  let n = 0
  for (const row of rows) {
    // Fill gaps between sampled bins.
    let last = -1
    for (let i = 0; i < PROFILE_BINS; i++) {
      if (row[i]! <= 0) continue
      if (last < 0) for (let j = 0; j < i; j++) row[j] = row[i]!
      else for (let j = last + 1; j < i; j++) row[j] = row[last]! + ((row[i]! - row[last]!) * (j - last)) / (i - last)
      last = i
    }
    if (last < 0) row.fill(1)
    else for (let j = last + 1; j < PROFILE_BINS; j++) row[j] = row[last]!
    // Pull a hair inside the surface so the face never pokes out past the silhouette.
    for (let i = 0; i < PROFILE_BINS; i++) {
      row[i] = row[i]! * 0.992
      sum += row[i]!
      n += 1
    }
  }
  return { rows, mean: n ? sum / n : 1 }
}

function profileTexture(rows: [Float32Array, Float32Array]): THREE.DataTexture {
  const data = new Uint16Array(PROFILE_BINS * 2)
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < PROFILE_BINS; i++) data[r * PROFILE_BINS + i] = THREE.DataUtils.toHalfFloat(rows[r]![i]!)
  }
  const tex = new THREE.DataTexture(data, PROFILE_BINS, 2, THREE.RedFormat, THREE.HalfFloatType)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.needsUpdate = true
  return tex
}

/** Surface radius on a face at in-plane angle φ (CPU side, for label anchors). */
function profileAt(row: Float32Array, phi: number): number {
  const x = (phi / Math.PI + 0.5) * PROFILE_BINS - 0.5
  const i = Math.max(0, Math.min(PROFILE_BINS - 1, Math.floor(x)))
  const j = Math.min(PROFILE_BINS - 1, i + 1)
  const f = Math.max(0, Math.min(1, x - i))
  return row[i]! + (row[j]! - row[i]!) * f
}

function halfDisc(radius: number, start: number) {
  return new THREE.CircleGeometry(radius, 160, start, Math.PI)
}

export type AnatomyHost = {
  /** Element the mode switch / layer card are laid over. */
  container: HTMLElement
  /** Canvas that receives clicks on the slabs. */
  canvas: HTMLElement
  camera: THREE.PerspectiveCamera
}

export function createPlanetAnatomy(
  geometry: THREE.BufferGeometry,
  kind: SurfaceKind,
  seed: number,
  planes: THREE.Plane[],
  key: string,
  host: AnatomyHost,
): PlanetAnatomy {
  const layers = anatomyLayers(kind).slice(0, MAX_LAYERS)
  const gas = kind === 'gas'
  const { outer: reach } = meshRadii(geometry)
  const profile = sectionProfile(geometry)
  const profileTex = profileTexture(profile.rows)
  // Reference radius for the round inner layers, the slabs and the labels.
  const R = profile.mean
  const group = new THREE.Group()
  group.name = 'planetAnatomy'
  const cut = new THREE.Group()
  const stack = new THREE.Group()
  stack.visible = false
  group.add(cut, stack)

  const pad = <T>(arr: T[], fill: T) => Array.from({ length: MAX_LAYERS }, (_, i) => arr[i] ?? fill)
  const col = (hex: string) => new THREE.Color(hex)
  const seedU = (seed % 1000) * 0.137
  const wallMaterial = new THREE.ShaderMaterial({
    vertexShader: WALL_VERT,
    fragmentShader: WALL_FRAG,
    uniforms: {
      uRadius: { value: R },
      uProfile: { value: profileTex },
      uCount: { value: layers.length },
      uR: { value: pad(layers.map((l) => l.r), 1) },
      uA: { value: pad(layers.map((l) => col(l.a)), col('#000000')) },
      uB: { value: pad(layers.map((l) => col(l.b)), col('#000000')) },
      uGlow: { value: pad(layers.map((l) => l.glow), 0) },
      uStyle: { value: pad(layers.map((l) => l.style as number), 0) },
      uTime: { value: 0 },
      uSeed: { value: seedU },
      uGas: { value: gas ? 1 : 0 },
      uHover: { value: -1 },
      uHoverAmt: { value: 0 },
    },
    side: THREE.DoubleSide,
  })

  // Cut face on the x = 0 plane (covers z > 0, faces +x) and on the z = 0 plane (x > 0, faces +z).
  // Faces are sized to the farthest point; the shader trims them to the real outline.
  const wallA = new THREE.Mesh(halfDisc(reach * 1.01, Math.PI / 2), wallMaterial)
  wallA.rotation.y = Math.PI / 2
  const wallB = new THREE.Mesh(halfDisc(reach * 1.01, -Math.PI / 2), wallMaterial)
  cut.add(wallA, wallB)

  // Inside of the shell between the cut rim and the real (irregular) surface: crust.
  const crust = layers[layers.length - 1]!
  const backMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(crust.b).multiplyScalar(gas ? 1 : 0.8),
    roughness: 1,
    metalness: 0,
    // Back faces get little studio light; a little self-light keeps the crust band readable.
    emissive: new THREE.Color(crust.b).multiplyScalar(0.45),
    side: THREE.BackSide,
    clippingPlanes: planes,
    clipIntersection: true,
  })
  cut.add(new THREE.Mesh(geometry, backMaterial))

  // Inner core as a real ball bulging into the cut (like a dissected moon), unclipped.
  let coreMaterial: THREE.MeshStandardMaterial | null = null
  let coreBall: THREE.Mesh | null = null
  const core = layers[0]!
  if (!gas) {
    coreMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(core.a),
      metalness: core.style === 4 ? 0.85 : 0.1,
      roughness: core.style === 4 ? 0.32 : 0.8,
      emissive: new THREE.Color(core.b),
      emissiveIntensity: core.style === 4 ? 0.08 : 0.25,
    })
    coreBall = new THREE.Mesh(new THREE.SphereGeometry(R * core.r * 0.72, 48, 32), coreMaterial)
    cut.add(coreBall)
  }

  // The anatomy object is built below; label clicks need it, so they go through this ref.
  let self: PlanetAnatomy | null = null
  const makeLabel = (text: string, onClick: () => void, layerIndex = -1) => {
    const el = document.createElement('div')
    el.className = 'anatomy-label anatomy-label--pick'
    el.textContent = text
    el.dataset.layer = String(layerIndex)
    el.addEventListener('pointerenter', () => self && setAnatomyHover(self, layerIndex))
    el.addEventListener('pointerleave', () => self && setAnatomyHover(self, -1))
    el.addEventListener('click', (e) => {
      e.stopPropagation()
      onClick()
    })
    return el
  }

  // Labels like an anatomy plate: a leader line from each layer (on the +z cut face) out to a
  // tidy column beside the planet, one row per layer (core at the top, crust at the bottom).
  const labels: CSS2DObject[] = []
  const linePts: number[] = []
  const colX = reach * 1.12
  layers.forEach((layer, i) => {
    const inner = i === 0 ? 0 : layers[i - 1]!.r
    const rowY = R * (0.62 - (i / Math.max(1, layers.length - 1)) * 1.24)
    // Anchor in the middle of the layer on the z = 0 face, using the same terrain-following
    // radius mapping as the shader (layer fraction ρ ↔ distance from the centre).
    const rho = (inner + layer.r) * 0.5
    const phi = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(rowY / (rho * R + 1e-6), -1, 1)), -1.1, 1.1)
    const rs = profileAt(profile.rows[1], phi)
    const w = THREE.MathUtils.smoothstep(rho, 0.15, 0.8)
    const mid = rho / ((1 - w) / R + w / rs)
    const ax = Math.cos(phi) * mid
    const ay = Math.sin(phi) * mid
    linePts.push(ax, ay, 0.004, colX, rowY, 0.004)
    const obj = new CSS2DObject(makeLabel(layer.name, () => self && setAnatomyMode(self, 'focus', i), i))
    obj.position.set(colX, rowY, 0.004)
    obj.center.set(0, 0.5)
    cut.add(obj)
    labels.push(obj)
    // Dot where the leader touches the layer.
    const dot = new THREE.Mesh(
      new THREE.CircleGeometry(R * 0.018, 16),
      new THREE.MeshBasicMaterial({ color: 0xf4ede2, depthTest: false, toneMapped: false }),
    )
    dot.position.set(ax, ay, 0.006)
    dot.renderOrder = 20
    cut.add(dot)
  })
  const leaderGeo = new THREE.BufferGeometry()
  leaderGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3))
  const leaders = new THREE.LineSegments(
    leaderGeo,
    new THREE.LineBasicMaterial({ color: 0xf4ede2, transparent: true, opacity: 0.75, depthTest: false }),
  )
  leaders.renderOrder = 19
  cut.add(leaders)

  // Gas giants: drifting mist in front of the cut, coloured by the shell it belongs to.
  let mist: THREE.Points | null = null
  let mistData: PlanetAnatomy['mistData'] = null
  if (gas) {
    const n = 2600
    const pos = new Float32Array(n * 3)
    const color = new Float32Array(n * 3)
    const size = new Float32Array(n)
    const r = new Float32Array(n)
    const phi = new Float32Array(n)
    const d = new Float32Array(n)
    const side = new Uint8Array(n)
    const speed = new Float32Array(n)
    const c = new THREE.Color()
    for (let i = 0; i < n; i++) {
      r[i] = Math.sqrt(Math.random()) * 0.98
      phi[i] = (Math.random() - 0.5) * Math.PI
      d[i] = Math.random() * 0.07
      side[i] = Math.random() < 0.5 ? 0 : 1
      speed[i] = (0.05 + Math.random() * 0.08) / Math.max(0.2, r[i]!)
      const layer = layers.find((l) => r[i]! <= l.r) ?? layers[layers.length - 1]!
      c.set(layer.a).lerp(new THREE.Color(layer.b), Math.random() * 0.6)
      color[i * 3] = c.r * (1 + layer.glow)
      color[i * 3 + 1] = c.g * (1 + layer.glow)
      color[i * 3 + 2] = c.b * (1 + layer.glow)
      size[i] = R * (0.05 + Math.random() * 0.12)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage))
    geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    const mat = new THREE.ShaderMaterial({
      vertexShader: MIST_VERT,
      fragmentShader: MIST_FRAG,
      uniforms: { uPixelScale: { value: 600 }, uOpacity: { value: 0.14 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    mist = new THREE.Points(geo, mat)
    mist.frustumCulled = false
    cut.add(mist)
    mistData = { r, phi, d, side, speed }
  }

  // ── Slabs for the stacked plate ──
  const W = R * 0.95
  const GAP = R * 0.16
  const slabs: Slab[] = []
  // Outer layers on top, the core as a ball at the bottom (like an "anatomy of Earth" plate).
  let cursor = 0
  for (let i = layers.length - 1; i >= 0; i--) {
    const r0 = i === 0 ? 0 : layers[i - 1]!.r * R
    const r1 = layers[i]!.r * R
    const alphaStack = i === 0 ? Math.PI : Math.min(1.3, Math.asin(Math.min(1, W / (2 * r1))))
    const top = r1
    const bottom = i === 0 ? -r1 : r0 * Math.cos(alphaStack)
    const stackY = cursor - top
    cursor = stackY + bottom - GAP
    const layer = layers[i]!
    const material = new THREE.ShaderMaterial({
      vertexShader: SLAB_VERT,
      fragmentShader: SLAB_FRAG,
      uniforms: {
        uA: { value: col(layer.a) },
        uB: { value: col(layer.b) },
        uGlow: { value: layer.glow },
        uStyle: { value: layer.style },
        uTime: { value: 0 },
        uSeed: { value: seedU + i * 3.1 },
        uRadius: { value: R },
        uOpacity: { value: 1 },
        uHi: { value: 0 },
      },
      side: THREE.DoubleSide,
      transparent: true,
    })
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material)
    mesh.userData.layerIndex = i
    stack.add(mesh)
    const label = new CSS2DObject(makeLabel(layer.name, () => self && setAnatomyMode(self, 'focus', i), i))
    label.center.set(0, 0.5)
    const labelY = (top + bottom) * 0.5
    label.position.set(W * 0.5 + R * 0.18, labelY, 0)
    mesh.add(label)
    slabs[i] = { mesh, r0, r1, alphaStack, stackY, label, labelY }
  }
  // Centre the plate vertically.
  const span = -cursor - GAP
  for (const s of slabs) s.stackY += span * 0.5

  // ── HUD: mode switch + focused layer card ──
  const hud = document.createElement('div')
  hud.className = 'anatomy-hud'
  hud.innerHTML =
    '<button type="button" data-mode="cutaway">Cutaway</button><button type="button" data-mode="stack">Layers</button>'
  const card = document.createElement('div')
  card.className = 'anatomy-card'
  card.hidden = true
  host.container.append(hud, card)

  const a: PlanetAnatomy = {
    group,
    cut,
    stack,
    slabs,
    layers,
    planes,
    wallMaterial,
    backMaterial,
    coreMaterial,
    mist,
    mistData,
    radius: R,
    labels,
    key,
    time: 0,
    mode: 'cutaway',
    focus: -1,
    explode: 0,
    open: 0,
    built: '',
    hideRock: false,
    hover: -1,
    hoverAmt: layers.map(() => 0),
    goal: { position: new THREE.Vector3(2.75, 1.45, 2.75), target: new THREE.Vector3(), minDistance: 1.4 },
    goalVersion: 0,
    hud,
    card,
    canvas: host.canvas,
    camera: host.camera,
    raycaster: new THREE.Raycaster(),
    down: null,
    listeners: [],
  }
  self = a

  hud.addEventListener('click', (e) => {
    const mode = (e.target as HTMLElement).closest('button')?.dataset.mode as AnatomyMode | undefined
    if (mode) setAnatomyMode(a, mode)
  })
  card.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-back]')) setAnatomyMode(a, 'stack')
  })

  /** Layer at a point on a cut face — the same terrain-following mapping as the face shader. */
  const layerOnFace = (pt: THREE.Vector3): number => {
    const h = Math.hypot(pt.x, pt.z)
    const rr = Math.hypot(h, pt.y)
    const row = pt.x > pt.z ? profile.rows[1] : profile.rows[0]
    const rs = profileAt(row, Math.atan2(pt.y, Math.max(h, 1e-5)))
    if (rr > rs) return -1
    const v = rr / R
    const rho = THREE.MathUtils.lerp(v, rr / Math.max(rs, 1e-4), THREE.MathUtils.smoothstep(v, 0.15, 0.8))
    const i = layers.findIndex((l) => rho <= l.r)
    return i < 0 ? layers.length - 1 : i
  }
  /** Layer under the pointer: a slab in the plate, or a cut face / the core ball in the cutaway. */
  const layerAt = (clientX: number, clientY: number): number => {
    const rect = a.canvas.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    )
    a.raycaster.setFromCamera(ndc, a.camera)
    if (a.mode === 'stack') {
      const hit = a.raycaster.intersectObjects(
        a.slabs.filter((s) => s.mesh.visible).map((s) => s.mesh),
        false,
      )[0]
      const i = hit?.object.userData.layerIndex as number | undefined
      return typeof i === 'number' ? i : -1
    }
    if (a.mode !== 'cutaway' || a.explode > 0.01) return -1
    const targets: THREE.Object3D[] = [wallA, wallB]
    if (coreBall) targets.push(coreBall)
    for (const hit of a.raycaster.intersectObjects(targets, false)) {
      if (hit.object === coreBall) return 0
      // A face is trimmed to the stone's outline in the shader; past it the ray is in open air.
      const i = layerOnFace(hit.point)
      if (i >= 0) return i
    }
    return -1
  }

  // Click a layer (not a drag) — a slab, a cut face or the core — to open it.
  const onDown = (e: PointerEvent) => {
    a.down = { x: e.clientX, y: e.clientY }
  }
  const onUp = (e: PointerEvent) => {
    const d = a.down
    a.down = null
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return
    const i = layerAt(e.clientX, e.clientY)
    if (i >= 0) setAnatomyMode(a, 'focus', i)
  }
  // Hover: pointer cursor over anything that opens a layer.
  const onMove = (e: PointerEvent) => {
    if (a.down) return
    setAnatomyHover(a, layerAt(e.clientX, e.clientY))
  }
  const onLeave = () => setAnatomyHover(a, -1)
  a.canvas.addEventListener('pointerleave', onLeave)
  a.listeners.push(['pointerleave', onLeave as (e: PointerEvent) => void])
  a.canvas.addEventListener('pointerdown', onDown)
  a.canvas.addEventListener('pointerup', onUp)
  a.canvas.addEventListener('pointermove', onMove)
  a.listeners.push(['pointerdown', onDown], ['pointerup', onUp], ['pointermove', onMove])

  syncHud(a)
  return a
}

/** Pointer over a layer (cut face, core, slab or its label): highlight it and its labels. */
export function setAnatomyHover(a: PlanetAnatomy, i: number) {
  const next = a.mode === 'focus' ? -1 : i
  if (next === a.hover) return
  a.hover = next
  a.canvas.style.cursor = next >= 0 ? 'pointer' : ''
  for (const label of a.labels) label.element.classList.toggle('is-hover', label.element.dataset.layer === String(next))
  for (const s of a.slabs) s.label.element.classList.toggle('is-hover', s.label.element.dataset.layer === String(next))
}

function syncHud(a: PlanetAnatomy) {
  for (const b of a.hud.querySelectorAll('button')) {
    const on = b.dataset.mode === (a.mode === 'focus' ? 'stack' : a.mode)
    b.classList.toggle('is-on', on)
  }
  if (a.mode === 'focus' && a.focus >= 0) {
    const layer = a.layers[a.focus]!
    const inner = a.focus === 0 ? 0 : a.layers[a.focus - 1]!.r
    const depth = `Depth ${Math.round((1 - layer.r) * 100)}–${Math.round((1 - inner) * 100)}% of the radius`
    a.card.innerHTML = ''
    const title = document.createElement('p')
    title.className = 'anatomy-card__title'
    title.textContent = layer.name
    const meta = document.createElement('p')
    meta.className = 'anatomy-card__meta'
    meta.textContent = depth
    const note = document.createElement('p')
    note.className = 'anatomy-card__note'
    note.textContent = layerNote(layer)
    const back = document.createElement('button')
    back.type = 'button'
    back.dataset.back = '1'
    back.className = 'anatomy-card__back'
    back.textContent = '← All layers'
    a.card.append(title, meta, note, back)
    a.card.hidden = false
  } else {
    a.card.hidden = true
  }
}

/** Switch the interior between the cutaway, the stacked layers and one opened layer. */
export function setAnatomyMode(a: PlanetAnatomy, mode: AnatomyMode, focus = a.focus) {
  setAnatomyHover(a, -1)
  a.mode = mode
  if (mode === 'focus') a.focus = THREE.MathUtils.clamp(focus, 0, a.layers.length - 1)
  const R = a.radius
  if (mode === 'cutaway') {
    // Same framing as entering the interior (INTERIOR_HOME in FossilCanvas).
    a.goal = { position: new THREE.Vector3(2.75, 1.45, 2.75), target: new THREE.Vector3(), minDistance: 1.4 }
  } else if (mode === 'stack') {
    const top = Math.max(...a.slabs.map((s) => s.stackY + s.r1))
    const bottom = Math.min(...a.slabs.map((s, i) => s.stackY + (i === 0 ? -s.r1 : s.r0 * Math.cos(s.alphaStack))))
    const h = top - bottom
    const dist = (h / 2 / Math.tan(THREE.MathUtils.degToRad(a.camera.fov) / 2)) * 1.45
    const target = new THREE.Vector3(R * 0.45, (top + bottom) / 2, 0)
    a.goal = { position: target.clone().add(new THREE.Vector3(0.18, 0.3, 1).normalize().multiplyScalar(dist)), target, minDistance: 0.6 * R }
  } else {
    const r = a.slabs[a.focus]!.r1
    const dist = (r / Math.sin(THREE.MathUtils.degToRad(a.camera.fov) / 2)) * 1.35
    a.goal = {
      position: new THREE.Vector3(0.75, 0.35, 1).normalize().multiplyScalar(dist),
      target: new THREE.Vector3(),
      minDistance: r * 1.3,
    }
  }
  a.goalVersion += 1
  syncHud(a)
}

export function stepPlanetAnatomy(a: PlanetAnatomy, dt: number, camera: THREE.PerspectiveCamera, viewHeight: number) {
  const step = Math.min(Math.max(dt, 0), 0.05)
  a.time += step
  a.wallMaterial.uniforms.uTime!.value = a.time

  // Ease toward the mode: leaving a focused layer closes it first, then the plate collapses.
  const k = 1 - Math.exp(-step * 3.2)
  const openTarget = a.mode === 'focus' ? 1 : 0
  const explodeTarget = a.mode === 'cutaway' && a.open < 0.02 ? 0 : 1
  a.open += (openTarget - a.open) * k
  a.explode += (explodeTarget - a.explode) * k
  if (Math.abs(a.open - openTarget) < 0.002) a.open = openTarget
  if (Math.abs(a.explode - explodeTarget) < 0.002) a.explode = explodeTarget

  // Hover easing (~0.2 s): the highlight fades in and out instead of snapping.
  const hk = 1 - Math.exp(-step * 10)
  for (let i = 0; i < a.hoverAmt.length; i++) {
    const target = i === a.hover ? 1 : 0
    a.hoverAmt[i] = a.hoverAmt[i]! + (target - a.hoverAmt[i]!) * hk
  }
  let hoverShown = -1
  let hoverShownAmt = 0
  a.hoverAmt.forEach((v, i) => {
    if (v > hoverShownAmt) {
      hoverShownAmt = v
      hoverShown = i
    }
  })
  a.wallMaterial.uniforms.uHover!.value = hoverShown
  a.wallMaterial.uniforms.uHoverAmt!.value = hoverShownAmt
  if (a.coreMaterial) {
    const base = a.layers[0]!.style === 4 ? 0.08 : 0.25
    a.coreMaterial.emissiveIntensity = base + (a.hoverAmt[0] ?? 0) * 0.6
  }

  const e = ease(a.explode)
  const o = ease(a.open)
  const exploded = a.explode > 0.001
  a.cut.visible = !exploded
  a.stack.visible = exploded
  a.hideRock = a.explode > 0.08
  if (exploded) {
    const stateKey = `${a.explode.toFixed(3)}:${a.open.toFixed(3)}:${a.focus}`
    const rebuild = stateKey !== a.built
    a.built = stateKey
    const phiLen = THREE.MathUtils.lerp(Math.PI * 1.5, Math.PI * 2, e)
    const phi0 = Math.PI / 2 - (phiLen - Math.PI * 1.5) / 2
    a.slabs.forEach((s, i) => {
      const focused = i === a.focus
      let alpha = THREE.MathUtils.lerp(Math.PI, s.alphaStack, e)
      let y = s.stackY * e
      let opacity = 1
      if (a.focus >= 0 && a.open > 0) {
        if (focused) {
          alpha = THREE.MathUtils.lerp(alpha, Math.PI, o)
          y = THREE.MathUtils.lerp(y, 0, o)
        } else {
          // Outer layers slide up out of view, inner ones down.
          y += (i > a.focus ? 1 : -1) * o * a.radius * 3
          opacity = 1 - o
        }
      }
      const fullPhi = focused ? THREE.MathUtils.lerp(phiLen, Math.PI * 2, o) : phiLen
      const p0 = Math.PI / 2 - (fullPhi - Math.PI * 1.5) / 2
      if (rebuild) {
        s.mesh.geometry.dispose()
        s.mesh.geometry = buildSlabGeometry(s.r0, s.r1, alpha, focused ? p0 : phi0, fullPhi)
      }
      // Hover: the slab slides a little out of the stack toward the viewer and swells slightly.
      const hv = a.mode === 'stack' ? (a.hoverAmt[i] ?? 0) : 0
      s.mesh.position.set(hv * a.radius * 0.08, y, hv * a.radius * 0.12)
      s.mesh.scale.setScalar(1 + hv * 0.05)
      s.mesh.material.uniforms.uHi!.value = hv
      s.mesh.visible = opacity > 0.01
      s.mesh.material.uniforms.uOpacity!.value = opacity
      s.mesh.material.depthWrite = opacity > 0.99
      s.mesh.material.uniforms.uTime!.value = a.time
      // Stack labels follow the slab; they hide while a layer is open.
      s.label.position.y = s.labelY * (alpha < Math.PI - 0.01 ? 1 : 0)
      s.label.visible = a.mode === 'stack' && a.explode > 0.9
    })
  }

  if (!a.mist || !a.mistData || exploded) return
  const { r, phi, d, side, speed } = a.mistData
  const attr = a.mist.geometry.getAttribute('position') as THREE.BufferAttribute
  const pos = attr.array as Float32Array
  const R = a.radius
  for (let i = 0; i < r.length; i++) {
    // Circulate inside the half disc; wrap from one edge back to the other.
    let p = phi[i]! + speed[i]! * step
    if (p > Math.PI / 2) p -= Math.PI
    phi[i] = p
    const h = Math.cos(p) * r[i]! * R
    const y = Math.sin(p) * r[i]! * R
    const off = d[i]! * R
    if (side[i] === 0) {
      // Face on x = 0 (z > 0), mist floats toward +x.
      pos[i * 3] = off
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = h
    } else {
      pos[i * 3] = h
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = off
    }
  }
  attr.needsUpdate = true
  const mat = a.mist.material as THREE.ShaderMaterial
  mat.uniforms.uPixelScale!.value = viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
}

export function disposePlanetAnatomy(a: PlanetAnatomy | null | undefined) {
  if (!a) return
  a.group.removeFromParent()
  for (const [type, fn] of a.listeners) a.canvas.removeEventListener(type, fn as EventListener)
  a.canvas.style.cursor = ''
  a.hud.remove()
  a.card.remove()
  for (const label of a.labels) label.element.remove()
  for (const s of a.slabs) s.label.element.remove()
  a.group.traverse((o) => {
    const mesh = o as THREE.Mesh
    // The back-face crust shares the rock's geometry — never dispose that one.
    if ((mesh.isMesh || (o as THREE.LineSegments).isLineSegments) && mesh.material !== a.backMaterial) {
      mesh.geometry?.dispose()
      const m = mesh.material as THREE.Material | undefined
      if (m && m !== a.wallMaterial && m !== a.coreMaterial) m.dispose()
    }
  })
  a.mist?.geometry.dispose()
  ;(a.mist?.material as THREE.Material | undefined)?.dispose()
  ;(a.wallMaterial.uniforms.uProfile?.value as THREE.Texture | undefined)?.dispose()
  a.wallMaterial.dispose()
  a.backMaterial.dispose()
  a.coreMaterial?.dispose()
}
