# Class 03 — PCG 01: Maps

*Procedural World: noise and erosion*

[← Class 02](../Class-02-Web-React-Three/README.md) · [Index](../README.md) · [Class 04 →](../Class-04-PCG02-Voxels-Backend/README.md)

**Status:** solid · **Area:** topography  
**Slides:** [Class 03 — PCG 01: Maps](https://www.figma.com/deck/Hc8vcT9xVjjd1p3sT5xKgQ/PWB---Class-03?node-id=16-302)

## In one breath

Pick a **noise equation**, then a **shaping** modifier; stacked layers (fBm-style octaves) build heightmaps. Optional hydraulic erosion sculpts them before they displace the 3D terrain.

## Why it exists in this project

Topography needs continuous heightfields. A single noise octave looks soft; equation + shaping + layered octaves create landmasses you can erode and send to 3D / scatter masks.

## How it works (my words)

1. Author layers in **2D Terrain → Noise** — equation (White / Perlin / …) then shaping (Power / Ridged / Billow / …).
2. Composite layers into a `Float32` heightfield + color map.
3. Optionally run **Simulation** (hydraulic erosion) on that map.
4. **Apply** the map to **3D World** so the plane is displaced (and Class 06 can sample it).

## Notes in this class folder

| Note | What it covers |
|------|----------------|
| [noise-and-fbm.md](noise-and-fbm.md) | Equation + shaping, multi-layer noise, fBm |
| [hydraulic-erosion.md](hydraulic-erosion.md) | Particle-based erosion on the heightfield |

## Screenshots

### 2D Terrain — Noise (equation + shaping)

![2D noise heightmap](../../../my-react-app/docs/assets/02-2d-noise.png)

### 2D Terrain — Hydraulic erosion

![Hydraulic erosion](../../../my-react-app/docs/assets/03-erosion.png)

## Key terms

| Term | Meaning |
|------|---------|
| **Noise equation** | Base field (White, Value, Perlin, Simplex, Cellular, …) |
| **Shaping** | Post-process on the sample (power curve, ridged, billow, terrace, …) |
| **fBm** | Fractal Brownian motion — summed octaves of noise |
| **Heightfield** | 2D array of elevations |
| **Hydraulic erosion** | Simulated water droplets carving slopes |

## From the slides

A map is a **pixel array**. There are two ways to fill it:

1. **Functions (noise).** Height is a pure function of position: random access, trivially parallel, deterministic (the seed is the save file) and chunkable. Equations: white, Perlin, cellular. Shaping modifiers: ridged, billow, turbulence, terracing, power curve, domain warping.
2. **Simulation.** Hold the whole grid in memory and update it from local neighbourhoods: cellular automata, flood fill, **hydraulic erosion**.

**Assignment 1 — Noise map**

- [x] A grid in the 3D viewport
- [x] A 2D view of a noise equation
- [x] Apply the noise map to the 3D grid
- [x] Sliders for the noise and the grid resolution
- [x] Shaping operations as a dropdown, each with its own slider
- [x] Ideas: noise layers, an equation dropdown, blending between layers

**Assignment 2 — Simulation map**

- [x] A simulation section that starts and stops
- [x] A height field driven by the noise stack
- [x] Calibrate map and terrain resolution for believable topography
- [x] Idea: a material that changes with height ([height-gradient.md](../Class-05-DOCS01-PCG03-Shaders/height-gradient.md))
- [x] Idea: an infinite map scroller on the keyboard (arrow keys, **Shift** = fast)

## Related

- Data Fossil version: [Data Fossil Class 03](../../Data-Fossil/Class-03-PCG01-Maps/README.md)
- Populating the mesh: [Class 06 — Distributions](../Class-06-PCG04-Distributions/README.md)
- Atmosphere on top of terrain: [Atmosphere](../Class-06-PCG04-Distributions/atmosphere.md)
