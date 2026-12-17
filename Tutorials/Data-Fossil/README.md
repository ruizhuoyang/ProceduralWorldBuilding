# Tutorials — Data Fossil (final)

> **Status: outline.** Headings, steps and screenshot lists are in place. Screenshots and final wording are still to do (marked **TODO**).

How the final project reuses each course technique to turn a number into a stone, then a planet. Read these notes next to the app: every step names the control to click and the screenshot that shows the result.

**Live:** https://pwb-data-fossil.web.app · **Project README:** [data-fossil/README.md](../../data-fossil/README.md) · **Course notes:** [Procedural World tutorials](../Procedural-World/README.md)

---

## Contents

1. [The idea in one page](#1-the-idea-in-one-page)
2. [Class-by-class tutorials](#2-class-by-class-tutorials)
3. [Process log: how the project changed](#3-process-log)
4. [Precedents and design position](#4-precedents-and-design-position)
5. [Limits and open questions](#5-limits-and-open-questions)
6. [Screenshot plan](#6-screenshot-plan)

---

## 1. The idea in one page

*If a record outlasts the memory that gave it meaning, what has been preserved?*

A number you care about (a birthday, an old address) is hashed into a seed. The digits push on an icosphere, noise and landforms roughen it, a shader paints it, and the result is a **digital fossil**. Fossils orbit a star, collide and merge into planets; every impact leaves an imprint that still carries the absorbed number and its note.

```mermaid
flowchart LR
  N[Number + note] --> S[Seed]
  S --> G[Stone geometry]
  G --> M[Material / shader]
  M --> T[Tray]
  T --> O[Orbit]
  O --> C[Collision]
  C --> P[Planet with imprints]
  P --> W[Surface walk: read the memory]
```

**TODO:** one hero image: the same stone from number → stone → planet → imprint.

## 2. Class-by-class tutorials

| Class | Slides | Tutorial | Technique in Data Fossil |
|-------|--------|----------|--------------------------|
| 01 | Intro, world building, tools | [Concept and repo](Class-01-Concept-and-Repo/README.md) | The idea, the "big picture", repo and docs layout |
| 02 | React + Three.js, back end | [Three.js scene](Class-02-Three-Scene/README.md) | Canvas, cameras, palettes, wireframe, grid and axes |
| 03 | PCG 01 · Maps | [Noise stone](Class-03-Noise-Stone/README.md) | Digit seed, Fibonacci digit regions, 3D fBm, grain |
| 04 | PCG 02 · Voxels, CSG · Firebase | [Density and Firebase](Class-04-Density-and-Firebase/README.md) | Radial field, landforms added / carved, interior layers; cloud save |
| 05 | DOCS 01 · PCG 03 · Shaders | [Shaders and docs](Class-05-Shaders-and-Docs/README.md) | Stone shader, six planet materials, gas bands, ice |
| 06 | PCG 04 · Distributions / Paths / Particles | [Particles and paths](Class-06-Particles-and-Paths/README.md) | Landform scattering, atmosphere vector fields, mist ribbons, debris |
| 07 | PCG 05 · Branching, LOD | [Branching cracks and LOD](Class-07-Branching-Cracks-and-LOD/README.md) | Voronoi rifts with branching cracks, shatter, surface LOD |
| 11 | DOC 02 · Debug / visualize | [Debug layers](Class-11-Debug-Layers/README.md) | Heatmap, rules, structure, timelapse, collisions, event log, performance |

Classes 08–10 (agents, cities, creatures) are not used. Possible links, not built: **08 Scale** — formation zones in AU and surface eye height; **10 Genotype / phenotype** — the digits are the genotype, the stone is the phenotype. **TODO:** decide whether to write these up as reflections or leave them out.

## 3. Process log

How the idea and the app changed, with dates, failures and decisions: [process-log.md](process-log.md).

## 4. Precedents and design position

**TODO:** this section answers the midterm feedback on precedents, tropes and originality. For each precedent: what it is, what I took, what I changed.

| Precedent | What it does | What Data Fossil takes | What it changes |
|-----------|--------------|------------------------|-----------------|
| **TODO** e.g. a procedural planet generator (No Man's Sky, Sebastian Lague's solar system) | Planets from seeds | Seeded, deterministic planets | The seed is a personal number, and collisions keep memories |
| **TODO** a geological reference (core samples, strata, fossils) | | | |
| **TODO** a data / memory art reference | | | |
| **TODO** *Microscope* (Class 07) | Collective world history | | |

**Design position (TODO, 3–4 sentences):** what Data Fossil argues about digital permanence, and which clichés it avoids ("pretty procedural planet", "data visualisation as decoration").

## 5. Limits and open questions

**TODO:** answers the midterm "self-critical" and "methodology" feedback. Starting list:

- Performance: surface walk and particle counts on slow laptops (show the performance overlay).
- The link between the number and the final shape is hard to read once landforms and materials are on: how much of the digits survives?
- Collisions are staged (**Collide with…**) rather than simulated.
- Memories are private to one browser or one account; there is no shared world yet.

## 6. Screenshot plan

All tutorial screenshots go in `data-fossil/docs/assets/tutorials/`, named `cXX-NN-what.png` (for example `c03-02-fbm-only.png`). One rule for all of them:

- Same hero fossil everywhere (the one from [final-review.md](../../data-fossil/docs/final-review.md)), same window size (1920×1080), Edit palette open only when the step is about a control.
- Before / after pairs side by side in a two-column table.
- Each image gets one sentence: what changed, and which control changed it.

The per-class lists of shots are in each class tutorial under **Screenshots to take**.
