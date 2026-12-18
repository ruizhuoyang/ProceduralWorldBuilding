# 6 · Debug layers

Seeing the rules behind the stone. [← Tools](05-tools.md) · [Making the world](README.md)

Everything in Data Fossil is computed, so it can also be explained. This panel shows what each rule did. The stone on this page is 123, always from the same side.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/button.webp" width="100%" alt="1. Press the bug in the toolbar"><br><sub>1. Press the bug in the toolbar</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/panel.webp" width="100%" alt="2. The panel opens on the left"><br><sub>2. The panel opens on the left</sub></td>
</tr>
</table>

**On this page:** [Timelapse](#timelapse-build) · [Heatmap](#heatmap) · [Rules](#rules-and-parameters) · [Structure](#structure) · [Collision](#watch-a-collision) · [Performance](#performance) · [What they revealed](#what-the-layers-revealed)

## Timelapse build

Builds the stone again, one layer at a time. A note at the top names each stage and how much of the relief it makes.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/build-1.webp" width="100%" alt="1. An even ball. Nothing recorded yet"><br><sub>1. An even ball. Nothing recorded yet</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/build-2.webp" width="100%" alt="2. Digits: the data itself"><br><sub>2. Digits: the data itself</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/build-3.webp" width="100%" alt="3. Noise: time wearing it down"><br><sub>3. Noise: time wearing it down</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/build-4.webp" width="100%" alt="4. Landforms: events larger than the data"><br><sub>4. Landforms: events larger than the data</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/build-5.webp" width="100%" alt="5. Grain: the texture of rock"><br><sub>5. Grain: the texture of rock</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/build-6.webp" width="100%" alt="6. Colour"><br><sub>6. Colour</sub></td>
</tr>
</table>

The order matters. Digits go in first and are covered by everything after them, like a fossil under sediment.

## Heatmap

Shows how far each layer moved the ground. **Dominant** colours every point by the layer that moved it most. The others show one layer alone: orange is pushed out, blue is pushed in, black is unchanged.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/panel.webp" width="100%" alt="Off: the stone as it is"><br><sub>Off: the stone as it is</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/dominant.webp" width="100%" alt="Dominant: noise in teal, landforms in purple"><br><sub>Dominant: noise in teal, landforms in purple</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/digits.webp" width="100%" alt="Digits"><br><sub>Digits</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/fbm.webp" width="100%" alt="Noise (fBm)"><br><sub>Noise (fBm)</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/land.webp" width="100%" alt="Landforms: volcanoes pushed out, basin pushed in"><br><sub>Landforms: volcanoes pushed out, basin pushed in</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/grain.webp" width="100%" alt="Grain: small, but everywhere"><br><sub>Grain: small, but everywhere</sub></td>
</tr>
</table>

The bars under the buttons give each layer's share of the whole. For 123:

| Layer | Share of the relief |
|-------|---------------------|
| Noise | 75% |
| Landforms | 17% |
| Grain | 5% |
| Digits | 3% |

The number starts everything, yet it makes the smallest part of what you can see.

## Rules and parameters

Writes out the whole recipe: the digits, the seed they become, the formula for the ground, the landforms, colours, cracks and mesh.

## Structure

Draws the points the rules work from: the centre of each digit and the site of each landform. With cracks on, it also draws the cells the stone will break along.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/rules.webp" width="100%" alt="Rules and parameters"><br><sub>Rules and parameters</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/structure.webp" width="100%" alt="Structure"><br><sub>Structure</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/cells.webp" width="100%" alt="Structure with cracks on"><br><sub>Structure with cracks on</sub></td>
<td width="50%"></td>
</tr>
</table>

## Watch a collision

These two work in the [stellar system](04-stellar-system.md).

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/radii.webp" width="100%" alt="Collision radii: a sphere around each stone, and the distance left between them"><br><sub>Collision radii: a sphere around each stone, and the distance left between them</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/log.webp" width="100%" alt="Event log: approach, hit and merge, with angle and speed"><br><sub>Event log: approach, hit and merge, with angle and speed</sub></td>
</tr>
</table>

## Performance

Shows the frame rate, and how many draw calls, triangles and points are on screen.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/perf.webp" width="100%" alt="Looking at the stone"><br><sub>Looking at the stone</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/perf-surface.webp" width="100%" alt="Walking on it: the overlay turns red when the rate is low"><br><sub>Walking on it: the overlay turns red when the rate is low</sub></td>
</tr>
</table>

Measured on a laptop's built-in Intel graphics, in a 1920 × 1080 canvas, with stone 123:

| View | Frames per second | Triangles |
|------|-------------------|-----------|
| Stone | 42 | 36,000 |
| Stone with particles | 39 | 36,000 |
| Interior | 44 | 71,300 |
| Stellar system, with 1208 and 666 | 61 | 21,300 |
| **Surface walk** | **15** | **167,800** |

## What the layers revealed

**The number is the quietest layer.** The heatmap gives the digits of 123 only 3% of the relief. That explains why a finished stone is hard to read back, and why [Show Mapping](05-tools.md#show-mapping) is needed.

**The surface walk is slow, and the particles are not the reason.** Earlier notes blamed both. But hiding the 36,000 particles on the surface changed nothing: 15 frames either way. Drawing the same view with a quarter of the pixels raised it from 15 to 40. Most of the cost is in colouring pixels, because on the ground the stone and its noise shader fill most of the screen.

**A debug view must read the real thing.** The heatmap and the mesh use the same sampler, so the picture cannot say one thing while the stone does another.

**Still open.** The surface walk needs a cheaper shader up close, or a lower resolution on slower machines.

**In detail:** [Displacement field](../algorithms/displacement-field.md) · [Voronoi fracture](../algorithms/voronoi-fracture.md) · [Orbits and collisions](../algorithms/orbits-and-collisions.md)

**Code:** [debugLayers.ts](../../data-fossil/src/lib/debugLayers.ts) · [DebugPanel.tsx](../../data-fossil/src/components/DebugPanel.tsx)
