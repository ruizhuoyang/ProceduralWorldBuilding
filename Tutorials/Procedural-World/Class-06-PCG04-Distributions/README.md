# Class 06 — PCG 04: Distributions, paths, vector fields & particles

*Procedural World: scatter, splines, particles*

[← Class 05](../Class-05-DOCS01-PCG03-Shaders/README.md) · [Index](../README.md) · [Class 07 →](../Class-07-PCG05-Branching/README.md)

**Status:** ready · **Area:** populating the world  
**Slides:** [Class 06 — PCG 04: Distributions, paths, vector fields & particles](https://www.figma.com/deck/U71zqbp10aK9ev95kpopkZ/PWB---Class-06?node-id=16-302)

## In one breath

After terrain, voxels, and water shaders exist, Class 06 places **many things** on that surface: scatter plant layers, draw **spline paths** (roads / rivers) onto the mesh, and drive **weather particles** with 2D vector fields and trails.

## Why it exists in this project

Classes 01–05 build form and surface. A procedural world still looks empty until vegetation, routes, and atmospheric motion appear. These three assignments bridge “terrain engine” to “inhabited landscape.”

## How it maps to the app

Top bar stays **3D World | 2D Terrain | Voxel**. Class 06 lives under **3D World** as four sticky sub-tabs, then **Environment** and **Camera** as always-visible accordions below:

| Sub-tab | Assignment | Status |
|---------|------------|--------|
| **Terrain** | Heightmap source (Flat / Noise / Sim), Display, Mesh | Ready |
| **Scatter** | A1 — plant layers + slope / height rules | Ready |
| **Splines** | A2 — Convert To / meander / ribbon + flatten·carve | Ready |
| **Particles** | A3 — weather presets, vector field, trails | Ready |

## Screenshots

### Scatter — plant layers

![Scatter — plant layers](../../../my-react-app/docs/assets/05-scatter.png)

### Splines — roads / control points

![Splines — roads / control points](../../../my-react-app/docs/assets/06-splines.png)

### Particles — weather + vector field

![Particles — weather + vector field](../../../my-react-app/docs/assets/07-particles.png)

## Notes in this class folder

| Note | Assignment | What it covers |
|------|------------|----------------|
| [scattering.md](scattering.md) | **1 — Scattering** | Layered assets, masks, InstancedMesh |
| [paths-splines.md](paths-splines.md) | **2 — Paths** | UV Catmull-Rom → heightfield → ribbon + influence |
| [particles-vector-fields.md](particles-vector-fields.md) | **3 — Particles** | Weather particles, 2D vector fields, trails |
| [atmosphere.md](atmosphere.md) | Environment | Time of day and sun (accordion below the Class 06 tabs) |

## Course techniques (from the deck)

**Scattering:** random → noise distribution → asset differentiation following maps → orient to surface → respect max slope (e.g. 33°).

**Paths:** spline overlays for roads / rivers; lines projected onto terrain; path and mesh can influence each other.

**Vector fields & particles:** point data, sprites, forces (wind / vortex), vector fields, trails (no full fluid solver).

## Key terms

| Term | Meaning |
|------|---------|
| **Scatter / populate** | Automatically place many asset copies on a surface |
| **Control layer / mask** | Map that allows or forbids a given asset type |
| **Spline overlay** | Curve used as road, river, or path detail on terrain |
| **Vector field** | Direction (and often strength) defined at every point in space |
| **Particle system** | Many points updated over time (forces, lifetime, trails) |

## Assignments from the slides

**Assignment 1 — Scattering**

- [x] A scattering system with different assets
- [x] One control layer per asset type, with rules (avoid cliffs, stay near water)
- [x] Variation per asset from terrain data (colour, size, density)

**Assignment 2 — Paths**

- [x] What a spline layer is for, and what can be drawn as lines
- [x] Project 2D lines onto the 3D terrain
- [x] Influence of the spline on the mesh (flatten / carve), and back

**Assignment 3 — Particles**

- [x] A particle system in the simulation
- [x] Calibrated for weather (atmosphere, water, clouds)
- [x] Particles inside vector fields
- [x] Trails
- [x] Creative representations of particles

## Related

- Data Fossil version: [Data Fossil Class 06](../../Data-Fossil/Class-06-PCG04-Distributions/README.md)
- Terrain masks: [Class 03 — Noise](../Class-03-PCG01-Maps/README.md), [Class 04 — Voxel](../Class-04-PCG02-Voxels-Backend/README.md)
