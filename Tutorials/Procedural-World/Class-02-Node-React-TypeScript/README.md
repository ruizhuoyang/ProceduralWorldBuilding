# Class 02 — Node.js, npm, React, and TypeScript

**Status:** solid · **Area:** web stack  
**Slides:** *Class 02 — HTML/CSS/JS, React + Three.js, Node, back end* (`jose课件/PWB - Class 02.pdf`)

## In one breath

Node + npm install the toolchain; React builds the UI panels; TypeScript types the scene parameters; Vite serves the app during development.

## Why it exists in this project

The class tool is a **React + TypeScript** SPA. Side panels, view switching, and Firebase controls are React state; Three.js canvases hang off refs inside those components.

## How it works (my words)

1. **Node / npm** download packages listed in `package.json`.
2. **Vite** compiles TSX and hot-reloads while you edit.
3. **React** owns view mode (`3d` | `2d` | `voxel`), noise layers, hydrology state, and environment toggles.
4. **TypeScript** keeps `VoxelParams`, `EnvironmentParams`, and shader uniforms honest.

## Notes in this class folder

| Note | What it covers |
|------|----------------|
| [react-and-typescript.md](react-and-typescript.md) | Install Node, scaffold / run the Vite React+TS app |
| [threejs-resources.md](threejs-resources.md) | Three.js learning links used with the React UI |

## Screenshot

![3D World with React panels](../../../my-react-app/docs/assets/01-3d-terrain.png)

## Key terms

| Term | Meaning |
|------|---------|
| **Vite** | Dev server + bundler for this app |
| **TSX** | TypeScript + JSX (React components) |
| **props / state** | Data flowing into components vs owned by them |
| **Three.js** | WebGL scene graph used inside canvas components |

## From the slides

Traditional web (HTML, CSS, JavaScript) → a framework (**React + Three.js**) → **Node.js**, the program that runs JavaScript outside the browser so npm and the build tools work. The deck then introduces geometry and topology, material types, shaders, a 3D canvas driven by UI, and the **back end** (CRUD, software as a service).

**Exercise — an interactive 3D canvas with Three.js + React**

| Task | In the course app |
|------|-------------------|
| Interactive Three.js canvas | `ThreeCanvas.tsx` |
| Sample geometry in the scene | Terrain plane |
| Orbit camera | `OrbitControls` |
| A light | Sun in **Environment** |
| Material colour and type | Height gradient material |
| World grid that fades with distance | `GridHelper` + exponential fog |
| Background colour | Scene background |
| Wireframe toggle | **Display → Wireframe (W)** |

## Related

- Previous: [Class 01 — Terminal](../Class-01-Terminal/README.md)
- Next: [Class 03 — Noise](../Class-03-Noise/README.md)
- Implementation: [`App.tsx`](../../../my-react-app/src/App.tsx), [`SidePanel.tsx`](../../../my-react-app/src/components/SidePanel.tsx)
