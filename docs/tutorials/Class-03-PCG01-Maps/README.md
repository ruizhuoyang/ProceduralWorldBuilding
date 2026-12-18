# Class 03 — PCG 01: Maps

*Data Fossil: the noise stone*

[← Class 02](../Class-02-Web-React-Three/README.md) · [Index](../README.md) · [Class 04 →](../Class-04-PCG02-Voxels-Backend/README.md)

**Status:** outline · **Slides:** [Class 03 — PCG 01: Maps](https://www.figma.com/deck/Hc8vcT9xVjjd1p3sT5xKgQ/PWB---Class-03?node-id=16-302)

## In one breath

The stone's surface is one radius function of direction: digit bumps + 3D fBm + landforms + grain. Like the slides' "noise as a function of position", it is deterministic: the same digits always give the same stone.

## From the slides → in Data Fossil

| Slides | Data Fossil |
|--------|-------------|
| Maps as pure functions of position | Radius = f(direction on the sphere), evaluated per vertex |
| Deterministic: the seed is the save file | Digits → FNV-1a hash → seed; `npm run check` tests it |
| Noise equations (Perlin, cellular) | 3D fBm for relief; cellular / Voronoi later for cracks (Class 07) |
| Evaluated in 2D on a grid | Evaluated in 3D on the sphere, so there are no seams |
| Shaping the output | Digit strength, noise strength, scale, octaves |

## Steps (outline)

1. **Digits → seed.** Type a number, press **Generate**. Change one digit: the whole stone changes.
2. **Digits → bumps.** Each digit sits on a Fibonacci spiral region and pushes outward by `(d / 9) × digit strength`. Turn on the **mapping overlay** to see `index:digit`.
3. **fBm.** Raise and lower noise strength, scale and octaves (**Shape** section).
4. **Grain.** Fine detail added in the shader.
5. **The four terms together.** **TODO:** formula in a code block and a link to the Class 11 heatmap.

## Screenshots to take

- [ ] `c03-01-digits-only.png` — noise strength 0: only the digit bumps
- [ ] `c03-02-fbm-only.png` — digit strength 0: only fBm
- [ ] `c03-03-both.png` — both together
- [ ] `c03-04-mapping.png` — the mapping overlay with `index:digit` labels
- [ ] `c03-05-octaves.png` — 1 octave vs 6 octaves, side by side
- [ ] `c03-06-one-digit.png` — `1208` vs `1209`

## Decisions and dead ends (TODO)

- Why a Fibonacci spiral for the digit positions?
- Why the radius is 3D noise and not a 2D map wrapped on the sphere (seams).

## Code

`src/lib/hashDigits.ts` · `src/lib/digitRegions.ts` · `src/lib/noise3d.ts` · `src/lib/buildFossilGeometry.ts`

## Related

- Course version: [Procedural World Class 03](../../../my-react-app/tutorials/Class-03-PCG01-Maps/README.md)
