# Class 05 — DOCS 01: Markdown vault · PCG 03: Shaders

*Data Fossil: stone shader and planet materials*

[← Class 04](../Class-04-PCG02-Voxels-Backend/README.md) · [Index](../README.md) · [Class 06 →](../Class-06-PCG04-Distributions/README.md)

**Slides:** [Class 05 — DOCS 01: Markdown vault · PCG 03: Shaders](https://www.figma.com/deck/XP1cVSq9wjUzFZuUn0ury1/PWB---Class-05?node-id=16-302)

## In one breath

One patched `MeshPhysicalMaterial` with a shader permutation per planet class paints the stone from object-space 3D noise and height. Six materials change both the geometry rules and the look.

## From the slides → in Data Fossil

| Slides | Data Fossil |
|--------|-------------|
| Vertex shader: move vertices | Fine grain displacement |
| Fragment shader: output a colour | Height gradient, grain, crack glow |
| Gradients by position / height | **Appearance**: each stone colour pinned to an altitude |
| Slope gradients, Fresnel | An edge term like Fresnel gathers glints at the rim; ice is shaded blue-grey on steep faces |
| Swappable shader strategies | Six material balls: metal, rock, liquid, crystal, ice, gas giant |
| Markdown: images, TOC, Mermaid, code | Project README (Mermaid pipeline, source map) and these tutorials |

## Steps

1. **Height gradient.** Two colours, then three; move the height blend.
2. **Materials.** Click each ball; note the formation rule and the look (table in the project README).
3. **Gas giant.** Flowing bands and the storm: done in the fragment shader over time.
4. **Ice.** Escarpments and meandering cracks.
5. **How the patch works.** `onBeforeCompile` adds code to the built-in material. It finds a named chunk of the Three.js shader and puts new code in its place. Shortened:

   ```ts
   material.onBeforeCompile = (shader) => {
     shader.uniforms.uSeed = uniforms.uSeed              // values from the app
     shader.fragmentShader = shader.fragmentShader
       .replace('#include <map_fragment>', stoneColour)  // colour from noise and height
   }
   ```

   The full list of chunks is in [Shaders](../../shaders/README.md#stone-shader).

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/material/metal.webp" width="100%" alt="Metal"><br><sub>Metal</sub></td>
<td width="50%" valign="top"><img src="../../assets/material/rock.webp" width="100%" alt="Rock"><br><sub>Rock</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/material/liquid.webp" width="100%" alt="Liquid"><br><sub>Liquid</sub></td>
<td width="50%" valign="top"><img src="../../assets/material/crystal.webp" width="100%" alt="Crystal"><br><sub>Crystal</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/material/ice.webp" width="100%" alt="Ice"><br><sub>Ice</sub></td>
<td width="50%" valign="top"><img src="../../assets/material/gas.webp" width="100%" alt="Gas giant"><br><sub>Gas giant</sub></td>
</tr>
</table>

## Decisions

- **Patch a built-in material.** Lights, shadows and reflections keep working, and only the colour and relief are new.
- **Six materials in the order planets form.** Metal sits near the star and gas giants far out, so the look follows from a rule.
- **Dropped: a plate grid on ice.** It looked like tiles. Real ice cracks wander and branch.

## Code

`src/lib/stoneNoiseMaterial.ts` · `src/lib/surfaceMaterial.ts` · `src/lib/iceShell.ts` · `src/components/SurfacePalette.tsx`

## Related

- Course version: [Procedural World Class 05](../../../my-react-app/tutorials/Class-05-DOCS01-PCG03-Shaders/README.md)
