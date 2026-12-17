# Tutorials — Procedural World (course)

Class notes for the course app in [`my-react-app/`](../../my-react-app/README.md). Folders follow the slide decks: **Class 01–11**, same numbers as `jose课件/PWB - Class XX.pdf`. Every class page starts with what the slides covered and the assignment checklist, then explains how it was built here.

**Live:** https://procedural-world-buildin-f602c.web.app · **Other project:** [Data Fossil tutorials](../Data-Fossil/README.md) · **All tutorials:** [../README.md](../README.md)

## Classes

| # | Slide deck | Built here | Notes in the folder |
|---|------------|------------|---------------------|
| 01 | [Course intro · world building · tools](Class-01-Intro-World-Building/README.md) | ✅ | Terminal, running the app, repo assignment |
| 02 | [HTML/CSS/JS · React + Three.js · back end](Class-02-Web-React-Three/README.md) | ✅ | Node, npm, React, TypeScript; Three.js canvas exercise |
| 03 | [PCG 01 · Maps](Class-03-PCG01-Maps/README.md) | ✅ | Noise equations and shaping, fBm, hydraulic erosion |
| 04 | [PCG 02 · Voxels · Back end](Class-04-PCG02-Voxels-Backend/README.md) | ✅ | Density grid, CSG, Marching Cubes, chunking, hydrology; Firebase |
| 05 | [DOCS 01 · Markdown vault · PCG 03 · Shaders](Class-05-DOCS01-PCG03-Shaders/README.md) | ✅ | Water shader studies, height gradient; docs as a study notebook |
| 06 | [PCG 04 · Distributions · paths · particles](Class-06-PCG04-Distributions/README.md) | ✅ | Scatter, splines, particles in vector fields, atmosphere |
| 07 | [PCG 05 · Branching systems · branching worlds](Class-07-PCG05-Branching/README.md) | — | Slides and assignment only; used in Data Fossil |
| 08 | [PCG 06 · Agents · Scale](Class-08-PCG06-Agents-Scale/README.md) | — | Slides and assignment only |
| 09 | [PCG 07 · City morphology · simulation](Class-09-PCG07-City/README.md) | — | Slides and assignment only |
| 10 | [PCG 08 · Creatures · evolutionary solvers](Class-10-PCG08-Creatures/README.md) | — | Slides and assignment only |
| 11 | [DOC 02 · Debug / visualize](Class-11-DOC02-Debug/README.md) | — | Slides and assignment only; used in Data Fossil |

The course app stops at Class 06. From Class 07 on, the work moved to the final project.

## Where each class lives in the app

| App view | Classes |
|----------|---------|
| `npm run dev` | 01–02 |
| **2D Terrain** | 03 |
| **3D World** | 03 + [atmosphere](Class-06-PCG04-Distributions/atmosphere.md) + 06 |
| **Voxel Terrain → Field** | 04 |
| **Voxel Terrain → Water Shaders** | 05 |
| Sign-in, Save / Load | 04 (back end) |
