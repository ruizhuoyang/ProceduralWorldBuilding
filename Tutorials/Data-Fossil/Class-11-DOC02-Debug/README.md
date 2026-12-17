# Class 11 — DOC 02: Debug / visualize

*Data Fossil: debug layers*

[← Class 10](../Class-10-PCG08-Creatures/README.md) · [Index](../README.md)

**Status:** outline · **Slides:** [Class 11 — DOC 02: Debug / visualize](https://www.figma.com/deck/2SRbDl6q3G44ISqXNXb4J2)

## In one breath

The **Debug layers** panel shows the rules behind the stone, not only the result: which term shaped each point, the order the stone is built in, the generator's data drawn on the surface, collision radii, an event log and a performance overlay.

## From the slides → in Data Fossil

| Debug technique (slides) | Data Fossil |
|--------------------------|-------------|
| Demonstrate procedural content: show rules and parameters | **Rules & parameters** |
| Heatmaps | **Displacement heatmap**: Dominant, Digits, fBm, Land, Grain |
| Data structure visualisation | **Structure**: digit centres, landform rings, ridge spines, Voronoi cells |
| Build step by step (timelapse) | Build timelapse: digits → fBm → landforms → grain |
| Deterministic seeds | Seed shown in Rules; `npm run check` |
| Event log overlay | **Event log** (HIT, Merge) |
| Collision / force helpers | **Collision radii** |
| Performance overlay | **Performance overlay** (FPS, draw calls, triangles) |
| Visual debug modes: wireframe | Toolbar wireframe |
| Exploded view | Interior **Layers** |

## Steps (outline)

1. Open **Debug layers** from the toolbar.
2. **Rules & parameters.** Read the steps; change a digit and watch the seed.
3. **Heatmap.** Dominant, then each term on its own.
4. **Timelapse.** Watch the stone assemble term by term.
5. **Structure.** Rotate the stone: every digit bump has a marker.
6. **Stellar system.** Collision radii + Event log, then **Collide with…**.
7. **Performance.** What costs the most (surface walk, particles)? **TODO:** numbers.

## Screenshots to take

- [ ] `c11-01-panel.png` — the panel open
- [ ] `c11-02-rules.png`
- [ ] `c11-03-heatmap-dominant.png` + one per term
- [ ] `c11-04-timelapse.png` — 4 frames in a row
- [ ] `c11-05-structure.png`
- [ ] `c11-06-collisions-log.png`
- [ ] `c11-07-performance.png`

## What the debug layers revealed (TODO)

The assignment asks for the challenges that remain. Note at least one real bug or performance problem the layers helped find.

## Code

`src/components/DebugPanel.tsx` · `src/lib/debugLayers.ts` · `src/lib/structureViz.ts` · `src/components/RulesOverlay.tsx` · `scripts/selfcheck.mjs`

## Related

- Index: [Data Fossil tutorials](../README.md)
