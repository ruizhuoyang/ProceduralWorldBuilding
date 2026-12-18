# Class 02 — HTML/CSS/JS, React + Three.js, back end

*Data Fossil: the Three.js scene*

[← Class 01](../Class-01-Intro-World-Building/README.md) · [Index](../README.md) · [Class 03 →](../Class-03-PCG01-Maps/README.md)

**Slides:** [Class 02 — HTML/CSS/JS, React + Three.js, back end](https://www.figma.com/deck/PFjBPB5uuqJIZd3em9Kk7P/PWB---Class-02?node-id=16-302)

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

## Steps

1. Run the app (`cd data-fossil`, `npm install`, `npm run dev`).
2. **Home → Enter.** The views and how to switch them (bottom-right buttons, View / Edit).
3. **Edit.** Turn on **AXES** and **WORLD**; turn on **Wireframe** to see the icosphere.
4. **How React talks to Three.js.** A slider changes state in `App.tsx`; `FossilCanvas.tsx` rebuilds or updates the mesh.

```mermaid
flowchart LR
  U[Slider] --> S[React state in App.tsx]
  S --> P[Props]
  P --> C[FossilCanvas.tsx]
  C --> M[Mesh and shader]
  M --> F[Next frame]
```

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/fossils/123.webp" width="100%" alt="View: a fossil in space"><br><sub>View: a fossil in space</sub></td>
<td width="50%" valign="top"><img src="../../assets/app/edit.webp" width="100%" alt="The palette that drives the canvas"><br><sub>The palette that drives the canvas</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/stone/axes-on.webp" width="100%" alt="Edit, with Axes and World on"><br><sub>Edit, with Axes and World on</sub></td>
<td width="50%" valign="top"><img src="../../assets/tools/wireframe-on.webp" width="100%" alt="Wireframe: the triangles of the icosphere"><br><sub>Wireframe: the triangles of the icosphere</sub></td>
</tr>
</table>

## Decisions

- **One canvas for every view.** The stone, its interior, its surface and the stellar system share one renderer. The cost is one very large file, `FossilCanvas.tsx`.

## Code

`src/App.tsx` · `src/components/FossilCanvas.tsx` · `src/components/Controls.tsx` · `src/components/ViewportToolbar.tsx`

## Related

- Course version: [Procedural World Class 02](../../../my-react-app/tutorials/Class-02-Web-React-Three/README.md)
