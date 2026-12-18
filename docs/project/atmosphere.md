# Atmosphere

Air, smoke and sky, and what each one is for. [Docs index](../README.md)

Haze in Data Fossil has two jobs: it gives a stone the presence of a planet, and on the ground it **leads you to the memories**.

## Around the stone

Thousands of small grains are born on folded veils and carried by curl noise, a field with no sinks, so the haze curls without piling up. Their movement is kept along the surface.

| Field | Drift added |
|-------|-------------|
| **Vortex** | Spin around the vertical axis |
| **Curl noise** | None; the curls are stronger |
| **Wind** | Steady push in one direction |

Amount, height, size, speed, glow and colour are in **Edit → Atmosphere**. Blending is additive, so overlapping grains get brighter.

## On the surface

| Element | What it tells you |
|---------|-------------------|
| **Guide mist** | Seven ribbons flow toward a mark. Follow the flow |
| **Memory column** | Rises from a mark when it is opened, in the absorbed fossil's colour at the base and fading to white |
| **Ground spiral** | Coloured arms around each mark, visible before you reach it |

The first version used soft round sprites and looked like cotton. The [wisp shader](../shaders/README.md#wisp-shader) replaced them with one shared field of folds and filaments.

## Gas giants

![Gas giant](../assets/15-gas-giant.jpg)

A gas giant is all atmosphere. Seen from space it has moving bands, one storm and a thin disk of circling gas. An earlier version had a tail of escaping gas. The disk replaced it: the gas stays bound to the planet, and its inner part overtakes the outer part until the streams wind into spirals. From inside there is a warm turbulent sky over a sea of clouds.

## Space

The galaxy is made of real points at different depths instead of a painted sky, so nearby stars shift as the camera moves. It is drawn in its own pass, so the surface walk can keep a very short near distance without losing depth precision.

**Code:** [atmosphere.ts](../../data-fossil/src/lib/atmosphere.ts) · [mistRibbons.ts](../../data-fossil/src/lib/mistRibbons.ts) · [markPlumes.ts](../../data-fossil/src/lib/markPlumes.ts) · [gasHalo.ts](../../data-fossil/src/lib/gasHalo.ts) · [gasScape.ts](../../data-fossil/src/lib/gasScape.ts) · [cosmosSpace.ts](../../data-fossil/src/lib/cosmosSpace.ts)
