# Class 05 — DOCS 01: Markdown vault · PCG 03: Shaders

*Procedural World: water shaders*

[← Class 04](../Class-04-PCG02-Voxels-Backend/README.md) · [Index](../README.md) · [Class 06 →](../Class-06-PCG04-Distributions/README.md)

**Status:** learning · **Area:** shading / water  
**Slides:** [Class 05 — DOCS 01: Markdown vault · PCG 03: Shaders](https://www.figma.com/deck/XP1cVSq9wjUzFZuUn0ury1/PWB---Class-05?node-id=16-302)

## In one breath

GPU shaders run on a **free-surface water mesh** over voxel terrain — deform, depth/contact foam against the heightmap, click ripples, and soft rain particles — inside **Voxel Terrain → Water Shaders**.

## Why it exists in this project

Class 05 (*PCG 03: Shaders*) asks for swappable shader studies. They share the voxel scene with Class 04 hydrology: water is a free surface that **collides** with terrain (depth / discard), not a skin glued to the mountain.

## How it works (my words)

1. Open **Voxel Terrain** → **Water Shaders**.
2. Swap: **Deform | Contact | Ripple | Particles**.
3. With no rain yet: a **valley water table** (horizontal level cut by terrain).
4. After **Add Rain**: the heightfield hydro sheet becomes the shader target.
5. Contact uses a **terrain height texture**; fragment depth = `waterY − bedY`.

## Notes in this class folder

| Note | What it covers |
|------|----------------|
| [shader-studies.md](shader-studies.md) | Four strategies, GLSL pointers |
| [height-gradient.md](height-gradient.md) | CPU height LUT on 3D terrain (related) |

## Strategies (Assignment 2)

| Strategy | Idea |
|----------|------|
| **Deform** | Vertex displacement (sine + noise) on free-surface water |
| **Contact** | Depth tint + shore foam vs voxel heightmap |
| **Ripple** | Click water → radial waves in the vertex shader |
| **Particles** | Falling rain points + deformed water mesh |

## Screenshot

![Voxel Terrain (water shaders share this view)](../../../my-react-app/docs/assets/04-voxel-mesh.png)

## Key terms

| Term | Meaning |
|------|---------|
| **Vertex shader** | Per-vertex — mesh deformation / ripples |
| **Fragment shader** | Per-pixel — depth tint / foam / discard under rock |
| **Heightmap contact** | `DataTexture` of column tops from the density grid |
| **Water table** | Horizontal demo lake when hydro is empty |
| **Uniform** | Values React pushes into GLSL (`uTime`, `uHeightMap`, …) |

## From the slides

**DOCS 01 — Markdown vault.** Images, a table of contents with links, Mermaid diagrams, code snippets, templates, and a clear folder structure (tutorials, algorithms, data structures, shaders, analysis / critique, project, style guide). The README is a *study notebook* and is graded as one.

**PCG 03 — Shaders.** A shader is a small GPU program written for one vertex or one pixel and run millions of times in parallel. The **vertex shader** places (and can move) each vertex; the **fragment shader** outputs a colour. Languages: GLSL, HLSL, MSL, WGSL. Tools: Shadertoy, Shader Graph, *The Book of Shaders*. Examples in the deck: flat colour, world / local gradients, interpolations, Fresnel, slope gradients, distance-driven colour, ambient occlusion, contact shaders, matcaps, vertex displacement.

**Assignment 1 — Documentation**

- [x] A clear folder structure
- [x] The main README as the entry point, with a table of contents
- [x] Screenshots in the READMEs
- [ ] Each README reads as a study notebook: experiments, failures, decisions

**Assignment 2 — Shader studies**

- [x] Your own shader studies
- [x] What shaders can do for the simulation
- [x] Which shaders you would use or develop, and why
- [x] A section of the app that swaps between strategies

## Related

- Data Fossil version: [Data Fossil Class 05](../../Data-Fossil/Class-05-DOCS01-PCG03-Shaders/README.md)
- Hydrology sheet: [voxel-hydrology.md](../Class-04-PCG02-Voxels-Backend/voxel-hydrology.md)
- Code: [`waterMaterial.ts`](../../../my-react-app/src/lib/shaders/waterMaterial.ts), [`terrainHeightTexture.ts`](../../../my-react-app/src/lib/shaders/terrainHeightTexture.ts), [`demoWaterSheet.ts`](../../../my-react-app/src/lib/shaders/demoWaterSheet.ts), [`VoxelCanvas.tsx`](../../../my-react-app/src/components/VoxelCanvas.tsx)
