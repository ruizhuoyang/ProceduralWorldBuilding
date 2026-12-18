# Populations

What there is more than one of, how many, and what decides where it goes. [Docs index](../README.md)

Data Fossil has no plants, animals or people. What fills it is **records**: fossils, the planets they become, and the marks they leave on each other.

## Records

| Population | How many | Placed by |
|------------|----------|-----------|
| Digits on a stone | 1–16 | Golden-angle spiral, in reading order |
| Fossils in the tray | Up to 12 | The visitor saves them |
| Planets in a system | The visitor decides | Next free orbit track |
| Marks on a planet | Latest 8 | One where the fossil began, then one per collision |

This population shrinks as it goes: every collision turns two bodies into one. What grows is how much each survivor carries.

## Landforms

1–14 sites per layer before clustering, up to 8 layers. Overlapping sites are rejected ([how](../algorithms/distributions.md#landform-sites)).

## Particles

| System | Count | Moved by |
|--------|-------|----------|
| Atmosphere | 3,960 by default, 36,000 at most | Curl noise plus the chosen field |
| Memory column | 620 per mark | Three twisted strands leaning in the wind |
| Guide mist | 1,500 on 7 ribbons | Paths spiralling toward a mark |
| Gas giant halo | 16,000 alone, 5,000 each in a system | Orbits: inner gas laps outer gas |
| Star | 30,000 | Spins faster near the core |
| Galaxy, nebulae, stars | About 284,000 | Still |

Nothing here senses or reacts to a neighbour. The smoke may look like a flock, but every particle follows a field or a path on its own. Flocking debris is in the [backlog](../planning/backlog.md).

The stone is the same every time; some effects, such as smoke and debris, use unseeded random numbers and differ slightly on each run.
