# Topography

The ground of Data Fossil: what shapes it and how to change it. [Docs index](../README.md)

![Ridge seen from the surface](../assets/18-ridge-surface.jpg)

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

Each layer has **Count**, **Cluster**, strength and size. Where shapes overlap, the highest lift and the deepest cut win instead of adding up, so mountains do not stack into spikes.

## By material

Metal, rock, crystal and ice are walked on the mesh. Liquid is held still and treated as solid. A gas giant has no ground: you float over a sea of clouds.

| Ice | Gas giant |
|-----|-----------|
| ![Ice](../assets/17-ice.jpg) | ![Gas giant surface](../assets/16-gas-surface.jpg) |

## Scale

The planet's radius is about 1 and the eye is 0.016 above the ground, with a 68° field of view. An earlier version used 100°, which stretched the edges of the screen. The mesh is rebuilt at frequency 64 for the walk, and a low sun casts long shadows so the relief is readable.

**How it is computed:** [Displacement field](../algorithms/displacement-field.md) · [Distributions](../algorithms/distributions.md)
