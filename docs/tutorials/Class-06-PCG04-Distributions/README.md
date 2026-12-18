# Class 06 — PCG 04: Distributions, paths, vector fields & particles

*Data Fossil: scattering, particles, mist paths*

[← Class 05](../Class-05-DOCS01-PCG03-Shaders/README.md) · [Index](../README.md) · [Class 07 →](../Class-07-PCG05-Branching/README.md)

**Status:** outline · **Slides:** [Class 06 — PCG 04: Distributions, paths, vector fields & particles](https://www.figma.com/deck/U71zqbp10aK9ev95kpopkZ/PWB---Class-06?node-id=16-302)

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

## Steps (outline)

1. **Scatter.** One volcano layer, count 1 → 14; cluster 0 → high.
2. **Atmosphere.** Turn on particles; switch vortex / curl / wind; play and pause.
3. **Paths on the surface.** Go to **Surface**, follow a mist ribbon to an imprint, click it to open the memory card.
4. **Effects.** Collision debris and the particle star in the stellar system.

## Screenshots to take

- [ ] `c06-01-scatter-count.png` — count low vs high
- [ ] `c06-02-cluster.png` — cluster low vs high
- [ ] `c06-03-vortex.png` / `c06-04-curl.png` / `c06-05-wind.png`
- [ ] `c06-06-mist-ribbon.png` — a ribbon leading to an imprint
- [ ] `c06-07-memory-card.png` — the card that opens
- [ ] `c06-08-debris.png` — impact debris

## Decisions and dead ends (TODO)

- Particles first became smoke, then the current haze (commits 2026-11-30): what was wrong before?

## Code

`src/lib/landforms.ts` · `src/lib/atmosphere.ts` · `src/lib/mistRibbons.ts` · `src/lib/fxParticles.ts` · `src/lib/grainStar.ts` · `src/lib/impactSplash.ts`

## Related

- Course version: [Procedural World Class 06](../../../my-react-app/tutorials/Class-06-PCG04-Distributions/README.md)
