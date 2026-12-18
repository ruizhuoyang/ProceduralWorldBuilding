# Class 07 — PCG 05: Branching systems · Branching worlds

*Data Fossil: branching cracks and LOD*

[← Class 06](../Class-06-PCG04-Distributions/README.md) · [Index](../README.md) · [Class 08 →](../Class-08-PCG06-Agents-Scale/README.md)

**Slides:** [Class 07 — PCG 05: Branching systems · Branching worlds](https://www.figma.com/deck/xDXfCIICzvjAIdfK8sfqht/PWB---Class-07?node-id=16-302)

## In one breath

The crust breaks along a Voronoi diagram on the sphere: wide glowing rifts first, then finer cracks that branch off them and stop part-way. The stone then splits into chunks along those cells. For the surface walk, the mesh is rebuilt denser (level of detail).

## From the slides → in Data Fossil

| Slides | Data Fossil |
|--------|-------------|
| L-systems: a rule applied recursively | Fine cracks branch off rifts, then stop |
| Levels of detail | A coarse mesh in orbit; a denser one (`SURFACE_MESH_DETAIL`) for the surface walk |
| Branching worlds, *Microscope* | Each collision is an event in the planet's history; the imprints are its record |

## Steps

1. **Rifts.** Press **Crack & shatter**; Structure on shows the Voronoi cells first.
2. **Branching.** Zoom in: fine cracks leave the rifts and fade out.
3. **Shatter.** The stone splits into chunks along the cells and drifts apart; press again to restore.
4. **LOD.** Wireframe in View vs on the Surface: compare triangle counts in the performance overlay.
5. **A branching history.** Read backwards, a planet's collisions form a tree. An example:

```mermaid
flowchart LR
  A[666] --> P[Planet 1]
  B[1208] --> P
  P --> Q[Planet 2]
  C[123] --> Q
```

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/debug/cells.webp" width="100%" alt="The cells, drawn by Structure"><br><sub>The cells, drawn by Structure</sub></td>
<td width="50%" valign="top"><img src="../../assets/tools/crack-2.webp" width="100%" alt="Rifts open first"><br><sub>Rifts open first</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/tools/crack-3.webp" width="100%" alt="The plates come loose"><br><sub>The plates come loose</sub></td>
<td width="50%" valign="top"><img src="../../assets/tools/crack-4.webp" width="100%" alt="Shattered"><br><sub>Shattered</sub></td>
</tr>
</table>

## Decisions

- **Voronoi cells, not an L-system.** A crust breaks into plates, and cells give closed plates that can come apart. An L-system gives lines only.
- **"Branching" is partly true.** Fine cracks leave the main rifts, but no rule is applied recursively.

## Code

`src/lib/cracks.ts` · `src/lib/shatter.ts` · `src/components/FossilCanvas.tsx` (`SURFACE_MESH_DETAIL`)
