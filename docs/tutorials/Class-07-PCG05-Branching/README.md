# Class 07 — PCG 05: Branching systems · Branching worlds

*Data Fossil: branching cracks and LOD*

[← Class 06](../Class-06-PCG04-Distributions/README.md) · [Index](../README.md) · [Class 08 →](../Class-08-PCG06-Agents-Scale/README.md)

**Status:** outline · **Slides:** [Class 07 — PCG 05: Branching systems · Branching worlds](https://www.figma.com/deck/xDXfCIICzvjAIdfK8sfqht/PWB---Class-07?node-id=16-302)

## In one breath

The crust breaks along a Voronoi diagram on the sphere: wide glowing rifts first, then finer cracks that branch off them and stop part-way. The stone then splits into chunks along those cells. For the surface walk, the mesh is rebuilt denser (level of detail).

## From the slides → in Data Fossil

| Slides | Data Fossil |
|--------|-------------|
| L-systems: a rule applied recursively | Fine cracks branch off rifts, then stop |
| Levels of detail | A coarse mesh in orbit; a denser one (`SURFACE_MESH_DETAIL`) for the surface walk |
| Branching worlds, *Microscope* | Each collision is an event in the planet's history; the imprints are its record |

## Steps (outline)

1. **Rifts.** Press **Crack & shatter**; Structure on shows the Voronoi cells first.
2. **Branching.** Zoom in: fine cracks leave the rifts and fade out.
3. **Shatter.** The stone splits into chunks along the cells and drifts apart; press again to restore.
4. **LOD.** Wireframe in View vs on the Surface: compare triangle counts in the performance overlay.
5. **A branching history.** **TODO:** a diagram of one planet's collisions as a tree.

## Screenshots to take

- [ ] `c07-01-voronoi.png` — the cells (Structure on)
- [ ] `c07-02-rifts.png` — glowing rifts
- [ ] `c07-03-branches.png` — close-up of the branching cracks
- [ ] `c07-04-shatter.png` — the stone in pieces
- [ ] `c07-05-lod.png` — wireframe in orbit vs on the surface, with triangle counts

## Decisions and dead ends (TODO)

- Why Voronoi cells and not a real L-system grammar?
- Is "branching" a fair description? Note the limits honestly.

## Code

`src/lib/cracks.ts` · `src/lib/shatter.ts` · `src/components/FossilCanvas.tsx` (`SURFACE_MESH_DETAIL`)

