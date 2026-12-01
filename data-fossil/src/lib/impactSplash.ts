// Planet collision as a meteor impact: a white-hot flash at the contact point, a fireball that
// blooms and cools into dark smoke, molten sparks sprayed out in a cone, chunks of crust thrown
// up — glowing at first, cooling to rock — that arc back under the survivor's gravity, and a ring
// of ejecta sliding across the surface. World space, so it lives on after the merge commits.
import * as THREE from 'three'

export type ImpactSplash = {
  group: THREE.Group
  /** Body the splash rides along with (the survivor); the caller moves the group each frame. */
  followId?: string
  time: number
  duration: number
  center: THREE.Vector3
  normal: THREE.Vector3
  radius: number
  rocks: THREE.InstancedMesh
  rockMat: THREE.MeshStandardMaterial
  rockPos: Float32Array
  rockVel: Float32Array
  rockSpin: Float32Array
  rockAxis: Float32Array
  rockSize: Float32Array
  sparks: Particles
  fire: Particles
  smoke: Particles
  ring: Particles
  flash: THREE.Sprite
  light: THREE.PointLight
}

type Particles = {
  points: THREE.Points
  pos: Float32Array
  vel: Float32Array
  life: Float32Array
  maxLife: Float32Array
  size: Float32Array
  heat: Float32Array
  drag: number
  gravity: number
  growth: number
  attrPos: THREE.BufferAttribute
  attrLife: THREE.BufferAttribute
  attrSize: THREE.BufferAttribute
  material: THREE.ShaderMaterial
}

const PVERT = /* glsl */ `
  attribute float aLife;
  attribute float aSize;
  attribute float aHeat;
  uniform float uPixelScale;
  varying float vLife;
  varying float vHeat;
  void main() {
    vLife = aLife;
    vHeat = aHeat;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aLife <= 0.0 ? 0.0 : min(aSize * uPixelScale / max(0.001, -mv.z), 160.0);
  }
`

/** mode 0 = hot additive (sparks, fire), 1 = smoke (normal blending, darkens). */
const PFRAG = /* glsl */ `
  varying float vLife;
  varying float vHeat;
  uniform float uMode;
  uniform float uOpacity;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0 || vLife <= 0.0) discard;
    // vLife: 1 at birth → 0 at death. Heat cools white → yellow → orange → deep red.
    float h = clamp(vLife * vHeat, 0.0, 1.0);
    vec3 hot = mix(vec3(0.55, 0.08, 0.02), vec3(1.0, 0.42, 0.08), smoothstep(0.0, 0.45, h));
    hot = mix(hot, vec3(1.0, 0.86, 0.5), smoothstep(0.45, 0.8, h));
    hot = mix(hot, vec3(1.0, 0.98, 0.92), smoothstep(0.8, 1.0, h));
    if (uMode < 0.5) {
      float core = exp(-r2 * 5.0);
      gl_FragColor = vec4(hot * core * uOpacity * smoothstep(0.0, 0.2, vLife), 1.0);
    } else {
      float soft = exp(-r2 * 2.6);
      vec3 smoke = mix(vec3(0.34, 0.3, 0.27), hot * 0.7, smoothstep(0.55, 1.0, vLife) * 0.6);
      gl_FragColor = vec4(smoke, soft * uOpacity * smoothstep(0.0, 0.35, vLife) * (1.0 - smoothstep(0.85, 1.0, vLife)));
    }
  }
`

function makeParticles(n: number, mode: 0 | 1, opacity: number, drag: number, gravity: number, growth: number): Particles {
  const pos = new Float32Array(n * 3)
  const vel = new Float32Array(n * 3)
  const life = new Float32Array(n)
  const maxLife = new Float32Array(n)
  const size = new Float32Array(n)
  const heat = new Float32Array(n)
  const geo = new THREE.BufferGeometry()
  const attrPos = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)
  const lifeN = new Float32Array(n)
  const attrLife = new THREE.BufferAttribute(lifeN, 1).setUsage(THREE.DynamicDrawUsage)
  const attrSize = new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('position', attrPos)
  geo.setAttribute('aLife', attrLife)
  geo.setAttribute('aSize', attrSize)
  geo.setAttribute('aHeat', new THREE.BufferAttribute(heat, 1))
  const material = new THREE.ShaderMaterial({
    vertexShader: PVERT,
    fragmentShader: PFRAG,
    uniforms: { uPixelScale: { value: 600 }, uMode: { value: mode }, uOpacity: { value: opacity } },
    transparent: true,
    depthWrite: false,
    blending: mode === 0 ? THREE.AdditiveBlending : THREE.NormalBlending,
  })
  const points = new THREE.Points(geo, material)
  points.frustumCulled = false
  return { points, pos, vel, life, maxLife, size, heat, drag, gravity, growth, attrPos, attrLife, attrSize, material }
}

const _t1 = new THREE.Vector3()
const _t2 = new THREE.Vector3()
const _d = new THREE.Vector3()

function frame(n: THREE.Vector3) {
  _t1.set(0, 1, 0)
  if (Math.abs(n.y) > 0.9) _t1.set(1, 0, 0)
  _t1.cross(n).normalize()
  _t2.crossVectors(n, _t1)
}

/** Random direction inside a cone of half-angle `spread` around unit `n`. */
function coneDir(n: THREE.Vector3, spread: number, out: THREE.Vector3) {
  const a = Math.random() * Math.PI * 2
  const c = 1 - Math.random() * (1 - Math.cos(spread))
  const s = Math.sqrt(Math.max(0, 1 - c * c))
  return out.copy(n).multiplyScalar(c).addScaledVector(_t1, Math.cos(a) * s).addScaledVector(_t2, Math.sin(a) * s).normalize()
}

function makeFlashTexture(): THREE.Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,245,1)')
  grad.addColorStop(0.2, 'rgba(255,230,170,0.9)')
  grad.addColorStop(0.5, 'rgba(255,140,50,0.35)')
  grad.addColorStop(1, 'rgba(255,80,20,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * @param contact  impact point (world)
 * @param center   survivor centre (world) — its gravity pulls the ejecta back
 * @param radius   survivor world radius
 * @param rockColor crust colour for the thrown chunks
 */
export function createImpactSplash(
  contact: THREE.Vector3,
  center: THREE.Vector3,
  radius: number,
  rockColor: string,
): ImpactSplash {
  const R = Math.max(0.05, radius)
  const group = new THREE.Group()
  group.name = 'impactSplash'
  const normal = contact.clone().sub(center)
  if (normal.lengthSq() < 1e-8) normal.set(0, 1, 0)
  normal.normalize()
  frame(normal)

  // ── Flash + light ──
  const flash = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeFlashTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  flash.position.copy(contact)
  group.add(flash)
  const light = new THREE.PointLight(0xffb070, 0, R * 14, 2)
  light.position.copy(contact).addScaledVector(normal, R * 0.3)
  group.add(light)

  // ── Rock chunks ──
  const ROCKS = 56
  const rockGeo = new THREE.IcosahedronGeometry(1, 0)
  const rp = rockGeo.getAttribute('position')
  for (let i = 0; i < rp.count; i++) {
    const k = 0.7 + Math.random() * 0.6
    rp.setXYZ(i, rp.getX(i) * k, rp.getY(i) * (0.6 + Math.random() * 0.5), rp.getZ(i) * k)
  }
  rockGeo.computeVertexNormals()
  const rockMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(rockColor).multiplyScalar(0.45),
    roughness: 0.95,
    metalness: 0,
    emissive: new THREE.Color(1.0, 0.42, 0.1),
    emissiveIntensity: 1.6,
    flatShading: true,
  })
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, ROCKS)
  rocks.frustumCulled = false
  group.add(rocks)
  const rockPos = new Float32Array(ROCKS * 3)
  const rockVel = new Float32Array(ROCKS * 3)
  const rockSpin = new Float32Array(ROCKS)
  const rockAxis = new Float32Array(ROCKS * 3)
  const rockSize = new Float32Array(ROCKS)
  for (let i = 0; i < ROCKS; i++) {
    coneDir(normal, 1.0, _d)
    const sp = R * (0.8 + Math.random() * 2.4)
    rockPos.set([contact.x, contact.y, contact.z], i * 3)
    rockVel.set([_d.x * sp, _d.y * sp, _d.z * sp], i * 3)
    rockSpin[i] = (Math.random() - 0.5) * 9
    const ax = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()
    rockAxis.set([ax.x, ax.y, ax.z], i * 3)
    rockSize[i] = R * (0.025 + Math.pow(Math.random(), 2.2) * 0.09)
  }

  // ── Particle layers ──
  const sparks = makeParticles(1400, 0, 1.0, 1.4, 1.0, 0)
  const fire = makeParticles(420, 0, 0.55, 2.6, 0.15, 1.6)
  const smoke = makeParticles(360, 1, 0.38, 1.8, 0.05, 2.2)
  const ring = makeParticles(700, 0, 0.6, 2.2, 0.2, 0.6)
  const seed = (p: Particles, i: number, dir: THREE.Vector3, speed: number, life: number, size: number, heat: number) => {
    p.pos.set([contact.x, contact.y, contact.z], i * 3)
    p.vel.set([dir.x * speed, dir.y * speed, dir.z * speed], i * 3)
    p.life[i] = life
    p.maxLife[i] = life
    p.size[i] = size
    p.heat[i] = heat
  }
  for (let i = 0; i < sparks.life.length; i++) {
    coneDir(normal, 0.75, _d)
    seed(sparks, i, _d, R * (1.5 + Math.random() * 4.5), 0.6 + Math.random() * 1.4, R * (0.012 + Math.random() * 0.03), 1.1)
  }
  for (let i = 0; i < fire.life.length; i++) {
    coneDir(normal, 1.2, _d)
    seed(fire, i, _d, R * (0.4 + Math.random() * 1.4), 0.7 + Math.random() * 1.0, R * (0.12 + Math.random() * 0.22), 1.0)
  }
  for (let i = 0; i < smoke.life.length; i++) {
    coneDir(normal, 1.25, _d)
    seed(smoke, i, _d, R * (0.3 + Math.random() * 1.0), 2.2 + Math.random() * 1.8, R * (0.15 + Math.random() * 0.25), 0.8)
  }
  for (let i = 0; i < ring.life.length; i++) {
    // Ejecta curtain sliding out along the surface around the crater.
    const a = Math.random() * Math.PI * 2
    _d.copy(_t1).multiplyScalar(Math.cos(a)).addScaledVector(_t2, Math.sin(a)).addScaledVector(normal, 0.15 + Math.random() * 0.25).normalize()
    seed(ring, i, _d, R * (0.8 + Math.random() * 1.2), 0.9 + Math.random() * 0.9, R * (0.03 + Math.random() * 0.05), 0.75)
  }
  // Draw order: smoke behind, then fire, sparks and ring on top (all depth-tested, no depth write).
  smoke.points.renderOrder = 10
  fire.points.renderOrder = 11
  ring.points.renderOrder = 12
  sparks.points.renderOrder = 13
  group.add(smoke.points, fire.points, ring.points, sparks.points)

  return {
    group,
    time: 0,
    duration: 4.5,
    center: center.clone(),
    normal,
    radius: R,
    rocks,
    rockMat,
    rockPos,
    rockVel,
    rockSpin,
    rockAxis,
    rockSize,
    sparks,
    fire,
    smoke,
    ring,
    flash,
    light,
  }
}

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _s = new THREE.Vector3()
const _p = new THREE.Vector3()
const _ax = new THREE.Vector3()

function stepParticles(p: Particles, dt: number, center: THREE.Vector3, R: number) {
  const n = p.life.length
  const drag = Math.exp(-p.drag * dt)
  const lifeN = p.attrLife.array as Float32Array
  for (let i = 0; i < n; i++) {
    if (p.life[i]! <= 0) {
      lifeN[i] = 0
      continue
    }
    p.life[i] = p.life[i]! - dt
    const i3 = i * 3
    // Gravity toward the survivor (weak; scaled to its size).
    _p.set(center.x - p.pos[i3]!, center.y - p.pos[i3 + 1]!, center.z - p.pos[i3 + 2]!)
    const d2 = Math.max(_p.lengthSq(), R * R)
    _p.normalize().multiplyScalar((p.gravity * R * R * 2.2) / d2)
    for (let a = 0; a < 3; a++) {
      p.vel[i3 + a] = p.vel[i3 + a]! * drag + _p.getComponent(a) * dt
      p.pos[i3 + a] = p.pos[i3 + a]! + p.vel[i3 + a]! * dt
    }
    lifeN[i] = Math.max(0, p.life[i]! / p.maxLife[i]!)
    if (p.growth > 0) p.size[i] = p.size[i]! * (1 + p.growth * dt * 0.5)
  }
  p.attrPos.needsUpdate = true
  p.attrLife.needsUpdate = true
  p.attrSize.needsUpdate = true
}

/** Advance; returns true when the splash has fully died away. */
export function stepImpactSplash(s: ImpactSplash, dt: number, camera: THREE.PerspectiveCamera, viewHeight: number) {
  const step = Math.min(Math.max(dt, 0), 0.05)
  s.time += step
  const t = s.time
  const R = s.radius

  // Flash: a hard white pop, then a fast falloff; the light follows it.
  const pop = t < 0.08 ? t / 0.08 : Math.exp(-(t - 0.08) * 5)
  s.flash.scale.setScalar(R * (1.2 + pop * 5.5))
  s.flash.material.opacity = pop
  s.light.intensity = pop * 6

  // Rocks: ballistic under the survivor's pull, tumbling; glow cools over ~1.5 s.
  const n = s.rockSize.length
  for (let i = 0; i < n; i++) {
    const i3 = i * 3
    _p.set(s.center.x - s.rockPos[i3]!, s.center.y - s.rockPos[i3 + 1]!, s.center.z - s.rockPos[i3 + 2]!)
    const d2 = Math.max(_p.lengthSq(), R * R)
    const dist = Math.sqrt(d2)
    _p.normalize().multiplyScalar((R * R * 3.0) / d2)
    for (let a = 0; a < 3; a++) {
      s.rockVel[i3 + a] = s.rockVel[i3 + a]! * Math.exp(-0.25 * step) + _p.getComponent(a) * step
      s.rockPos[i3 + a] = s.rockPos[i3 + a]! + s.rockVel[i3 + a]! * step
    }
    // Chunks that fall back onto the surface stop there and settle.
    const landed = dist < R * 0.98
    if (landed) {
      const k = (R * 0.98) / Math.max(dist, 1e-6)
      for (let a = 0; a < 3; a++) {
        const c = s.center.getComponent(a)
        s.rockPos[i3 + a] = c + (s.rockPos[i3 + a]! - c) * k
        s.rockVel[i3 + a] = 0
      }
    }
    _ax.set(s.rockAxis[i3]!, s.rockAxis[i3 + 1]!, s.rockAxis[i3 + 2]!)
    _q.setFromAxisAngle(_ax, s.rockSpin[i]! * t)
    const fade = 1 - THREE.MathUtils.smoothstep(t, s.duration * 0.6, s.duration)
    _s.setScalar(s.rockSize[i]! * fade * (landed ? 0.6 : 1))
    _m.compose(_p.set(s.rockPos[i3]!, s.rockPos[i3 + 1]!, s.rockPos[i3 + 2]!), _q, _s)
    s.rocks.setMatrixAt(i, _m)
  }
  s.rocks.instanceMatrix.needsUpdate = true
  s.rockMat.emissiveIntensity = 1.6 * Math.exp(-t * 1.3)

  stepParticles(s.sparks, step, s.center, R)
  stepParticles(s.fire, step, s.center, R)
  stepParticles(s.smoke, step, s.center, R)
  stepParticles(s.ring, step, s.center, R)
  const px = viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
  for (const p of [s.sparks, s.fire, s.smoke, s.ring]) p.material.uniforms.uPixelScale!.value = px
  return t >= s.duration
}

export function disposeImpactSplash(s: ImpactSplash | null | undefined) {
  if (!s) return
  s.group.removeFromParent()
  s.rocks.geometry.dispose()
  s.rockMat.dispose()
  s.rocks.dispose()
  for (const p of [s.sparks, s.fire, s.smoke, s.ring]) {
    p.points.geometry.dispose()
    p.material.dispose()
  }
  s.flash.material.map?.dispose()
  s.flash.material.dispose()
}
