# Final video

About 3 min 30 s: 30 s concept, 2 min technique, 1 min experience. One hero fossil all the way through, so the viewer never loses the thread. [Docs index](../README.md)

Replace `[YOUR NUMBER]` and `[YOUR NOTE]` with the hero fossil's digits and note.

## To do

- [x] Deploy and walk through the live site
- [x] Choose the hero fossil and its note; save 2–3 others to collide with it
- [ ] Final look of the hero: 2–3 stone colours, rock or crystal, volcano and ridge only
- [ ] Record each shot separately: 1080p, full screen, 1 s of stillness at both ends, debug panel closed except in part 2
- [ ] Edit, with a small caption on each technique shot; voice-over or subtitles; quiet ambient sound
- [ ] Show it to someone new: can they say what it is after 30 s, and that it is generated?
- [ ] Upload, and link it at the top of both READMEs

## 1. Concept (0:30)

**On screen:** home page → type `[YOUR NUMBER]` → the stone forms → type the note → Save.
**Caption:** `A number becomes a fossil`

> Rock keeps a record of events long after anyone remembers them.
> Our data does something similar: a birthday, an old address, a date we once marked.
> **Data Fossil** turns a number into a stone.
> The digits shape it. A short note keeps what the number meant.
> Fossils orbit, collide and form planets — and the memory survives as an imprint on the surface.
> If a record outlasts the memory that gave it meaning, what has been preserved?

## 2. Technique (2:00)

| Caption | On screen | Voice-over |
|---------|-----------|------------|
| `DOC 02 · Debug — Rules & parameters` | Rules layer. Change one digit, then change it back | Everything starts from the digits. They are hashed into a single seed, and every random decision reads from it — so the same number always grows the same stone. Change one digit, and the whole stone changes. |
| `Show mapping · Digit → place` | Mapping overlay | Show mapping labels each digit: where it sits on the stone, and how far it pushed. The number stays readable in the rock. |
| `DOC 02 · Debug — Structure` | Structure layer, slow turn | Each digit owns a region on a golden spiral around the sphere. Its value sets how high that region rises — a nine is a peak, a zero stays flat. |
| `PCG 01 · Noise as a function of position` | Timelapse build, then heatmap on Dominant | The surface is one radius function, built in layers: digit bumps, then fractal noise, then landforms, then fine grain. The heatmap shows which layer shaped each point. |
| `PCG 03 · Shaders` | The six material balls, then back to the hero | A custom GLSL shader paints the stone from 3D noise and height, with six material classes — from metal to a gas giant with flowing bands. |
| `Edit · Shape` | Shape sliders | Every layer is exposed as a slider. Under Shape, noise strength, scale and octaves set how rough the fractal noise is; digit strength sets how hard the digits push the surface, and resolution sets the mesh detail. |
| `PCG 02 · Density & CSG · PCG 04 · Distributions` | Turn on volcano, then ridge, with Structure on | Volcanoes, basins, caves and mountain ridges are scattered over the surface by count and clustering, then added or carved into the shape. |
| `Edit · Appearance` | Stone colours and height tint | Under Appearance, each stone color is pinned to an altitude, so the shader blends a gradient from the lowest valleys to the highest peaks. Height tint and surface grain then add shading and fine texture. |
| `PCG 04 · Vector fields & particles` | Show particles; switch the field | The atmosphere is a particle haze moved by a vector field: curl noise pulls it into filaments, and you choose how it drifts: a spinning vortex, free-swirling curl noise, or a steady wind. |
| `Interior` | Cutaway → layers → open one | Inside, crust, mantle and core follow the terrain above them, and each layer can be pulled out and opened. |
| `DOC 02 · Debug — Collision radii & event log` | Stellar system, **Collide with…**, the hit in the log | In the stellar system, fossils orbit on their own tracks. When two meet, they merge into a planet — and the impact leaves an imprint that carries the fossil's memory. |
| `Voronoi fracture` | Structure on → **Crack & shatter** | Finally, the crust can break. A Voronoi diagram on the sphere decides where: wide rifts open first, finer cracks branch off them, and the stone splits apart along exactly those cells. |

## 3. Experience (1:00)

| On screen | Voice-over |
|-----------|------------|
| Debug off. Fly to another system and back | Each fossil can live in its own star system, and you can fly between them. |
| Surface walk: follow the mist, open a mark, read the card | Down on a formed planet, mist guides you to the imprints. Touch one, and the memory rises again: *"[YOUR NOTE]"* |
| The hero shatters, holds, and comes back together | The record outlasts the moment. Data Fossil asks what is left of a memory when only the number remains. |

**End card:** `Data Fossil — pwb-data-fossil.web.app — Procedural World Building, Design Tech 2026`
