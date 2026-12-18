# Class 03 — PCG 01: Maps

*Data Fossil: the noise stone*

[← Class 02](../Class-02-Web-React-Three/README.md) · [Index](../README.md) · [Class 04 →](../Class-04-PCG02-Voxels-Backend/README.md)

**Slides:** [Class 03 — PCG 01: Maps](https://www.figma.com/deck/Hc8vcT9xVjjd1p3sT5xKgQ/PWB---Class-03?node-id=16-302)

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

## Steps

1. **Digits → seed.** Type a number, press **Generate**. Change one digit: the whole stone changes.
2. **Digits → bumps.** Each digit sits on a Fibonacci spiral region and pushes outward by `(d / 9) × digit strength`. Turn on **Show Mapping** to find each digit.
3. **fBm.** Raise and lower noise strength, scale and octaves (**Shape** section).
4. **Grain.** Fine detail, small but everywhere.
5. **The four terms together.** They are added together. The [heatmap](../../project/06-debug.md#heatmap) shows each one alone.

   ```text
   r(dir) = baseRadius + fBm(dir) + digits(dir) + grain(dir) + landforms(dir)
   ```

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/debug/digits.webp" width="100%" alt="Digits alone"><br><sub>Digits alone</sub></td>
<td width="50%" valign="top"><img src="../../assets/debug/fbm.webp" width="100%" alt="Noise alone"><br><sub>Noise alone</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/stone/octaves-lo.webp" width="100%" alt="Few octaves"><br><sub>Few octaves</sub></td>
<td width="50%" valign="top"><img src="../../assets/stone/octaves-hi.webp" width="100%" alt="Many octaves"><br><sub>Many octaves</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/tools/mapping-off.webp" width="100%" alt="0612 before Show Mapping"><br><sub>0612 before Show Mapping</sub></td>
<td width="50%" valign="top"><img src="../../assets/tools/mapping-on.webp" width="100%" alt="Show Mapping leads to a digit"><br><sub>Show Mapping leads to a digit</sub></td>
</tr>
</table>

## Decisions

- **A Fibonacci spiral for the digits.** It spreads any number of points evenly over a sphere, with no crowding at the poles, and keeps the digits in reading order.
- **3D noise, not a wrapped 2D map.** A flat map leaves a seam and pinches at the poles. Noise sampled in 3D does neither.

## Code

`src/lib/hashDigits.ts` · `src/lib/digitRegions.ts` · `src/lib/noise3d.ts` · `src/lib/buildFossilGeometry.ts`

## Related

- Course version: [Procedural World Class 03](../../../my-react-app/tutorials/Class-03-PCG01-Maps/README.md)
