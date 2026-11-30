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
  uniform int uCount;
  uniform float uR[${MAX_LAYERS}];
  uniform vec3 uA[${MAX_LAYERS}];
  uniform vec3 uB[${MAX_LAYERS}];
  uniform float uGlow[${MAX_LAYERS}];
  uniform float uStyle[${MAX_LAYERS}];
  uniform float uTime;
  uniform float uSeed;
  uniform float uGas;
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
    vec3 q = vec3(h, vP.y, vP.x > vP.z ? 1.7 : 0.0) / uRadius;
    float r = length(q.xy);
    if (r > 1.0) discard;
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

export type PlanetAnatomy = {
  group: THREE.Group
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

function halfDisc(radius: number, start: number) {
  return new THREE.CircleGeometry(radius, 160, start, Math.PI)
}

export function createPlanetAnatomy(
  geometry: THREE.BufferGeometry,
  kind: SurfaceKind,
  seed: number,
  planes: THREE.Plane[],
  key: string,
): PlanetAnatomy {
  const layers = anatomyLayers(kind).slice(0, MAX_LAYERS)
  const gas = kind === 'gas'
  const { inner: R, outer: reach } = meshRadii(geometry)
  const group = new THREE.Group()
  group.name = 'planetAnatomy'

  const pad = <T>(arr: T[], fill: T) => Array.from({ length: MAX_LAYERS }, (_, i) => arr[i] ?? fill)
  const col = (hex: string) => new THREE.Color(hex)
  const wallMaterial = new THREE.ShaderMaterial({
    vertexShader: WALL_VERT,
    fragmentShader: WALL_FRAG,
    uniforms: {
      uRadius: { value: R },
      uCount: { value: layers.length },
      uR: { value: pad(layers.map((l) => l.r), 1) },
      uA: { value: pad(layers.map((l) => col(l.a)), col('#000000')) },
      uB: { value: pad(layers.map((l) => col(l.b)), col('#000000')) },
      uGlow: { value: pad(layers.map((l) => l.glow), 0) },
      uStyle: { value: pad(layers.map((l) => l.style as number), 0) },
      uTime: { value: 0 },
      uSeed: { value: (seed % 1000) * 0.137 },
      uGas: { value: gas ? 1 : 0 },
    },
    side: THREE.DoubleSide,
  })

  // Cut face on the x = 0 plane (covers z > 0, faces +x) and on the z = 0 plane (x > 0, faces +z).
  const wallA = new THREE.Mesh(halfDisc(R, Math.PI / 2), wallMaterial)
  wallA.rotation.y = Math.PI / 2
  const wallB = new THREE.Mesh(halfDisc(R, -Math.PI / 2), wallMaterial)
  group.add(wallA, wallB)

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
  group.add(new THREE.Mesh(geometry, backMaterial))

  // Inner core as a real ball bulging into the cut (like a dissected moon), unclipped.
  let coreMaterial: THREE.MeshStandardMaterial | null = null
  const core = layers[0]!
  if (!gas) {
    coreMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(core.a),
      metalness: core.style === 4 ? 0.85 : 0.1,
      roughness: core.style === 4 ? 0.32 : 0.8,
      emissive: new THREE.Color(core.b),
      emissiveIntensity: core.style === 4 ? 0.08 : 0.25,
    })
    const ball = new THREE.Mesh(new THREE.SphereGeometry(R * core.r * 0.72, 48, 32), coreMaterial)
    group.add(ball)
  }

  // Labels like an anatomy plate: a leader line from each layer (on the +z cut face) out to a
  // tidy column beside the planet, one row per layer (core at the top, crust at the bottom).
  const labels: CSS2DObject[] = []
  const linePts: number[] = []
  const colX = reach * 1.12
  layers.forEach((layer, i) => {
    const inner = i === 0 ? 0 : layers[i - 1]!.r
    const mid = (inner + layer.r) * 0.5 * R
    const rowY = R * (0.62 - (i / Math.max(1, layers.length - 1)) * 1.24)
    const ay = THREE.MathUtils.clamp(rowY, -mid * 0.7, mid * 0.7)
    const ax = Math.sqrt(Math.max(0, mid * mid - ay * ay))
    linePts.push(ax, ay, 0.004, colX, rowY, 0.004)
    const el = document.createElement('div')
    el.className = 'anatomy-label'
    el.textContent = layer.name
    const obj = new CSS2DObject(el)
    obj.position.set(colX, rowY, 0.004)
    obj.center.set(0, 0.5)
    group.add(obj)
    labels.push(obj)
    // Dot where the leader touches the layer.
    const dot = new THREE.Mesh(
      new THREE.CircleGeometry(R * 0.018, 16),
      new THREE.MeshBasicMaterial({ color: 0xf4ede2, depthTest: false, toneMapped: false }),
    )
    dot.position.set(ax, ay, 0.006)
    dot.renderOrder = 20
    group.add(dot)
  })
  const leaderGeo = new THREE.BufferGeometry()
  leaderGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3))
  const leaders = new THREE.LineSegments(
    leaderGeo,
    new THREE.LineBasicMaterial({ color: 0xf4ede2, transparent: true, opacity: 0.75, depthTest: false }),
  )
  leaders.renderOrder = 19
  group.add(leaders)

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
    group.add(mist)
    mistData = { r, phi, d, side, speed }
  }

  return { group, planes, wallMaterial, backMaterial, coreMaterial, mist, mistData, radius: R, labels, key, time: 0 }
}

export function stepPlanetAnatomy(a: PlanetAnatomy, dt: number, camera: THREE.PerspectiveCamera, viewHeight: number) {
  a.time += Math.min(Math.max(dt, 0), 0.05)
  a.wallMaterial.uniforms.uTime!.value = a.time
  if (!a.mist || !a.mistData) return
  const { r, phi, d, side, speed } = a.mistData
  const attr = a.mist.geometry.getAttribute('position') as THREE.BufferAttribute
  const pos = attr.array as Float32Array
  const R = a.radius
  const step = Math.min(Math.max(dt, 0), 0.05)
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
  for (const label of a.labels) label.element.remove()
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
  a.wallMaterial.dispose()
  a.backMaterial.dispose()
  a.coreMaterial?.dispose()
}
