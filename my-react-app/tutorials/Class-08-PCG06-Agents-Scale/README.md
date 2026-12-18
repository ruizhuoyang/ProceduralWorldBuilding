# Class 08 — PCG 06: Agents · Scale

*Procedural World: not built in the course app*

[← Class 07](../Class-07-PCG05-Branching/README.md) · [Index](../README.md) · [Class 09 →](../Class-09-PCG07-City/README.md)

**Slides:** [Class 08 — PCG 06: Agents · Scale](https://www.figma.com/deck/ZXPEZJjOz4JqAmhYm8KHW5/PWB---Class-08?node-id=16-302)

## From the slides

**Agents.** Simple rules, complex behaviour: Craig Reynolds' **flocking** (separation, alignment, cohesion), **stigmergy** (termites and ants leaving pheromone trails), crowd simulation, **finite state machines**, perception (cones of vision, hearing range), steering behaviours (predator / prey), behaviour trees and a hierarchy of needs (*The Sims*).

**Scale.** Choose a scale to work at, keep objects proportional to it (as in an architectural drawing), and connect resolution to scale and camera position.

## Assignments

Done in [Data Fossil](../../../docs/tutorials/Class-08-PCG06-Agents-Scale/README.md):

- [x] Define a scale to work at
- [x] Make objects proportional to it
- [x] Connect resolution to scale and camera position

Not attempted: agents. Neither world has inhabitants, so there is no state machine, flocking or ecosystem.

## In this project

The weather particles of [Class 06](../Class-06-PCG04-Distributions/particles-vector-fields.md) follow a vector field; they do not see or react to each other, so they are not agents. For how scale is handled in the final project, see [Data Fossil Class 08](../../../docs/tutorials/Class-08-PCG06-Agents-Scale/README.md).
