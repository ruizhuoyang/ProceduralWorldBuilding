# Class 02 — HTML/CSS/JS, React + Three.js, back end

*Data Fossil: the Three.js scene*

[← Class 01](../Class-01-Intro-World-Building/README.md) · [Index](../README.md) · [Class 03 →](../Class-03-PCG01-Maps/README.md)

**Status:** outline · **Slides:** [Class 02 — HTML/CSS/JS, React + Three.js, back end](https://www.figma.com/deck/PFjBPB5uuqJIZd3em9Kk7P/PWB---Class-02?node-id=16-302)

## In one breath

A React app holds the state (digits, palettes, tray, views); one Three.js canvas draws the fossil, the stellar system, the interior and the surface.

## From the slides → in Data Fossil

| Class 02 exercise | Data Fossil |
|-------------------|-------------|
| Interactive Three.js canvas | `FossilCanvas.tsx`, one renderer for every view |
| Sample geometry | An icosphere, before any displacement |
| Orbit camera | Drag to orbit, scroll to zoom in View / Edit |
| A light | Key light (**Lighting** in the palette) and the low sun on the surface |
| Material colour and type | `MeshPhysicalMaterial`, patched per planet class |
| World grid that fades | **WORLD** toggle in Edit |
| Background colour | Deep-space backdrop and starfield pass |
| Wireframe toggle | Toolbar, top right |
| UI controlling the canvas | Edit palette → React state → canvas props |

## Steps (outline)

1. Run the app (`cd data-fossil`, `npm install`, `npm run dev`).
2. **Home → Enter.** The views and how to switch them (bottom-right buttons, View / Edit).
3. **Edit.** Turn on **AXES** and **WORLD**; turn on **Wireframe** to see the icosphere.
4. **How React talks to Three.js.** A slider changes state in `App.tsx`; `FossilCanvas.tsx` rebuilds or updates the mesh. **TODO:** a small diagram.

## Screenshots to take

- [ ] `c02-01-view.png` — View: the fossil in space
- [ ] `c02-02-edit-axes-grid.png` — Edit with AXES and WORLD on
- [ ] `c02-03-wireframe.png` — Wireframe on: the icosphere's triangles

## Decisions and dead ends (TODO)

- One canvas for every view, or one per view? What broke?

## Code

`src/App.tsx` · `src/components/FossilCanvas.tsx` · `src/components/Controls.tsx` · `src/components/ViewportToolbar.tsx`

## Related

- Course version: [Procedural World Class 02](../../../my-react-app/tutorials/Class-02-Web-React-Three/README.md)
