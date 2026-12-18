# Class 11 — DOC 02: Debug / visualize

*Data Fossil: debug layers*

[← Class 10](../Class-10-PCG08-Creatures/README.md) · [Index](../README.md)

**Slides:** [Class 11 — DOC 02: Debug / visualize](https://www.figma.com/deck/2SRbDl6q3G44ISqXNXb4J2)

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

## Steps

1. Open **Debug layers** from the toolbar.
2. **Rules & parameters.** Read the steps; change a digit and watch the seed.
3. **Heatmap.** Dominant, then each term on its own.
4. **Timelapse.** Watch the stone assemble term by term.
5. **Structure.** Rotate the stone: every digit bump has a marker.
6. **Stellar system.** Collision radii + Event log, then **Collide with…**.
7. **Performance.** What costs the most? The surface walk: about 15 frames per second on built-in graphics, against about 40 for the stone. [All numbers](../../project/06-debug.md#performance).

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/debug/panel.webp" width="100%" alt="The panel"><br><sub>The panel</sub></td>
<td width="50%" valign="top"><img src="../../assets/debug/rules.webp" width="100%" alt="Rules and parameters"><br><sub>Rules and parameters</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/debug/dominant.webp" width="100%" alt="Heatmap: the strongest layer at each point"><br><sub>Heatmap: the strongest layer at each point</sub></td>
<td width="50%" valign="top"><img src="../../assets/debug/build-4.webp" width="100%" alt="Timelapse, stage 4"><br><sub>Timelapse, stage 4</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/debug/structure.webp" width="100%" alt="Structure"><br><sub>Structure</sub></td>
<td width="50%" valign="top"><img src="../../assets/debug/log.webp" width="100%" alt="Event log"><br><sub>Event log</sub></td>
</tr>
</table>

## What the debug layers revealed

- The digits make only 3% of the relief of stone 123, so the number is hard to read back.
- The surface walk is the slowest view, and the particles are not the reason. Most of the cost is the shader that colours each pixel.
- The heatmap and the mesh must share one sampler, or the debug view can be wrong.

The full account is in [Debug layers](../../project/06-debug.md#what-the-layers-revealed).

## Code

`src/components/DebugPanel.tsx` · `src/lib/debugLayers.ts` · `src/lib/structureViz.ts` · `src/components/RulesOverlay.tsx` · `scripts/selfcheck.mjs`

## Related

- Index: [Data Fossil tutorials](../README.md)
