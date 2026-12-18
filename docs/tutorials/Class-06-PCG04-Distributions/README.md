# Class 06 — PCG 04: Distributions, paths, vector fields & particles

*Data Fossil: scattering, particles, mist paths*

[← Class 05](../Class-05-DOCS01-PCG03-Shaders/README.md) · [Index](../README.md) · [Class 07 →](../Class-07-PCG05-Branching/README.md)

**Slides:** [Class 06 — PCG 04: Distributions, paths, vector fields & particles](https://www.figma.com/deck/U71zqbp10aK9ev95kpopkZ/PWB---Class-06?node-id=16-302)

## In one breath

Landforms are scattered over the sphere by count and clustering. The atmosphere, smoke and impact debris are particles moved by vector fields. On the surface, mist ribbons are paths that lead to the imprints.

## From the slides → in Data Fossil

| Slides | Data Fossil |
|--------|-------------|
| Scattering: random, noise, following maps | Landform sites placed by count and cluster on the sphere |
| Paths: splines over terrain | Mist ribbons from the walker to each imprint |
| Particles with forces (wind, vortex) | **Atmosphere**: vortex, curl noise, wind |
| Vector fields | Curl-noise field pulls the haze into filaments |
| Trails / creative particles | Nebula mist, impact debris, the grainy particle star, gas halos |

## Steps

1. **Scatter.** One volcano layer, count 1 → 14; cluster 0 → high.
2. **Atmosphere.** Turn on particles; switch vortex / curl / wind; play and pause.
3. **Paths on the surface.** Go to **Surface**, follow a mist ribbon to an imprint, click it to open the memory card.
4. **Effects.** Collision debris and the particle star in the stellar system.

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/stone/lf-count-lo.webp" width="100%" alt="Count low"><br><sub>Count low</sub></td>
<td width="50%" valign="top"><img src="../../assets/stone/lf-count-hi.webp" width="100%" alt="Count high"><br><sub>Count high</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/particles/vortex.webp" width="100%" alt="Vortex"><br><sub>Vortex</sub></td>
<td width="50%" valign="top"><img src="../../assets/particles/curl.webp" width="100%" alt="Curl noise"><br><sub>Curl noise</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/particles/wind.webp" width="100%" alt="Wind"><br><sub>Wind</sub></td>
<td width="50%" valign="top"><img src="../../assets/surface/approach.webp" width="100%" alt="Mist leading to a mark"><br><sub>Mist leading to a mark</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/surface/card.webp" width="100%" alt="The memory card that opens"><br><sub>The memory card that opens</sub></td>
<td width="50%" valign="top"><img src="../../assets/system/flash.webp" width="100%" alt="Debris at the moment of impact"><br><sub>Debris at the moment of impact</sub></td>
</tr>
</table>

## Decisions

- **From particles to smoke.** Soft round sprites stacked up like cotton. Now each pixel samples one shared noise field, so neighbouring puffs show parts of the same folds.

## Code

`src/lib/landforms.ts` · `src/lib/atmosphere.ts` · `src/lib/mistRibbons.ts` · `src/lib/fxParticles.ts` · `src/lib/grainStar.ts` · `src/lib/impactSplash.ts`

## Related

- Course version: [Procedural World Class 06](../../../my-react-app/tutorials/Class-06-PCG04-Distributions/README.md)
