# Data Fossil — process log

What changed, when and why. For the personal side, read the [learning journey](learning-journey.md). Dates and commits come from the git history. [Docs index](../README.md)

## Before Data Fossil

| Date | What changed in the course app | Commit |
|------|--------------------------------|--------|
| 2026-09-02 | First React and Three.js page | `788e7bb` |
| 2026-09-09 | Scene controls and hydraulic erosion | `0960b79` |
| 2026-09-22 | Google login; terrain settings are saved | `bd1d575` |
| 2026-09-30 | Voxel terrain with flowing water | `35b00c2` |
| 2026-10-07 | Water shaders on the voxel terrain | `400c03e` |

## Timeline

| Date | What changed | Why, or what failed | Commit |
|------|--------------|---------------------|--------|
| 2026-10-23 | Data Fossil starts as its own app, with its own hosting site and docs | Kept separate from the course world, so each can stand alone | `2aec744` `ab28e7e` |
| 2026-11-09 | Google sign-in and cloud save; first surface view | — | `e88fb7c` `e3e12fa` |
| 2026-11-11 | Fossils collide in a solar system; home page; a guide leads to marks not yet visited | **Turning point 1** | `3084803` `876fee4` |
| 2026-11-18 | Dark cosmos, particle sun, amber interface; impact records and real craters | The light studio suited a stone, not a planet | `771a7c8` |
| 2026-11-18 | Surface field of view 100° → 68°, lower eye, slower walk | The wide view stretched the screen edges and the planet felt small | `272a5b7` |
| 2026-11-30 | Debug layers: heatmap, timelapse, collision radii, event log | Mesh and heatmap now share one sampler, so the layer shows the real logic | `44c1026` |
| 2026-11-30 | Six planet materials | **Turning point 2** | `b3e68ce` |
| 2026-11-30 | Flowing gas giants; the escape tail becomes a circling halo | Gas now stays bound and is wound into spirals | `0dbfe41` |
| 2026-11-30 | Snow-covered ice, mountain ridge; plate grid dropped | The grid tiled the globe; real ice cracks wander and branch | `b5fda15` `c884333` |
| 2026-11-30 | Liquid planets held still and solid while walking | The moving surface swallowed the camera and showed floating shards | `c884333` |
| 2026-11-30 | Interior redrawn as an anatomy plate; particles become smoke | Soft round sprites stacked up like cotton; one shared noise field gives folds | `558cf36` `f82a54d` `7cce292` |
| 2026-11-30 | Digit mapping uses close-ups with leader lines | Replaced the small `index:digit` tags | `2903a1d` |
| 2026-12-01 | Crack and shatter; About page; Structure layer | **Turning point 3** | `ef3605d` `3db5bf8` `3d32a2f` |
| 2026-12-16 | Debug layers refined | — | `6aca4fb` |

## Turning points

1. **From a stone to a record that receives other records (11-11).** The first version ended when the stone was made. Collisions gave it a history: the survivor keeps the other fossil's number and note as a mark on its surface.
2. **From colours to formation rules (11-30).** A material used to be a look. Ordering materials like a young solar system, from metal near the star to gas giants far out, and letting each change the geometry, tied appearance to a rule.
3. **From showing the result to showing the rules (11-30 to 12-01).** The debug layers, Structure view and About page explain how a stone is made, for people who see only the finished thing.

## After the midterm

The midterm asked most for a clearer concept and design position, use of precedents, and documentation of the process. Since then: the [design position and precedents](precedents-and-position.md), a [critique](critique.md), this log, and [docs](../README.md) for the algorithms, data structures and shaders.
