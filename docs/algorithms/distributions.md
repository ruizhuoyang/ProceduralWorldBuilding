# Distributions

How things are placed on a sphere. [Docs index](../README.md)

## Golden-angle spiral

Digit regions, landform candidates and crack cells all start from the same even spread. Point *i* of *n*:

```text
y     = 1 − 2(i + 0.5) / n
theta = i · π(3 − √5)          the golden angle
```

The points have no visible rows and do not crowd at the poles. Each system then breaks the regularity in its own way.

| System | Start | What breaks the regularity |
|--------|-------|----------------------------|
| Digit regions | One point per digit, in reading order | Nothing: the order has to stay readable |
| Landform sites | A pool of at least 36 candidates | Seeded offset, clustering, rejection |
| Crack cells | 9–13 large and 58–75 small cells | Random jitter of every centre |

## Landform sites

For each landform layer, in order:

1. **How many.** The **Count** slider, reduced as **Cluster** goes up.
2. **Where.** Walk through the spiral candidates and pull each one toward a few hub points. More clustering means fewer hubs and a stronger pull.
3. **Reject overlaps.** A candidate closer than 0.82 × the two footprints to any existing site is skipped. This also checks earlier layers, so a volcano does not land inside a basin.
4. **Vary.** Radius, height, direction and bend get small seeded differences.

Because of step 3 a crowded planet can hold fewer sites than the slider asks for.

## Particles

Atmosphere grains are placed by rejection too: pick four random points on the mesh and keep the one closest to the mid-level of a 3D field. The grains gather into thin folded veils instead of an even fog.

**Code:** [digitRegions.ts](../../data-fossil/src/lib/digitRegions.ts) · [landforms.ts](../../data-fossil/src/lib/landforms.ts) · [cracks.ts](../../data-fossil/src/lib/cracks.ts) · [atmosphere.ts](../../data-fossil/src/lib/atmosphere.ts)
**Tutorial:** [Class 06 — Distributions](../tutorials/Class-06-PCG04-Distributions/README.md)
