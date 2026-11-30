// Ice-shell landforms for Ice planets (Europa / snowball-Earth style).
//
// Formation: tidal flexing cracks a frozen shell into plates. Along each crack the plates grind,
// leaving a narrow crevasse flanked by raised pressure ridges. On the exposed surface, sunlight
// sublimates ice unevenly into sharp spikes (penitentes). The plate layout is a seeded spherical
// Voronoi diagram; the same plate centres go to the shader so crack lines stay pixel-sharp.
import { createFbm3D } from './noise3d'

export const ICE_PLATE_COUNT = 16

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Seeded plate centres: a jittered Fibonacci sphere, so plates are irregular but evenly sized. */
export function buildIcePlates(seed: number, count = ICE_PLATE_COUNT): Array<[number, number, number]> {
  const rand = mulberry32((seed ^ 0x1ce5eed) >>> 0 || 1)
  const golden = Math.PI * (3 - Math.sqrt(5))
  const out: Array<[number, number, number]> = []
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2 + (rand() - 0.5) * 0.18
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i + (rand() - 0.5) * 0.9
    const x = Math.cos(theta) * r
    const z = Math.sin(theta) * r
    const len = Math.hypot(x, y, z) || 1
    out.push([x / len, y / len, z / len])
  }
  return out
}

/** Angular distance to the nearest plate boundary (F2 − F1 on the unit sphere), radians. */
export function plateGap(dx: number, dy: number, dz: number, plates: Array<[number, number, number]>): number {
  let d1 = -2
  let d2 = -2
  for (const p of plates) {
    const d = dx * p[0] + dy * p[1] + dz * p[2]
    if (d > d1) {
      d2 = d1
      d1 = d
    } else if (d > d2) {
      d2 = d
    }
  }
  return Math.acos(Math.max(-1, Math.min(1, d2))) - Math.acos(Math.max(-1, Math.min(1, d1)))
}

/** Radial relief from cracks, pressure ridges and penitente spikes at one unit direction. */
export function createIceRelief(seed: number) {
  const plates = buildIcePlates(seed)
  const ridgeFbm = createFbm3D((seed ^ 0x9e3779b9) >>> 0 || 1, 5, 0.5)
  const scarpFbm = createFbm3D((seed ^ 0x51ed270b) >>> 0 || 1, 3, 0.5)
  return (dx: number, dy: number, dz: number): number => {
    const gap = plateGap(dx, dy, dz, plates)
    // Kept wider than the mesh spacing (~0.06 rad) so they never alias into a sawtooth;
    // the shader draws the crack itself pixel-sharp from the same plate centres.
    const ridge = 0.035 * Math.exp(-((gap / 0.11) ** 2))
    const crevasse = -0.04 * Math.exp(-((gap / 0.06) ** 2))
    const interior = Math.min(1, gap / 0.12)
    // Snow-mountain ridges: ridged noise gives sharp crests with soft, snow-filled valleys.
    const n = ridgeFbm(dx * 4.2, dy * 4.2, dz * 4.2)
    const crestLine = Math.pow(Math.max(0, 1 - Math.abs(n * 2)), 2.6)
    // Terraced scarps: wind-cut steps — flat benches broken by short steep faces.
    const e = (scarpFbm(dx * 2.1, dy * 2.1, dz * 2.1) + 0.5) * 4
    const step = Math.floor(e) + Math.pow(Math.min(1, Math.max(0, (e - Math.floor(e) - 0.72) / 0.28)), 1.5)
    return ridge + crevasse + (crestLine * 0.08 + step * 0.017) * interior
  }
}
