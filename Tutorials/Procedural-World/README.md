# Tutorials — Procedural World (course)

Class notes for the course app in [`my-react-app/`](../../my-react-app/README.md). Each class of **Procedural World Building** (Jose Sanchez, Fall 2026) added one technique to the same Vite + React + Three.js world. Every class folder starts with what the slides covered and the assignment checklist, then explains how it was built here.

**Live:** https://procedural-world-buildin-f602c.web.app · **Other project:** [Data Fossil tutorials](../Data-Fossil/README.md) · **All tutorials:** [../README.md](../README.md)

## Classes

| # | Slides | Notes | What you learn |
|---|--------|-------|----------------|
| 01 | Course intro, world building, tools | [The terminal](Class-01-Terminal/README.md) | `cd`, Node/npm checks, run the app; the repo assignment |
| 02 | HTML/CSS/JS, React + Three.js, back end | [Node, npm, React, TypeScript](Class-02-Node-React-TypeScript/README.md) | Toolchain, a Three.js canvas driven by React UI |
| 03 | PCG 01 · Maps | [Noise](Class-03-Noise/README.md) | Noise equations and shaping; hydraulic erosion as simulation |
| 04 | PCG 02 · Voxels · Back end | [Voxel](Class-04-Voxel/README.md) | Density, CSG, Marching Cubes, chunking, hydrology; Firebase |
| 05 | DOCS 01 · Markdown · PCG 03 · Shaders | [Shader](Class-05-Shader/README.md) | Water GLSL studies; documentation as a study notebook |
| 06 | PCG 04 · Distributions / Paths / Particles | [Distributions](Class-06-Distributions/README.md) | Scatter, splines, particles in vector fields |

Classes 07–11 were not added to the course app. Branching / LOD (07) and debug layers (11) are used in the final project: see [Data Fossil](../Data-Fossil/README.md).

| # | Slides | Status here |
|---|--------|-------------|
| 07 | PCG 05 · Branching systems (L-systems, LOD) · Branching worlds (*Microscope*) | In Data Fossil |
| 08 | PCG 06 · Agents (flocking, stigmergy, state machines) · Scale | Not implemented |
| 09 | PCG 07 · City morphology · City simulation | Not implemented |
| 10 | PCG 08 · Creatures · Evolutionary solvers | Not implemented |
| 11 | DOC 02 · Debug / visualize | In Data Fossil |

## Where each class lives in the app

| App view | Classes |
|----------|---------|
| `npm run dev` | 01–02 |
| **2D Terrain** | 03 |
| **3D World** | 03 + [atmosphere](Class-06-Distributions/atmosphere.md) + 06 |
| **Voxel Terrain → Field** | 04 |
| **Voxel Terrain → Water Shaders** | 05 |
| Sign-in, Save / Load | 04 (back end) |
