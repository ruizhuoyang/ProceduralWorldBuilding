# Procedural World Building

Course app for **DESIGN 6197/4197 — Fall 2026**. Class notes and the in-class Vite + React + Three.js world.

**Live:** https://procedural-world-buildin-f602c.web.app

## Run

```powershell
cd my-react-app
npm install
npm run dev
```

| View | What it covers |
|------|----------------|
| **3D World** | Heightmap mesh + Class 06 tabs (**Terrain → Scatter → Splines → Particles**), then **Environment** and **Camera** |
| **2D Terrain** | Class 03 noise layers (equation + shaping) + hydraulic erosion |
| **Voxel Terrain → Field** | Class 04 density, CSG, Marching Cubes, rain / slope flow |
| **Voxel Terrain → Water Shaders** | Class 05 deform / contact / ripple / particles |

## Architecture

```mermaid
flowchart LR
  Noise[2D Noise equation + shaping] --> Height[Heightfield]
  Height --> Erosion[Hydraulic erosion]
  Erosion --> Three[3D World plane]
  Height --> Three
  Scatter[Scatter InstancedMesh] --> Three
  Spline[Splines ribbon + influence] --> Three
  Particles[Weather particles + field] --> Three
  Env[Environment sun / day] --> Three
  Ops[Voxel CSG / heightfield] --> Grid[Density grid / chunks]
  Grid --> MC[Marching Cubes terrain]
  Grid --> Hydro[Column depth hydrology]
  Hydro --> Sheet[Heightfield water sheet]
  Sheet --> GLSL[Class 05 water shaders]
  MC --> Voxel[Voxel Terrain view]
  Sheet --> Voxel
```

## Tutorials

All course notes: [Tutorials/Procedural-World](../Tutorials/Procedural-World/README.md).

| Class | Topic |
|-------|--------|
| [01 Terminal](../Tutorials/Procedural-World/Class-01-Intro-World-Building/README.md) | `cd`, Node/npm, run the app |
| [02 Node / React / TypeScript](../Tutorials/Procedural-World/Class-02-Web-React-Three/README.md) | Toolchain and React + Three UI |
| [03 Noise](../Tutorials/Procedural-World/Class-03-PCG01-Maps/README.md) | Equation, shaping, hydraulic erosion |
| [04 Voxel](../Tutorials/Procedural-World/Class-04-PCG02-Voxels-Backend/README.md) | Density, CSG, Marching Cubes, hydrology |
| [05 Shader](../Tutorials/Procedural-World/Class-05-DOCS01-PCG03-Shaders/README.md) | Water GLSL |
| [06 Distributions](../Tutorials/Procedural-World/Class-06-PCG04-Distributions/README.md) | Scatter, splines, particles |

## Notes

| Note | What |
|------|------|
| [Firebase](FIREBASE.md) | Auth, Firestore, Hosting |
| [Style](STYLE-GUIDE.md) | UI language |

## Deploy

Copy `.env.example` → `.env.local` and fill `VITE_FIREBASE_*`. Full steps: [FIREBASE.md](FIREBASE.md).

```powershell
npm run build
firebase deploy --only hosting,firestore:rules
```

## Source

```text
src/
  components/       UI + canvases
  lib/
    noise.ts        Class 03
    erosion.ts      Hydraulic erosion
    environment*    Sun / day cycle
    scatter/        Class 06 A1
    spline/         Class 06 A2
    particles/      Class 06 A3
    voxel/          Class 04
    shaders/        Class 05
```

## Gallery

### 1. 2D Terrain — Noise

![2D Terrain — Noise](docs/assets/02-2d-noise.png)

### 2. 2D Terrain — Hydraulic erosion

![2D Terrain — Hydraulic erosion](docs/assets/03-erosion.png)

### 3. 3D World — Terrain + distributions

![3D World — overview](docs/assets/01-3d-terrain.png)

### 4. Voxel Terrain — Marching Cubes

![Voxel Terrain — Marching Cubes](docs/assets/04-voxel-mesh.png)

### 5. Class 06 — Scatter

![Class 06 — Scatter](docs/assets/05-scatter.png)

### 6. Class 06 — Splines

![Class 06 — Splines](docs/assets/06-splines.png)

### 7. Class 06 — Particles

![Class 06 — Particles](docs/assets/07-particles.png)
