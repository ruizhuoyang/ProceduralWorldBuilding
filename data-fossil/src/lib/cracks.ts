// Cracks: the crust breaks along a Voronoi diagram on the sphere, at two scales.
//  - Rifts: a few big cells. Their borders are the wide, glowing main rifts — and the lines the
//    stone later shatters along (see shatter.ts), so the chunks match the cracks you saw.
//  - Plates: many small cells whose narrow borders split the surface into angular plates
//    between the rifts (cracked lava-crust / dried-mud look).
// Both are seeded by the stone's digits, so the same fossil always cracks the same way.
import * as THREE from 'three'

export const RIFT_MAX = 16
export const PLATE_MAX = 80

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

/** Evenly spread centres (Fibonacci sphere) nudged at random: mixed sizes, no slivers. */
function spreadCentres(n: number, jitter: number, rand: () => number): THREE.Vector3[] {
  const golden = Math.PI * (3 - Math.sqrt(5))
  const spin = rand() * Math.PI * 2
  const pts: THREE.Vector3[] = []
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const th = golden * i + spin
    const p = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r)
    p.add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(jitter)).normalize()
    pts.push(p)
  }
  return pts
}

/** Big cells: their borders are the main rifts and the shatter lines. */
export function buildRiftCentres(seed: number): THREE.Vector3[] {
  const rand = rng((seed ^ 0x27d4eb2f) >>> 0)
  return spreadCentres(9 + Math.floor(rand() * 5), 0.55, rand).slice(0, RIFT_MAX)
}

/** Small cells: the plate net between the rifts. */
export function buildPlateCentres(seed: number): THREE.Vector3[] {
  const rand = rng((seed ^ 0x165667b1) >>> 0)
  return spreadCentres(58 + Math.floor(rand() * 18), 0.5, rand).slice(0, PLATE_MAX)
}

/** Index of the nearest centre (the Voronoi cell a direction falls in). */
export function nearestCentre(dir: THREE.Vector3, centres: THREE.Vector3[]): number {
  let best = 0
  let bestD = Number.POSITIVE_INFINITY
  for (let i = 0; i < centres.length; i++) {
    const d = dir.distanceToSquared(centres[i]!)
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  return best
}
