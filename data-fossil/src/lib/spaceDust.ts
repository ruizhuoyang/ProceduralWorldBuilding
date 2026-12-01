// Near-field stars for the single-planet view: fine points scattered through the space around
// the stone, from just beyond it out to a few dozen units, drifting very slowly. Orbiting the
// camera moves the near ones faster than the far ones (parallax), so the planet sits *in* space
// rather than in front of a painted backdrop — the depth the stellar system gets from its scale.
import * as THREE from 'three'

const VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelScale;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float dist = max(0.001, -mv.z);
    float px = aSize * uPixelScale / dist;
    float a = 1.0;
    // Keep distant stars a crisp pixel that fades instead of a shimmering sub-pixel speck.
    if (px < 1.2) { a = px / 1.2; px = 1.2; }
    px = min(px, 4.5);
    float tw = 0.75 + 0.25 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 50.0);
    vAlpha = a * tw;
    // Mostly white, a few warm and cool stars.
    vColor = aSeed < 0.12 ? vec3(1.0, 0.82, 0.6) : (aSeed > 0.9 ? vec3(0.72, 0.84, 1.0) : vec3(0.95, 0.95, 1.0));
    gl_PointSize = px;
  }
`

const FRAG = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  uniform float uOpacity;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;
    float core = exp(-r2 * 4.5);
    gl_FragColor = vec4(vColor, core * vAlpha * uOpacity);
  }
`

export type SpaceDust = {
  points: THREE.Points
  material: THREE.ShaderMaterial
  time: number
}

export function createSpaceDust(count = 3200): SpaceDust {
  const pos = new Float32Array(count * 3)
  const size = new Float32Array(count)
  const seed = new Float32Array(count)
  const v = new THREE.Vector3()
  for (let i = 0; i < count; i++) {
    // Denser near the planet, thinning out with distance (r from 2.2 to ~38).
    const r = 2.2 + Math.pow(Math.random(), 1.8) * 36
    v.randomDirection().multiplyScalar(r)
    pos.set([v.x, v.y, v.z], i * 3)
    size[i] = 0.006 + Math.pow(Math.random(), 3) * 0.03
    seed[i] = Math.random()
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uTime: { value: 0 }, uPixelScale: { value: 600 }, uOpacity: { value: 0.9 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const points = new THREE.Points(geo, material)
  points.frustumCulled = false
  points.name = 'spaceDust'
  return { points, material, time: 0 }
}

export function stepSpaceDust(d: SpaceDust, dt: number, camera: THREE.PerspectiveCamera, viewHeight: number) {
  const step = Math.min(Math.max(dt, 0), 0.05)
  d.time += step
  // The whole field drifts very slowly, so the stars float even with the camera still.
  d.points.rotation.y += step * 0.006
  d.points.rotation.x = Math.sin(d.time * 0.03) * 0.04
  d.material.uniforms.uTime!.value = d.time
  d.material.uniforms.uPixelScale!.value = viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
}

export function disposeSpaceDust(d: SpaceDust | null | undefined) {
  if (!d) return
  d.points.removeFromParent()
  d.points.geometry.dispose()
  d.material.dispose()
}
