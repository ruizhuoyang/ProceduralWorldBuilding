# Data Fossil — docs

*A number you care about becomes a stone, then a planet that keeps a record of everything that hits it.*

**Question:** if a record outlasts the memory that gave it meaning, what has been preserved?

[Live site](https://pwb-data-fossil.web.app) · [Project README](../data-fossil/README.md) · [Repo home](../README.md)

## Start here

[**Making the world**](project/README.md) follows one number through the whole project:

<table>
<tr>
<td width="50%" valign="top"><img src="assets/stone/digits-colour.webp" width="100%" alt="1 · The stone — digits build the shape"><br><sub><b>1 · The stone</b> — digits build the shape</sub></td>
<td width="50%" valign="top"><img src="assets/interior/rock-cut.webp" width="100%" alt="2 · The interior — layers under the crust"><br><sub><b>2 · The interior</b> — layers under the crust</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="assets/surface/approach.webp" width="100%" alt="3 · The surface — walking to the records"><br><sub><b>3 · The surface</b> — walking to the records</sub></td>
<td width="50%" valign="top"><img src="assets/system/chase.webp" width="100%" alt="4 · The stellar system — stones merge into planets"><br><sub><b>4 · The stellar system</b> — stones merge into planets</sub></td>
</tr>
</table>

[1 Stone](project/01-stone.md) · [2 Interior](project/02-interior.md) · [3 Surface](project/03-surface.md) · [4 Stellar system](project/04-stellar-system.md) · [5 Tools](project/05-tools.md) · [6 Debug layers](project/06-debug.md) · [Materials](project/materials.md) · [Atmosphere](project/atmosphere.md)

## Folders

```text
docs/
├── project/           The world: four steps, tools, debug layers, then materials, topography, populations, atmosphere
├── algorithms/        How shapes, positions, cracks and collisions are computed
├── data-structures/   What a fossil, a planet and an imprint are made of
├── shaders/           The GLSL behind stone, smoke and stars
├── analysis/          Critique, design position, process log
├── style-guide/       Colour, type and interface rules
├── tutorials/         How each class of the course is used, Class 01–11
├── planning/          Backlog and final video
└── assets/            Images
```

| Folder | Pages |
|--------|-------|
| [**Project**](project/README.md) | [1 Stone](project/01-stone.md) · [2 Interior](project/02-interior.md) · [3 Surface](project/03-surface.md) · [4 Stellar system](project/04-stellar-system.md) · [5 Tools](project/05-tools.md) · [6 Debug layers](project/06-debug.md) · [Materials](project/materials.md) · [Topography](project/topography.md) · [Populations](project/populations.md) · [Atmosphere](project/atmosphere.md) |
| **Algorithms** | [Displacement field](algorithms/displacement-field.md) · [Distributions](algorithms/distributions.md) · [Voronoi fracture](algorithms/voronoi-fracture.md) · [Orbits and collisions](algorithms/orbits-and-collisions.md) |
| **Data structures** | [Fossil, planet, imprint, save format](data-structures/README.md) |
| **Shaders** | [Stone, smoke and particles](shaders/README.md) |
| **Analysis / critique** | [Critique](analysis/critique.md) · [Precedents and design position](analysis/precedents-and-position.md) · [Process log](analysis/process-log.md) |
| **Style guide** | [Visual and interface rules](style-guide/README.md) |
| **Tutorials** | [Class by class](tutorials/README.md) |
| **Planning** | [Backlog](planning/backlog.md) · [Final video](planning/final-video.md) |

These docs cover Data Fossil only. Notes for the course app are in [my-react-app/tutorials](../my-react-app/tutorials/README.md).
