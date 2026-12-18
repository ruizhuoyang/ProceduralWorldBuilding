# 1 · The stone

How a number becomes a stone. [Making the world](README.md) · Next: [The interior →](02-interior.md)

![The same number with low and high digit strength](../assets/20-digit-strength.webp)
<sub>The same number twice. On the right, digit strength is turned up, so the digits break out of the surface.</sub>

## Start: a number that meant something

A birthday, an old address, a phone number. You can add a note about why it mattered. The note never changes the shape: the stone knows *what* the number is, not *why* you kept it.

## Build order

| | Layer | What happens | What it stands for |
|-|-------|--------------|--------------------|
| 0 | **Seed** | The digits are hashed into one value. Every later choice about the stone reads from it | The number decides everything |
| 1 | **Sphere** | An even ball of triangles | Nothing recorded yet |
| 2 | **Digits** | Each digit gets a place on a spiral and pushes outward. 9 is a peak, 0 stays flat | The data itself |
| 3 | **Noise** | Lumps and wrinkles cover the digits | Time wearing the data down |
| 4 | **Landforms** | Volcanoes, basins, caves and ridges are added or cut | Events larger than the data |
| 5 | **Grain** | Fine roughness | The texture of rock |
| 6 | **Material** | Metal, rock, liquid, crystal, ice or gas | What kind of planet it will become |

The order matters. Digits go in first and are covered by everything after them, like a fossil under layers of sediment. They are still there, but harder and harder to read.

**Watch it happen:** Debug layers → **Timelapse build** adds the terms one at a time. **Heatmap** colours each point by the term that shaped it most. **Show mapping** points to each digit.

| Finding the digits | Landforms |
|--------------------|-----------|
| ![Mapping](../assets/07-mapping.png) | ![Landforms](../assets/05-landforms.png) |

<sub>Both images show the earlier interface; the stone is built the same way.</sub>

## Material: from stone to planet

![Six materials on one stone](../assets/21-materials.webp)
<sub>One number in six materials. Top: metal, rock, liquid. Bottom: crystal, ice, gas giant.</sub>

A material changes the build rules as well as the colour. Liquid cannot hold sharp grain, crystal breaks into flat faces, and a gas giant has almost no relief, so its number nearly disappears.

## The same number, the same stone

Nothing about the shape is left to chance. Type the number again with the same settings and the same stone comes back. Change one digit and it is a different stone.

It can also break. **Crack & shatter** splits it along lines that come from the same seed.

![Cracked, then shattered](../assets/22-crack-shatter.webp)

**In detail:** [Displacement field](../algorithms/displacement-field.md) · [Distributions](../algorithms/distributions.md) · [Voronoi fracture](../algorithms/voronoi-fracture.md) · [Stone shader](../shaders/README.md) · [Topography](topography.md)
