# Voronoi fracture

How **Crack & shatter** decides where the stone breaks. [Docs index](../README.md)

## Two scales of cells

Seeded centres on the sphere divide the surface into cells: each point belongs to its nearest centre. Where the nearest and second-nearest centres are equally far (`F2 − F1 = 0`) is a border.

| Scale | Cells | Becomes |
|-------|-------|---------|
| Rifts | 9–13 | Wide cracks, and the lines the stone breaks along |
| Plates | 58–75 | Fine cracks |

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/cells.webp" width="100%" alt="The cells, drawn by the Structure layer"><br><sub>The cells, drawn by the Structure layer</sub></td>
<td width="50%" valign="top"><img src="../assets/tools/crack-2.webp" width="100%" alt="The same idea in the shader: rifts and fine cracks"><br><sub>The same idea in the shader: rifts and fine cracks</sub></td>
</tr>
</table>

## Making it look like rock

A plain Voronoi diagram looks like a football. Three changes hide the pattern:

- **Jagged borders.** Noise moves the sample point before the distance test, so long borders kink.
- **Open ends.** Fine cracks appear only near a rift or in weak patches, and taper to nothing. They read as branches, not a closed net.
- **Growth.** Cracks open as a front moving away from one rift centre over about 2.6 s; fine cracks follow behind the rifts.

## Shatter

After the cracks have opened, each mesh triangle goes to the rift cell that contains its centre. Edges used by only one triangle of a chunk are its border; walls run inward from that border to a smaller copy of the surface, which closes the chunk into a slab. The chunks drift apart and can be pulled back together.

The shader that draws the cracks and the code that cuts the mesh use the same cell centres. The shader's jagged edge is finer than the mesh, so the cut follows the crack only to within a triangle.

**Code:** [cracks.ts](../../data-fossil/src/lib/cracks.ts) · [stoneNoiseMaterial.ts](../../data-fossil/src/lib/stoneNoiseMaterial.ts) · [shatter.ts](../../data-fossil/src/lib/shatter.ts)
**See it:** Debug layers → **Structure**, with cracks on.
**Tutorial:** [Class 07 — Branching](../tutorials/Class-07-PCG05-Branching/README.md)
