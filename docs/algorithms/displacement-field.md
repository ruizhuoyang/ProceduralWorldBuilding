# Displacement field

How a string of digits becomes a stone. [Docs index](../README.md)

Every vertex starts on a unit sphere and moves in or out along its own direction. The whole shape is one function: direction in, radius out.

```text
r(dir) = baseRadius + fBm(dir) + digits(dir) + grain(dir) + landforms(dir)
```

```mermaid
flowchart LR
  D[Digits] --> H[FNV-1a hash] --> S[Seed]
  S --> N[fBm and grain]
  S --> L[Landform sites]
  D --> R[Digit regions]
  N --> F[Radius at a direction]
  L --> F
  R --> F
  F --> M[Icosphere vertices]
```

## 1. Digits to seed

`hashDigits` runs 32-bit FNV-1a over the digit string. The input keeps only 0–9, up to 16 digits, and leading zeros count: `0012` and `12` are different stones. All stone geometry draws on this seed, so the same digits and settings always rebuild the same mesh.

## 2. The sphere

The base mesh is a geodesic icosphere with frequency *f*: `10f² + 2` vertices and `20f²` triangles. Three.js's own icosahedron multiplies its triangles by four at each level; with a frequency, one slider step is a small change.

| Use | f | Triangles |
|-----|---|-----------|
| Default stone | 24 | 11,520 |
| Highest Resolution setting | 40 | 32,000 |
| Ice (minimum) | 56 | 62,720 |
| Surface walk | 64 | 81,920 |
| Crystal | 14 | 3,920 — the coarse triangles *are* the crystal faces |

## 3. The four terms

| Term | Formula | What it adds |
|------|---------|--------------|
| **Digit bumps** | `(digit / 9) · digitStrength · falloff(angle)` | One rounded bulge per digit, 0.42 rad wide, with a smoothstep falloff. A 9 is a peak, a 0 stays flat |
| **fBm noise** | `fbm(dir · noiseScale, octaves) · noiseStrength` | Lumps and wrinkles from seeded 3D Perlin noise (persistence 0.5, lacunarity 2) |
| **Landforms** | highest lift + caldera + deepest cut | Volcanoes, basins, caves, ridges ([topography](../project/topography.md)) |
| **Grain** | `fbm₃(dir · noiseScale · 6.5) · 0.04 · grain` | Fine surface roughness |

The result is kept between 0.18 and 1.75, so a deep cave cannot turn the mesh inside out.

Noise is sampled in 3D at the vertex's direction, not on a 2D map wrapped around the sphere. That leaves no seam and no pinching at the poles.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/digits.webp" width="100%" alt="Digit bumps alone"><br><sub>Digit bumps alone</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/fbm.webp" width="100%" alt="fBm noise alone"><br><sub>fBm noise alone</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/land.webp" width="100%" alt="Landforms alone"><br><sub>Landforms alone</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/grain.webp" width="100%" alt="Grain alone"><br><sub>Grain alone</sub></td>
</tr>
</table>

Stone 123 in the [debug heatmap](../project/06-debug.md#heatmap): orange is pushed out, blue is pushed in.

### Key parameters

| Control | Range | Default | Effect on the stone |
|---------|-------|---------|---------------------|
| Digit Strength | 0–0.6 | 0.26 | How far each digit pushes out |
| Noise Strength | 0–0.55 | 0.28 | How deep the wrinkles are |
| Noise Scale | 0.4–4 | 2.2 | Few broad swells, or many small ones |
| Octaves | 1–8 | 5 | How many finer layers of noise are added |
| Surface Grain | 0–1.6 | 0.9 | Fine roughness |
| Resolution | 8–40 | 24 | Frequency of the icosphere |
| Landform Count | 1–14 | per kind | Sites in one layer |
| Landform Cluster | 0–0.92 | per kind | Spread out, or gathered |
| Landform Strength | 0.05–1 | per kind | Height or depth |
| Landform Size | 0.15–1 | per kind | Width |

Each one is shown low and high in [The stone](../project/01-stone.md#step-3--shape-it).

## 4. The material changes the rules

| Material | Change to the field |
|----------|---------------------|
| Metal | All relief × 0.7 |
| Rock | None |
| Liquid | At most 2 octaves, no grain, no landforms |
| Crystal | Relief × 0.55 on a coarse mesh with flat faces |
| Ice | Relief × 0.55, plus escarpments and snowy crests |
| Gas giant | Relief × 0.04, poles flattened by 6.5 % |

## One sampler for mesh and debug

`createDisplacementSampler` returns the four terms separately. The mesh builder adds them up; the debug heatmap and timelapse read the same values, so the debug view cannot drift away from what the mesh really does. `npm run check` rebuilds stones and compares every vertex.

**Code:** [hashDigits.ts](../../data-fossil/src/lib/hashDigits.ts) · [digitRegions.ts](../../data-fossil/src/lib/digitRegions.ts) · [noise3d.ts](../../data-fossil/src/lib/noise3d.ts) · [buildFossilGeometry.ts](../../data-fossil/src/lib/buildFossilGeometry.ts) · [iceShell.ts](../../data-fossil/src/lib/iceShell.ts)
**Tutorial:** [Class 03 — Maps](../tutorials/Class-03-PCG01-Maps/README.md)
