// The stone breaks apart along its rifts.
//
// Every triangle of the stone mesh goes to the rift cell its centre falls in (the same Voronoi
// cells the crack shader draws), so each chunk is exactly a piece of the surface you saw crack.
// A chunk is closed into a solid wedge: its open border is joined down to a point deep inside
// the stone, and those inner walls are dark rock that glows hotter toward the core. Chunks
// then drift outward and tumble, with a spray of small debris; reversing pulls them back.
import * as THREE from 'three'
import { nearestCentre } from './cracks'

type Chunk = {
  group: THREE.Group
  /** Where the chunk sits when the stone is whole (its pivot). */
  home: THREE.Vector3
  dir: THREE.Vector3
  dist: number
  axis: THREE.Vector3
  spin: number
  bob: number
}

export type Shatter = {
  group: THREE.Group
  chunks: Chunk[]
  pebbles: THREE.InstancedMesh
  pebbleData: { home: THREE.Vector3; dir: THREE.Vector3; dist: number; axis: THREE.Vector3; spin: number; size: number }[]
  wallMat: THREE.MeshStandardMaterial
  outerMat: THREE.Material
  geometries: THREE.BufferGeometry[]
  /** 0 = whole, 1 = fully scattered. */
  amount: number
  target: 0 | 1
  time: number
  /** The rock geometry this was cut from (a rebuild invalidates it). */
  source: THREE.BufferGeometry
}

function rng(seed: number) {
  let a = seed >>> 0 || 1
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Inner walls: dark broken rock at the surface, molten toward the core. */
function createWallMaterial() {
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    metalness: 0,
    side: THREE.DoubleSide,
  })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aHeat;\nvarying float vHeat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHeat = aHeat;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vHeat;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // Molten toward the core: deep red where cooler, orange where hottest.
        float hh = smoothstep(0.3, 1.0, vHeat);
        float glow = hh * hh;
        totalEmissiveRadiance += mix(vec3(0.42, 0.045, 0.012), vec3(1.0, 0.3, 0.05), glow) * glow * 0.42;`,
      )
  }
  return mat
}

export function createShatter(
  source: THREE.BufferGeometry,
  outerMat: THREE.Material,
  rifts: THREE.Vector3[],
  seed: number,
): Shatter | null {
  const pos = source.attributes.position as THREE.BufferAttribute | undefined
  const nrm = source.attributes.normal as THREE.BufferAttribute | undefined
  const uv = source.attributes.uv as THREE.BufferAttribute | undefined
  if (!pos || !nrm || rifts.length < 2) return null
  const index = source.index
  const triCount = index ? index.count / 3 : pos.count / 3
  const vid = (t: number, k: number) => (index ? index.getX(t * 3 + k) : t * 3 + k)

  // Sort triangles into rift cells.
  const cells: number[][] = rifts.map(() => [])
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  let radiusSum = 0
  for (let t = 0; t < triCount; t++) {
    a.fromBufferAttribute(pos, vid(t, 0))
    b.fromBufferAttribute(pos, vid(t, 1))
    c.fromBufferAttribute(pos, vid(t, 2))
    const centre = a.clone().add(b).add(c).divideScalar(3)
    radiusSum += centre.length()
    cells[nearestCentre(centre.normalize(), rifts)]!.push(t)
  }
  const meanR = radiusSum / Math.max(1, triCount)

  const rand = rng((seed ^ 0x9e3779b9) >>> 0)
  const group = new THREE.Group()
  group.name = 'shatter'
  const wallMat = createWallMaterial()
  const geometries: THREE.BufferGeometry[] = []
  const chunks: Chunk[] = []
  const borderMids: THREE.Vector3[] = []

  cells.forEach((tris) => {
    if (tris.length === 0) return
    // Outer surface: copy the triangles as they are (same shader as the whole stone).
    const oPos: number[] = []
    const oNrm: number[] = []
    const oUv: number[] = []
    // Border edges = edges used by only one triangle of this chunk (keyed by vertex id).
    const edges = new Map<string, { a: number; b: number; n: number }>()
    const centre = new THREE.Vector3()
    for (const t of tris) {
      for (let k = 0; k < 3; k++) {
        const v = vid(t, k)
        oPos.push(pos.getX(v), pos.getY(v), pos.getZ(v))
        oNrm.push(nrm.getX(v), nrm.getY(v), nrm.getZ(v))
        if (uv) oUv.push(uv.getX(v), uv.getY(v))
        centre.x += pos.getX(v)
        centre.y += pos.getY(v)
        centre.z += pos.getZ(v)
        const v2 = vid(t, (k + 1) % 3)
        const key = v < v2 ? `${v}_${v2}` : `${v2}_${v}`
        const e = edges.get(key)
        if (e) e.n += 1
        else edges.set(key, { a: v, b: v2, n: 1 })
      }
    }
    centre.divideScalar(tris.length * 3)
    const dir = centre.clone().normalize()
    // A slab of crust: the outer surface, a smaller copy of it further in (the underside),
    // and straight walls joining their borders. `depth` = how far in the underside sits.
    const depth = 0.5 + rand() * 0.14
    const home = centre.clone().multiplyScalar(0.5 + depth * 0.5)
    const inner = (v: THREE.Vector3) => v.clone().multiplyScalar(depth)

    // Heat: 0 at the surface, rising down the walls, 1 on the molten underside.
    const wPos: number[] = []
    const wCol: number[] = []
    const wHeat: number[] = []
    const wNrm: number[] = []
    const _n = new THREE.Vector3()
    // Smooth normals: walls face sideways out of the chunk (away from its axis), the underside
    // faces the core. Per-edge face normals made the jagged border read as pleats.
    const pushV = (v: THREE.Vector3, h: number, shade: number, under = false) => {
      wPos.push(v.x, v.y, v.z)
      wHeat.push(h)
      wCol.push(shade * 1.1, shade * 0.96, shade * 0.86)
      if (under) _n.copy(dir).negate()
      else {
        _n.copy(v).addScaledVector(dir, -v.dot(dir))
        if (_n.lengthSq() < 1e-8) _n.copy(dir)
        _n.normalize()
      }
      wNrm.push(_n.x, _n.y, _n.z)
    }
    const mid = new THREE.Vector3()
    const nTri = new THREE.Vector3()
    for (const e of edges.values()) {
      if (e.n !== 1) continue
      a.fromBufferAttribute(pos, e.a)
      b.fromBufferAttribute(pos, e.b)
      mid.copy(a).add(b).multiplyScalar(0.5)
      if (rand() < 0.35) borderMids.push(mid.clone())
      const ai = inner(a)
      const bi = inner(b)
      // Face the wall away from the chunk's own body.
      nTri.subVectors(b, a).cross(c.subVectors(ai, a))
      const flip = nTri.dot(mid.clone().sub(home)) < 0
      const [p0, p1, q0, q1] = flip ? [b, a, bi, ai] : [a, b, ai, bi]
      const shade = 0.12
      pushV(p0, 0, shade)
      pushV(p1, 0, shade)
      pushV(q1, 0.55, shade * 0.8)
      pushV(p0, 0, shade)
      pushV(q1, 0.55, shade * 0.8)
      pushV(q0, 0.55, shade * 0.8)
    }
    // Underside: the outer triangles pulled in and turned to face inward.
    for (let i = 0; i < oPos.length; i += 9) {
      const v0 = inner(new THREE.Vector3(oPos[i]!, oPos[i + 1]!, oPos[i + 2]!))
      const v1 = inner(new THREE.Vector3(oPos[i + 3]!, oPos[i + 4]!, oPos[i + 5]!))
      const v2 = inner(new THREE.Vector3(oPos[i + 6]!, oPos[i + 7]!, oPos[i + 8]!))
      // Mottled melt that varies smoothly over the underside (cooler crusted patches, hot veins).
      const heatAt = (v: THREE.Vector3) => {
        const k = 1 / Math.max(meanR, 1e-3)
        const w =
          Math.sin(v.x * k * 9.1 + 1.3) * Math.sin(v.y * k * 7.7 + 0.4) +
          Math.sin(v.z * k * 11.3 + 2.1) * Math.sin(v.x * k * 5.3 - 0.7)
        return 0.62 + 0.38 * (0.5 + 0.25 * w)
      }
      pushV(v0, heatAt(v0), 0.08, true)
      pushV(v2, heatAt(v2), 0.08, true)
      pushV(v1, heatAt(v1), 0.08, true)
    }

    const outer = new THREE.BufferGeometry()
    outer.setAttribute('position', new THREE.Float32BufferAttribute(oPos, 3))
    outer.setAttribute('normal', new THREE.Float32BufferAttribute(oNrm, 3))
    if (uv) outer.setAttribute('uv', new THREE.Float32BufferAttribute(oUv, 2))
    const walls = new THREE.BufferGeometry()
    walls.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3))
    walls.setAttribute('color', new THREE.Float32BufferAttribute(wCol, 3))
    walls.setAttribute('aHeat', new THREE.Float32BufferAttribute(wHeat, 1))
    walls.setAttribute('normal', new THREE.Float32BufferAttribute(wNrm, 3))
    geometries.push(outer, walls)

    // The stone shader colours by object-space position, so the pieces keep the stone's own
    // coordinates; the chunk group sits at `home` and the meshes are shifted back by -home,
    // which makes the chunk tumble about its own centre with its texture unchanged.
    const g = new THREE.Group()
    const outerMesh = new THREE.Mesh(outer, outerMat)
    outerMesh.position.copy(home).negate()
    const wallMesh = new THREE.Mesh(walls, wallMat)
    wallMesh.position.copy(home).negate()
    g.add(outerMesh, wallMesh)
    g.position.copy(home)
    group.add(g)
    chunks.push({
      group: g,
      home,
      dir,
      // Pieces separate clearly but stay together as a broken sphere.
      dist: meanR * (0.22 + rand() * 0.38),
      axis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
      spin: (rand() - 0.5) * 0.9,
      bob: rand() * Math.PI * 2,
    })
  })

  // Small debris thrown out of the rifts.
  const pebbleGeo = new THREE.DodecahedronGeometry(1, 0)
  {
    const pp = pebbleGeo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pp.count; i++) {
      const k = 0.65 + rand() * 0.6
      pp.setXYZ(i, pp.getX(i) * k * 1.25, pp.getY(i) * k * 0.7, pp.getZ(i) * k)
    }
    pebbleGeo.computeVertexNormals()
  }
  geometries.push(pebbleGeo)
  const pebbleMat = wallMat
  const nPebbles = Math.min(110, Math.max(30, borderMids.length))
  const pebbles = new THREE.InstancedMesh(pebbleGeo, pebbleMat, nPebbles)
  pebbleGeo.setAttribute('aHeat', new THREE.Float32BufferAttribute(new Array(pebbleGeo.attributes.position!.count).fill(0.3), 1))
  pebbleGeo.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(new Array(pebbleGeo.attributes.position!.count * 3).fill(0.12), 3),
  )
  const pebbleData: Shatter['pebbleData'] = []
  for (let i = 0; i < nPebbles; i++) {
    const home = (borderMids[Math.floor(rand() * borderMids.length)] ?? new THREE.Vector3(0, meanR, 0)).clone()
    pebbleData.push({
      home,
      dir: home
        .clone()
        .normalize()
        .add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.6))
        .normalize(),
      dist: meanR * (0.45 + rand() * 0.9),
      axis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
      spin: (rand() - 0.5) * 6,
      size: meanR * (0.01 + Math.pow(rand(), 2.4) * 0.04),
    })
  }
  pebbles.frustumCulled = false
  group.add(pebbles)

  const s: Shatter = {
    group,
    chunks,
    pebbles,
    pebbleData,
    wallMat,
    outerMat,
    geometries,
    amount: 0,
    target: 1,
    time: 0,
    source,
  }
  stepShatter(s, 0)
  return s
}

const _q = new THREE.Quaternion()
const _m = new THREE.Matrix4()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()

/** Advance the break-up (target 1) or the reassembly (target 0). Returns true when whole again. */
export function stepShatter(s: Shatter, dt: number): boolean {
  const step = Math.min(Math.max(dt, 0), 0.05)
  s.time += step
  // Out: ~3 s, a slow start (cracks gaping) then flying apart. Back: ~1.8 s.
  if (s.target === 1) s.amount = Math.min(1, s.amount + step / 3.2)
  else s.amount = Math.max(0, s.amount - step / 1.8)
  const u = s.amount
  // Gape first (small), then the real separation.
  const e = u < 0.18 ? (u / 0.18) * 0.04 : 0.04 + 0.96 * (1 - Math.pow(1 - (u - 0.18) / 0.82, 3))
  for (const ch of s.chunks) {
    const float = Math.sin(s.time * 0.6 + ch.bob) * 0.03 * e
    ch.group.position.copy(ch.home).addScaledVector(ch.dir, ch.dist * e + float)
    ch.group.quaternion.setFromAxisAngle(ch.axis, ch.spin * e + s.time * 0.04 * e * Math.sign(ch.spin))
  }
  const pe = Math.max(0, (u - 0.15) / 0.85)
  const pEase = 1 - Math.pow(1 - pe, 2)
  s.pebbleData.forEach((p, i) => {
    _p.copy(p.home).addScaledVector(p.dir, p.dist * pEase)
    _q.setFromAxisAngle(p.axis, p.spin * pEase + s.time * 0.3 * pEase)
    _s.setScalar(p.size * Math.min(1, pe * 4))
    _m.compose(_p, _q, _s)
    s.pebbles.setMatrixAt(i, _m)
  })
  s.pebbles.instanceMatrix.needsUpdate = true
  return s.target === 0 && s.amount <= 0
}

export function disposeShatter(s: Shatter | null | undefined) {
  if (!s) return
  s.group.removeFromParent()
  for (const g of s.geometries) g.dispose()
  s.wallMat.dispose()
  s.pebbles.dispose()
}
