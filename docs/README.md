# Data Fossil — docs

*A number you care about becomes a stone, then a planet that keeps a record of everything that hits it.*

**Question:** if a record outlasts the memory that gave it meaning, what has been preserved?

[Live site](https://pwb-data-fossil.web.app) · [Video](https://drive.google.com/file/d/1UQfMeBAsYIQbPRW3432c7rscnxt_nxFb/view) · [Project README](../data-fossil/README.md) · [Repo home](../README.md)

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

## Contents

### About the project

| Page | What it contains |
|------|------------------|
| [Learning journey](analysis/learning-journey.md) | Where I started, what went wrong, what I learned, where I ended up |
| [Credits and AI use](credits.md) | Which AI tools did what; fonts and libraries |
| [Precedents and design position](analysis/precedents-and-position.md) | What the project claims, and the works it learned from |
| [Critique](analysis/critique.md) | What works, what does not, and what each choice cost |
| [Process log](analysis/process-log.md) | Dated list of changes, failures and turning points |

### Making the world

| Page | What it contains |
|------|------------------|
| [Overview](project/README.md) | The whole route on one page |
| [1 · Stone](project/01-stone.md) | Every control that turns a number into a stone, with before and after |
| [2 · Interior](project/02-interior.md) | Cutting a planet open, layer by layer |
| [3 · Surface](project/03-surface.md) | Walking on a planet and finding its records |
| [4 · Stellar system](project/04-stellar-system.md) | Orbits, stars, and two stones becoming one |
| [5 · Tools](project/05-tools.md) | Wireframe, mapping, crack and shatter, particles, spin |
| [6 · Debug layers](project/06-debug.md) | Seeing each rule at work, measured frame rates, and what that revealed |
| [Materials](project/materials.md) | Six kinds of planet and their sliders |
| [Topography](project/topography.md) | Digits, noise, landforms and craters as ground |
| [Populations](project/populations.md) | Everything there is more than one of, and what places it |
| [Atmosphere](project/atmosphere.md) | The particle system: vortex, curl noise and wind |

### How it works

| Page | What it contains |
|------|------------------|
| [Displacement field](algorithms/displacement-field.md) | The formula from digits to shape, with its parameters |
| [Distributions](algorithms/distributions.md) | Placing digits, landforms and particles on a sphere |
| [Voronoi fracture](algorithms/voronoi-fracture.md) | Where cracks run and how the stone comes apart |
| [Orbits and collisions](algorithms/orbits-and-collisions.md) | Paths, the chase, the hit and the merge |
| [Data structures](data-structures/README.md) | What a fossil, a planet and a mark store |
| [Shaders](shaders/README.md) | The GLSL behind stone, smoke and stars |

### Course and design

| Page | What it contains |
|------|------------------|
| [Tutorials](tutorials/README.md) | How each class, 01 to 11, is used in the project |
| [Style guide](style-guide/README.md) | Colour, type and interface rules |
| [Next: an open universe](planning/open-universe.md) | The plan for after the course: visiting and colliding with other people's systems |
| [Backlog](planning/backlog.md) | What is next, done and dropped |
| [Final video](planning/final-video.md) | The video, its plan and its script |

These docs cover Data Fossil only. Notes for the course app are in [my-react-app/tutorials](../my-react-app/tutorials/README.md).
