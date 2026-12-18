# Topography

The ground of Data Fossil: what shapes it and how to change it. [Docs index](../README.md)

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/fossils/6072623930.webp" width="100%" alt="6072623930 in your hand"><br><sub>6072623930 in your hand</sub></td>
<td width="50%" valign="top"><img src="../assets/surface/rock.webp" width="100%" alt="The same stone underfoot"><br><sub>The same stone underfoot</sub></td>
</tr>
</table>

There is no separate terrain. The stone you hold in **Edit** is the planet you walk on, seen from a much smaller eye. A digit that looks like a bump in your hand is a mountain on the ground.

## Four sources of relief

| Source | Set by | On the ground |
|--------|--------|---------------|
| Digits | The number, **Digit strength** | Broad highlands, one per digit |
| Noise | Seed, **Noise strength / scale / octaves** | Hills and wrinkles |
| Landforms | Up to 8 layers | Named features |
| Impacts | Collisions | Craters, each one holding a memory |

The first three come from the number and its settings. The last comes from history, and cannot be set with a slider.

## Landforms

| Kind | Shape | Width (rad) |
|------|-------|-------------|
| **Volcano** | Cone with a caldera | 0.16–0.34 |
| **Basin** | Flat floor, soft raised rim | 0.42–0.78 |
| **Cave** | Long, steep-sided cut. It is an open pit, not a tunnel: one radius per direction cannot make an overhang | 0.12–0.22 |
| **Mountain ridge** | Curved chain of peaks with spurs and tapered ends | 0.07–0.16, 4.5–7.5 times as long |

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/lf-volcano.webp" width="100%" alt="Volcano"><br><sub>Volcano</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/lf-basin.webp" width="100%" alt="Basin"><br><sub>Basin</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/lf-cave.webp" width="100%" alt="Cave"><br><sub>Cave</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/lf-ridge.webp" width="100%" alt="Mountain ridge"><br><sub>Mountain ridge</sub></td>
</tr>
</table>

Each layer has **Count**, **Cluster**, strength and size. Where shapes overlap, the highest lift and the deepest cut win instead of adding up, so mountains do not stack into spikes.

## By material

Metal, rock, crystal and ice are walked on the mesh. Liquid is held still and treated as solid. A gas giant has no ground: you float over a sea of clouds.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/surface/ice.webp" width="100%" alt="Ice"><br><sub>Ice</sub></td>
<td width="50%" valign="top"><img src="../assets/surface/gas.webp" width="100%" alt="Gas giant"><br><sub>Gas giant</sub></td>
</tr>
</table>

## Scale

The planet's radius is about 1 and the eye is 0.016 above the ground, with a 68° field of view. An earlier version used 100°, which stretched the edges of the screen. The mesh is rebuilt at frequency 64 for the walk, and a low sun casts long shadows so the relief is readable.

**How it is computed:** [Displacement field](../algorithms/displacement-field.md) · [Distributions](../algorithms/distributions.md)
