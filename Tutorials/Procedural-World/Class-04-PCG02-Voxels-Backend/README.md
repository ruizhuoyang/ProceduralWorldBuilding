# Class 04 — PCG 02: Voxels · Back end

*Procedural World: voxel terrain and Firebase*

[← Class 03](../Class-03-PCG01-Maps/README.md) · [Index](../README.md) · [Class 05 →](../Class-05-DOCS01-PCG03-Shaders/README.md)

**Status:** solid · **Area:** volumetric form  
**Slides:** [Class 04 — PCG 02: Voxels · Back end](https://www.figma.com/deck/nGInnCOpuzyqmq9z8mFUod/PWB---Class-04?node-id=16-302)

## In one breath

A 3D density grid stores solid vs empty. Heightfield or CSG fills the grid; Marching Cubes extracts terrain mesh. Hydrology uses **per-column water depth** on that terrain — rain particles land, then free-surface flow drains downhill into valleys.

## Why it exists in this project

Class 04 moves from 2D heightmaps to **volumetric** form. Voxels give real valleys for water to pool in; CSG can carve shapes a displaced plane cannot.

## How it works (my words)

1. Open **Voxel Terrain** → workspace **Field**.
2. Choose **Heightfield** (local fBm) or **CSG Shapes**.
3. Density grid → Marching Cubes (whole grid or chunks).
4. **Hydrology:** Add Rain → fine drops fall → depth sheet flows along slopes → ponds in lows.
5. Switch to **Water Shaders** for Class 05 GLSL on the same scene.

## Notes in this class folder

| Note | What it covers |
|------|----------------|
| [density-grid.md](density-grid.md) | Sample lattice and solid/empty convention |
| [csg-density.md](csg-density.md) | Union / subtract / intersect on density |
| [marching-cubes.md](marching-cubes.md) | Isosurface extraction |
| [chunking.md](chunking.md) | Spatial chunks for scalable meshing |
| [voxel-hydrology.md](voxel-hydrology.md) | Rain particles → slope flow → heightfield water sheet |

## Screenshots

### Voxel Terrain — Marching Cubes mesh

![Voxel Marching Cubes mesh](../../../my-react-app/docs/assets/04-voxel-mesh.png)

## Key terms

| Term | Meaning |
|------|---------|
| **Voxel / density sample** | One scalar in the 3D grid |
| **Iso level** | Threshold where the terrain surface sits |
| **CSG** | Constructive solid geometry via density ops |
| **Marching Cubes** | Converts density to triangles (terrain) |
| **Column depth** | Water thickness per `(x,z)` on top of the bed |
| **Free surface** | `bedY + depth` — drives downhill flow |

## From the slides

**Voxels.** Resolution, volume / density shapes, **CSG** (constructive solid geometry), chunks, and mesh generation by **Marching Cubes**, greedy meshing or dual contouring. References: Minecraft, Teardown, Astroneer, Sebastian Lague's terraforming videos.

**Assignment 1 — Voxel terrain**

- [x] A voxel terrain in its own tab
- [x] Different density shapes
- [x] CSG as sequential operations
- [x] Document why we need chunking ([chunking.md](chunking.md))
- [x] Marching Cubes meshing
- [ ] Alternative meshing techniques (greedy meshing, dual contouring)
- [ ] Ways to optimise a voxel structure

**Back end (Firebase).** Authentication ("who is using my app?"), Firestore (the app's memory), Storage (files), Hosting (the public site), security rules kept in the repo, `.env` for keys, and CORS.

**Assignment 2 — Firebase**

- [x] Your own Firebase tutorial: [`my-react-app/FIREBASE.md`](../../../my-react-app/FIREBASE.md)
- [x] Authentication, Firestore and Hosting enabled
- [ ] Storage
- [x] Save and load a configuration linked to the login
- [x] Public website shared: https://procedural-world-buildin-f602c.web.app

## Related

- Data Fossil version: [Data Fossil Class 04](../../Data-Fossil/Class-04-PCG02-Voxels-Backend/README.md)
- App: [`VoxelPanel.tsx`](../../../my-react-app/src/components/VoxelPanel.tsx), [`hydrology.ts`](../../../my-react-app/src/lib/voxel/hydrology.ts)
