# Shaders

The GLSL behind the stone, the smoke and the stars. [Docs index](../README.md)

| Shader | Draws | File |
|--------|-------|------|
| Stone | Every fossil and planet | [stoneNoiseMaterial.ts](../../data-fossil/src/lib/stoneNoiseMaterial.ts) |
| Wisp | Memory columns and guide mist on the surface walk | [wispNoise.ts](../../data-fossil/src/lib/wispNoise.ts) |
| Atmosphere | Particle haze around a stone | [atmosphere.ts](../../data-fossil/src/lib/atmosphere.ts) |
| Gas halo, gas scape | Gas giant ring; sky and cloud sea | [gasHalo.ts](../../data-fossil/src/lib/gasHalo.ts) · [gasScape.ts](../../data-fossil/src/lib/gasScape.ts) |
| Star, cosmos | Particle sun; galaxy and nebulae | [grainStar.ts](../../data-fossil/src/lib/grainStar.ts) · [cosmosSpace.ts](../../data-fossil/src/lib/cosmosSpace.ts) |

## Stone shader

It is not written from zero. `onBeforeCompile` replaces parts of Three.js's `MeshPhysicalMaterial`, so lights, shadows, reflections and refraction still come from the engine.

| Replaced chunk | What it does now |
|----------------|------------------|
| `begin_vertex` | Passes the object position on; liquid sloshes along its normal |
| `map_fragment` | Colour: noise, height gradient, material class, imprints, cracks |
| `roughnessmap_fragment`, `metalnessmap_fragment` | Values from the same noise |
| `normal_fragment_maps` | Bump from the noise slope; flat faces for crystal |
| `emissivemap_fragment` | Glowing cracks, refraction, rim haze, glints |

**No textures.** Colour is computed from the 3D position of each pixel, so there are no UV seams or stretched poles.

**Height gradient.** Up to six colours, each pinned to an altitude between the lowest and highest point of the stone. **Height tint** blends between this gradient and patches of noise.

### One shader, six materials

Each material compiles only its own branch (`#if STONE_KIND == …`), and planets with the same material share the compiled program.

| Material | Technique |
|----------|-----------|
| Metal | Patches of rust: rougher, less metallic |
| Rock | Noise mottling and the height gradient |
| Liquid | Refracts the surroundings; slow moving swells in the normal |
| Crystal | Face normals from screen derivatives, each with a small random tilt |
| Ice | Cracks drawn where a warped noise field crosses 0.5; blue-grey shade on steep faces |
| Gas giant | Bands moved along alternating jets, plus one spinning storm |

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/rock.webp" width="100%" alt="Rock: mottling and height gradient"><br><sub>Rock: mottling and height gradient</sub></td>
<td width="50%" valign="top"><img src="../assets/material/gas.webp" width="100%" alt="Gas giant: moving bands and a storm"><br><sub>Gas giant: moving bands and a storm</sub></td>
</tr>
</table>

**Keeping gas moving.** Pushing a pattern along forever stretches it until it smears. The shader uses two copies half a cycle apart, resets each one in turn, and fades between them so the reset is never visible.

**Imprints.** For up to eight marks, the shader compares the pixel's angle around the mark with the stored 24-sample outline, then stains the inside with the absorbed fossil's colour.

**Cracks.** See [Voronoi fracture](../algorithms/voronoi-fracture.md).

## Wisp shader

Soft round sprites piled on top of each other look like cotton. Here each pixel works out its own world position and samples one shared 3D noise field. Neighbouring sprites then show parts of the same folds, and together they read as a single body of smoke.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/surface/approach.webp" width="100%" alt="Guide mist along the ground"><br><sub>Guide mist along the ground</sub></td>
<td width="50%" valign="top"><img src="../assets/surface/column.webp" width="100%" alt="A memory column"><br><sub>A memory column</sub></td>
</tr>
</table>

**Tutorial:** [Class 05 — Shaders](../tutorials/Class-05-DOCS01-PCG03-Shaders/README.md)
