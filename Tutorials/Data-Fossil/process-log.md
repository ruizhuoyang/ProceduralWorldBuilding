# Data Fossil — process log

> **Status: draft.** What changed and when comes from the git history (commit hashes in brackets). The **Why / what failed** column is yours to fill: it is the part the midterm marked as missing (*documentation*, *methodology*). Old screenshots can be recovered by checking out a commit in a scratch copy: `git worktree add ../df-old <hash>`.

[Index](README.md)

## Timeline

| Date | What changed | Why / what failed (TODO) | Image (TODO) |
|------|--------------|--------------------------|--------------|
| 2026-10-23 | Data Fossil starts as its own app next to the course world, with its own Firebase Hosting site and docs (`4a3cf0e`, `40d6128`) | Why leave the course terrain and start over? What was the first version of the idea? | First stone |
| 2026-11-09 | Google sign-in and Firestore save; first surface panorama (`28a4af9`, `98215e0`) | | |
| 2026-11-11 | Fossils collide in a solar system (`14fc652`); home page; a guide arrow on the surface leads to unviewed imprints; shared particle system for debris and mist (`308d18c`) | **Turning point 1** below | |
| 2026-11-18 | Deep-cosmos look, grainy particle sun, orange-gold UI; impact records (time, angle, speed, lineage) on a memory card; craters carved into a denser mesh (`b35149b`) | What did the earlier look get wrong? | Before / after |
| 2026-11-18 | Surface camera: field of view 100° → 68°, eye lowered to 0.016 so the planet reads large (`5087632`) | The wide view stretched the screen edges | Before / after |
| 2026-11-30 | Debug layers for Class 11: heatmap, timelapse, collision radii, event log, performance (`f352f17`) | The heatmap and the mesh now share one sampler, so the layer shows the real logic | |
| 2026-11-30 | Planet material palette: six classes in condensation order, each changing geometry as well as colour (`b4e415c`) | **Turning point 2** below | Six materials |
| 2026-11-30 | Flowing gas giants and a gas halo; snow-packed ice and the mountain ridge landform; ice loses the Voronoi plate grid for long meandering cracks (`ae7f8b2`, `f577cb1`, `82003f8`) | Why did the plate grid look wrong on ice? | |
| 2026-11-30 | Interior redrawn as an anatomy plate; particles changed into smoke, then reworked (`bec7ebf`, `4aedd2f`, `eee4008`) | What was wrong with the first particles? | |
| 2026-11-30 | Mapping callouts: each digit region gets a close-up tied to its spot (`3be2636`) | The `index:digit` tags were hard to read | |
| 2026-12-01 | Cracks and shatter; About page; Structure debug layer (`383397a`, `4a2f8f8`, `0aab99f`) | **Turning point 3** below | |
| 2026-12-16 | Debug layers refined (`0ff2886`) | | |

## Turning points

**TODO:** one paragraph and one before / after image each. The first sentence of each is a suggestion; rewrite it.

1. **From a stone to a record that receives other records (2026-11-11).** The first version ended when the stone was made. Collisions gave the fossil a history: the survivor keeps the other's number and note as a crater.
2. **From colours to formation rules (2026-11-30).** Materials started as looks. Ordering them like a protoplanetary disk (metal near the star, gas giants far out) and making each one change the geometry tied the visuals to a rule.
3. **From showing the result to showing the rules (2026-11-30 → 12-01).** Debug layers, the Structure layer and the About page explain how the stone is made. This answers the midterm "overall understanding" score.

## Feedback received

| When | From | Feedback | What I changed |
|------|------|----------|----------------|
| Midterm | Jose | Concept, design (precedents, position, originality), documentation and methodology rated *Poor*; modelling rated *Great* | See [midterm-response.md](../../data-fossil/docs/analysis/midterm-response.md) |
| **TODO** | Classmates | | |
