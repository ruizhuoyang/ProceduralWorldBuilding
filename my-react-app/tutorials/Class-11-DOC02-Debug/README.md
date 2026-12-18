# Class 11 — DOC 02: Debug / visualize

*Procedural World: not built in the course app*

[← Class 10](../Class-10-PCG08-Creatures/README.md) · [Index](../README.md)

**Slides:** [Class 11 — DOC 02: Debug / visualize](https://www.figma.com/deck/2SRbDl6q3G44ISqXNXb4J2)

## From the slides

Debugging as a way to *show* a procedural system, not only to fix it:

- **Inspect:** print to the console, click an entity to see its data, highlight entities by type.
- **Show the invisible:** draw the data structure (grid, graph, tree), turn layers on and off, visual modes (normals, depth, wireframe, IDs), three.js helpers, force vectors, heatmaps.
- **Show the rules:** the rules and parameters behind generated content, the Firebase data flow, a step-by-step build timelapse.
- **Control time:** pause, step, slow motion, record and replay, locked seeds.
- **Agents and logic:** world-space labels, state-machine overlays, vision cones, an on-screen event log.
- **Camera and scene:** a debug camera, the scene graph, an exploded view, a render-pass breakdown.
- **Performance:** FPS, draw calls, triangles, LOD and culling views, GPU frame capture, React re-render profiling.

## Assignment

Done in [Data Fossil](../../../docs/tutorials/Class-11-DOC02-Debug/README.md):

- [x] Visual debugging layers
- [x] Tools that help understand the simulation
- [x] Reveal the internal data
- [x] Reveal the algorithms
- [x] Reveal the open challenges ([what the layers revealed](../../../docs/project/06-debug.md#what-the-layers-revealed))

## In this project

The course app has a few of these as features (wireframe, the 2D noise view next to the 3D mesh, the erosion simulation's start / stop), but no debug panel. The full set was built in the final project: [Data Fossil Class 11](../../../docs/tutorials/Class-11-DOC02-Debug/README.md).
