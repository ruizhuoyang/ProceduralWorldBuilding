# Tutorials — Data Fossil (final)

> **Status: outline.** Headings, steps and screenshot lists are in place. Screenshots and final wording are still to do (marked **TODO**).

How the final project uses each class of the course to turn a number into a stone, then a planet. Folders follow the slide decks, **Class 01–11**, with the same names as the [course tutorials](../../my-react-app/tutorials/README.md). Read these notes next to the app: every step names the control to click and the screenshot that shows the result.

**Live:** https://pwb-data-fossil.web.app · **Project README:** [data-fossil/README.md](../../data-fossil/README.md) · **Docs index:** [docs/README.md](../README.md)

---

## Contents

1. [The idea in one page](#1-the-idea-in-one-page)
2. [Class by class](#2-class-by-class)
3. [Process log](#3-process-log)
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

## 2. Class by class

✅ used · ◐ partly · — not used

| Class | Slide deck | Used | In Data Fossil |
|-------|------------|------|----------------|
| 01 | [Course intro · world building · tools](Class-01-Intro-World-Building/README.md) · [slides](https://www.figma.com/deck/POK6565upmCTz79sU6Q2ns/PWB---Class-01?node-id=1-42) | ✅ | The idea, the "big picture", repo and docs layout |
| 02 | [HTML/CSS/JS · React + Three.js · back end](Class-02-Web-React-Three/README.md) · [slides](https://www.figma.com/deck/PFjBPB5uuqJIZd3em9Kk7P/PWB---Class-02?node-id=16-302) | ✅ | Canvas, cameras, palettes, wireframe, grid and axes |
| 03 | [PCG 01 · Maps](Class-03-PCG01-Maps/README.md) · [slides](https://www.figma.com/deck/Hc8vcT9xVjjd1p3sT5xKgQ/PWB---Class-03?node-id=16-302) | ✅ | Digit seed, Fibonacci digit regions, 3D fBm, grain |
| 04 | [PCG 02 · Voxels · Back end](Class-04-PCG02-Voxels-Backend/README.md) · [slides](https://www.figma.com/deck/nGInnCOpuzyqmq9z8mFUod/PWB---Class-04?node-id=16-302) | ✅ | Radial field, landforms added / carved, interior layers; Firebase cloud save |
| 05 | [DOCS 01 · Markdown vault · PCG 03 · Shaders](Class-05-DOCS01-PCG03-Shaders/README.md) · [slides](https://www.figma.com/deck/XP1cVSq9wjUzFZuUn0ury1/PWB---Class-05?node-id=16-302) | ✅ | Stone shader, six planet materials; README and these notes |
| 06 | [PCG 04 · Distributions · paths · particles](Class-06-PCG04-Distributions/README.md) · [slides](https://www.figma.com/deck/U71zqbp10aK9ev95kpopkZ/PWB---Class-06?node-id=16-302) | ✅ | Landform scattering, atmosphere vector fields, mist ribbons, smoke, debris |
| 07 | [PCG 05 · Branching systems · branching worlds](Class-07-PCG05-Branching/README.md) · [slides](https://www.figma.com/deck/xDXfCIICzvjAIdfK8sfqht/PWB---Class-07?node-id=16-302) | ◐ | Branching cracks (Voronoi, not an L-system), surface LOD, collision history |
| 08 | [PCG 06 · Agents · Scale](Class-08-PCG06-Agents-Scale/README.md) · [slides](https://www.figma.com/deck/ZXPEZJjOz4JqAmhYm8KHW5/PWB---Class-08?node-id=16-302) | ◐ | Scale only. **No agents or flocking**: smoke and haze follow fields |
| 09 | [PCG 07 · City morphology · simulation](Class-09-PCG07-City/README.md) · [slides](https://www.figma.com/deck/N3QRa7XiCmWft4dtEmChNL/PWB---Class-09?node-id=16-302) | — | Not used: no inhabitants |
| 10 | [PCG 08 · Creatures · evolutionary solvers](Class-10-PCG08-Creatures/README.md) · [slides](https://www.figma.com/deck/8WMU4m21AqR9qvieLyVkvQ/PWB---Class-10?node-id=16-302) | ◐ | Genotype / phenotype as a way to describe digits → stone; no evolution |
| 11 | [DOC 02 · Debug / visualize](Class-11-DOC02-Debug/README.md) · [slides](https://www.figma.com/deck/2SRbDl6q3G44ISqXNXb4J2) | ✅ | Heatmap, rules, structure, timelapse, collisions, event log, performance |

## 3. Process log

How the idea and the app changed, with dates, failures and decisions: [process-log.md](../analysis/process-log.md).

## 4. Precedents and design position

Draft in [docs/analysis/precedents-and-position.md](../analysis/precedents-and-position.md). It covers the design position, tropes to avoid, precedents and originality.

## 5. Limits and open questions

- **Performance.** The surface walk and the particle systems are the heaviest parts. **TODO:** numbers from the performance overlay.
- **Legibility.** With landforms and materials on, it is hard to read the digits back from the shape. The mapping overlay and the debug Structure layer help, but only in Edit.
- **Staged collisions.** **Collide with…** plans the meeting point; bodies do not attract each other.
- **Private memories.** Fossils live in one browser or one account. There is no shared world where strangers' fossils meet.
- **Agents (Class 08).** Nothing in the world perceives or reacts to anything else.

Longer version and the plan for the rest: [docs/analysis/critique.md](../analysis/critique.md) · [docs/planning/backlog.md](../planning/backlog.md).

## 6. Screenshot plan

All tutorial screenshots go in `docs/assets/tutorials/`, named `cXX-NN-what.png` (for example `c03-02-fbm-only.png`), where `XX` is the slide deck number.

- Same hero fossil everywhere (the one from [final-video.md](../planning/final-video.md)), same window size (1920×1080), Edit palette open only when the step is about a control.
- Before / after pairs side by side in a two-column table.
- Each image gets one sentence: what changed, and which control changed it.

The shots for each class are listed in its page under **Screenshots to take**.
