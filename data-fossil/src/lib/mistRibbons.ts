// Guide mist for the surface walk: a few long, thin ribbons of haze that drift over the terrain
// a little above eye level and spiral in toward the next landmark, where they are drawn up into
// its smoke column. Wherever the walker stands, the flow points the way to the mark.
// Puffs close to the lens fade out, so the ribbons never blanket the view.
import * as THREE from 'three'
import { WISP_FRAG_PARS, WISP_VERT_PARS, wispVertMain } from './wispNoise'

const RIBBONS = 7
const SAMPLES = 48
const PARTICLES = 1500

const VERT = /* glsl */ `
  attribute float aS;
  attribute float aSize;
  uniform float uPixelScale;
  varying float vS;
  varying float vNear;
  ${WISP_VERT_PARS}
  void main() {
    vS = aS;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(aSize * uPixelScale / max(0.001, -mv.z), 140.0);
    vNear = smoothstep(0.07, 0.28, -mv.z);
    ${wispVertMain('aSize')}
  }
`

const FRAG = /* glsl */ `
  varying float vS;
  varying float vNear;
  uniform vec3 uTint;
  uniform float uOpacity;
  ${WISP_FRAG_PARS}
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float fade = smoothstep(0.0, 0.12, vS) * (1.0 - smoothstep(0.92, 1.0, vS));
    float edge = (1.0 - smoothstep(0.4, 1.0, r)) * fade * vNear;
    if (edge < 0.01) discard;
    vec2 f = wispField(wispWorld());
    // Pale, cool haze that picks up the landmark's colour as it is drawn into the column.
    vec3 col = mix(vec3(0.9, 0.93, 0.97), uTint, smoothstep(0.7, 1.0, vS) * 0.6);
    col *= 0.6 + 0.35 * f.x + 0.45 * f.y;
    gl_FragColor = vec4(col, f.x * edge * uOpacity);
  }
`

export type MistRibbons = {
  points: THREE.Points
  /** Per ribbon, SAMPLES path points (world) and the local "side" direction at each. */
  path: Float32Array
  side: Float32Array
  ribbon: Uint8Array
  s: Float32Array
  lateral: Float32Array
  lift: Float32Array
  speed: Float32Array
  seed: Float32Array
  pos: Float32Array
  posAttr: THREE.BufferAttribute
  sAttr: THREE.BufferAttribute
  material: THREE.ShaderMaterial
  time: number
  key: string
}

/** Rotate unit vector `n` toward tangent `t` by angle a (both unit, t ⟂ n). */
function tilt(n: THREE.Vector3, t: THREE.Vector3, a: number, out: THREE.Vector3) {
  return out.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)).normalize()
}

/**
 * Build ribbons converging on `markDir` (unit, planet-local == world during the walk).
 * `groundAt(dir)` returns the terrain radius along a direction.
 */
export function createMistRibbons(
  markDir: THREE.Vector3,
  groundAt: (dir: THREE.Vector3) => number,
  tint: string,
  key: string,
): MistRibbons {
  const ref = Math.abs(markDir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)
  const e1 = new THREE.Vector3().crossVectors(ref, markDir).normalize()
  const e2 = new THREE.Vector3().crossVectors(markDir, e1)
  const path = new Float32Array(RIBBONS * SAMPLES * 3)
  const side = new Float32Array(RIBBONS * SAMPLES * 3)
  const dir = new THREE.Vector3()
  const t = new THREE.Vector3()
  const prev = new THREE.Vector3()
  const cur = new THREE.Vector3()
  const fwd = new THREE.Vector3()
  const sd = new THREE.Vector3()
  for (let k = 0; k < RIBBONS; k++) {
    const phi0 = (k / RIBBONS) * Math.PI * 2 + (Math.random() - 0.5) * 0.6
    const d0 = 0.45 + Math.random() * 0.35
    // All ribbons wind the same way, like air feeding a vortex.
    const curl = 1.0 + Math.random() * 0.7
    for (let m = 0; m < SAMPLES; m++) {
      const s = m / (SAMPLES - 1)
      const d = d0 * Math.pow(1 - s, 1.15)
      const phi = phi0 + curl * s
      t.copy(e1).multiplyScalar(Math.cos(phi)).addScaledVector(e2, Math.sin(phi))
      tilt(markDir, t, d, dir)
      const g = groundAt(dir)
      // Drift a little above eye height, then rise into the column at the mark.
      const h = 0.03 + 0.012 * Math.sin(s * 7 + k * 1.3) + Math.pow(Math.max(0, s - 0.82) / 0.18, 2) * 0.12
      cur.copy(dir).multiplyScalar(g + h)
      const o = (k * SAMPLES + m) * 3
      path[o] = cur.x
      path[o + 1] = cur.y
      path[o + 2] = cur.z
      if (m > 0) {
        fwd.copy(cur).sub(prev).normalize()
        sd.crossVectors(fwd, dir).normalize()
        side[o] = sd.x
        side[o + 1] = sd.y
        side[o + 2] = sd.z
        if (m === 1) {
          side[o - 3] = sd.x
          side[o - 2] = sd.y
          side[o - 1] = sd.z
        }
      }
      prev.copy(cur)
    }
  }

  const n = PARTICLES
  const pos = new Float32Array(n * 3)
  const sArr = new Float32Array(n)
  const size = new Float32Array(n)
  const seed = new Float32Array(n)
  const ribbon = new Uint8Array(n)
  const lateral = new Float32Array(n)
  const lift = new Float32Array(n)
  const speed = new Float32Array(n)
  const gauss = () => {
    let u = 0
    while (u === 0) u = Math.random()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random())
  }
  for (let i = 0; i < n; i++) {
    ribbon[i] = i % RIBBONS
    sArr[i] = Math.random()
    lateral[i] = gauss() * 0.35
    lift[i] = gauss() * 0.004
    speed[i] = 0.007 + Math.random() * 0.006
    seed[i] = Math.random()
    size[i] = 0.03 + Math.random() * 0.035
  }
  const geo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)
  const sAttr = new THREE.BufferAttribute(sArr, 1).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('position', posAttr)
  geo.setAttribute('aS', sAttr)
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uPixelScale: { value: 600 },
      uOpacity: { value: 0.5 },
      uWispTime: { value: 0 },
      uWispScale: { value: 20 },
      uTint: { value: new THREE.Color(tint) },
    },
    transparent: true,
    depthWrite: false,
  })
  const points = new THREE.Points(geo, material)
  points.frustumCulled = false
  points.name = 'mistRibbons'
  return { points, path, side, ribbon, s: sArr, lateral, lift, speed, seed, pos, posAttr, sAttr, material, time: 0, key }
}

export function stepMistRibbons(r: MistRibbons, dt: number, camera: THREE.PerspectiveCamera, viewHeight: number) {
  const step = Math.min(Math.max(dt, 0), 0.05)
  r.time += step
  const { path, side, ribbon, s, lateral, lift, speed, seed, pos } = r
  for (let i = 0; i < s.length; i++) {
    // Flow toward the mark, speeding up as the vortex pulls it in.
    let si = s[i]! + step * speed[i]! * (1 + s[i]! * 0.8)
    if (si >= 1) si -= 1
    s[i] = si
    const x = si * (SAMPLES - 1)
    const m0 = Math.min(SAMPLES - 2, Math.floor(x))
    const f = x - m0
    const o0 = (ribbon[i]! * SAMPLES + m0) * 3
    const o1 = o0 + 3
    // Band: narrow and wavy, pinching as it nears the column.
    const width = 0.05 * (1 - si * 0.75)
    const wave = Math.sin(r.time * 0.25 + si * 14 + seed[i]! * 6.28) * 0.012
    const off = lateral[i]! * width + wave
    for (let a = 0; a < 3; a++) {
      const p = path[o0 + a]! + (path[o1 + a]! - path[o0 + a]!) * f
      const sd = side[o0 + a]! + (side[o1 + a]! - side[o0 + a]!) * f
      pos[i * 3 + a] = p + sd * off
    }
    // A slight vertical scatter (along the radial direction).
    const px = pos[i * 3]!
    const py = pos[i * 3 + 1]!
    const pz = pos[i * 3 + 2]!
    const len = Math.hypot(px, py, pz) || 1
    const lf = lift[i]! + Math.sin(r.time * 0.2 + seed[i]! * 9) * 0.003
    pos[i * 3] = px + (px / len) * lf
    pos[i * 3 + 1] = py + (py / len) * lf
    pos[i * 3 + 2] = pz + (pz / len) * lf
  }
  r.posAttr.needsUpdate = true
  r.sAttr.needsUpdate = true
  r.material.uniforms.uWispTime!.value = r.time * 0.5
  r.material.uniforms.uPixelScale!.value =
    viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
}

export function disposeMistRibbons(r: MistRibbons | null | undefined) {
  if (!r) return
  r.points.removeFromParent()
  r.points.geometry.dispose()
  r.material.dispose()
}
