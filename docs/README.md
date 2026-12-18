# Data Fossil — docs

*A number you care about becomes a stone, then a planet that keeps a record of everything that hits it.*

**Question:** if a record outlasts the memory that gave it meaning, what has been preserved?

[Live site](https://pwb-data-fossil.web.app) · [Project README](../data-fossil/README.md) · [Repo home](../README.md)

## Start here

[**Making the world**](project/README.md) follows one number through the whole project:

| 1 | 2 | 3 | 4 |
|---|---|---|---|
| [![Stone](assets/20-digit-strength.webp)](project/01-stone.md) | [![Interior](assets/11-interior-cutaway.jpg)](project/02-interior.md) | [![Surface](assets/18-ridge-surface.jpg)](project/03-surface.md) | [![Stellar system](assets/23-stellar-tracks.webp)](project/04-stellar-system.md) |
| [**The stone**](project/01-stone.md) — digits build the shape | [**The interior**](project/02-interior.md) — layers under the crust | [**The surface**](project/03-surface.md) — walking to the records | [**The stellar system**](project/04-stellar-system.md) — stones merge into planets |

## Folders

```text
docs/
├── project/           The world: four steps, then topography, populations, atmosphere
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
| [**Project**](project/README.md) | [1 Stone](project/01-stone.md) · [2 Interior](project/02-interior.md) · [3 Surface](project/03-surface.md) · [4 Stellar system](project/04-stellar-system.md) · [Topography](project/topography.md) · [Populations](project/populations.md) · [Atmosphere](project/atmosphere.md) |
| **Algorithms** | [Displacement field](algorithms/displacement-field.md) · [Distributions](algorithms/distributions.md) · [Voronoi fracture](algorithms/voronoi-fracture.md) · [Orbits and collisions](algorithms/orbits-and-collisions.md) |
| **Data structures** | [Fossil, planet, imprint, save format](data-structures/README.md) |
| **Shaders** | [Stone, smoke and particles](shaders/README.md) |
| **Analysis / critique** | [Critique](analysis/critique.md) · [Precedents and design position](analysis/precedents-and-position.md) · [Process log](analysis/process-log.md) |
| **Style guide** | [Visual and interface rules](style-guide/README.md) |
| **Tutorials** | [Class by class](tutorials/README.md) |
| **Planning** | [Backlog](planning/backlog.md) · [Final video](planning/final-video.md) |

These docs cover Data Fossil only. Notes for the course app are in [my-react-app/tutorials](../my-react-app/tutorials/README.md).
