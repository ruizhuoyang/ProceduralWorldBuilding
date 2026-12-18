# Class 05 — DOCS 01: Markdown vault · PCG 03: Shaders

*Data Fossil: stone shader and planet materials*

[← Class 04](../Class-04-PCG02-Voxels-Backend/README.md) · [Index](../README.md) · [Class 06 →](../Class-06-PCG04-Distributions/README.md)

**Status:** outline · **Slides:** [Class 05 — DOCS 01: Markdown vault · PCG 03: Shaders](https://www.figma.com/deck/XP1cVSq9wjUzFZuUn0ury1/PWB---Class-05?node-id=16-302)

## In one breath

One patched `MeshPhysicalMaterial` with a shader permutation per planet class paints the stone from object-space 3D noise and height. Six materials change both the geometry rules and the look.

## From the slides → in Data Fossil

| Slides | Data Fossil |
|--------|-------------|
| Vertex shader: move vertices | Fine grain displacement |
| Fragment shader: output a colour | Height gradient, grain, crack glow |
| Gradients by position / height | **Appearance**: each stone colour pinned to an altitude |
| Slope gradients, Fresnel | **TODO:** check which are used (rim light, snow on flat ice?) |
| Swappable shader strategies | Six material balls: metal, rock, liquid, crystal, ice, gas giant |
| Markdown: images, TOC, Mermaid, code | Project README (Mermaid pipeline, source map) and these tutorials |

## Steps (outline)

1. **Height gradient.** Two colours, then three; move the height blend.
2. **Materials.** Click each ball; note the formation rule and the look (table in the project README).
3. **Gas giant.** Flowing bands and the storm: done in the fragment shader over time.
4. **Ice.** Escarpments and meandering cracks.
5. **How the patch works.** `onBeforeCompile` adds code to the built-in material. **TODO:** a short annotated snippet.

## Screenshots to take

- [ ] `c05-01-two-colours.png` / `c05-02-three-colours.png`
- [ ] `c05-03-materials.png` — six materials in a 3 × 2 grid
- [ ] `c05-04-gas-bands.png` — gas giant bands
- [ ] `c05-05-ice.png` — ice cracks
- [ ] `c05-06-shader-snippet.png` — optional: the shader code next to the result

## Decisions and dead ends (TODO)

- Why patch a built-in material instead of a raw `ShaderMaterial`? (Keeps lights, shadows and the physical BSDF.)
- The six materials follow the condensation order of a protoplanetary disk: why that order.

## Code

`src/lib/stoneNoiseMaterial.ts` · `src/lib/surfaceMaterial.ts` · `src/lib/iceShell.ts` · `src/components/SurfacePalette.tsx`

## Related

- Course version: [Procedural World Class 05](../../../my-react-app/tutorials/Class-05-DOCS01-PCG03-Shaders/README.md)
