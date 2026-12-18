# Critique

What works, what does not, and what each choice cost. [Docs index](../README.md)

**The question:** if a record outlasts the memory that gave it meaning, what has been preserved?

## What works

- **The rule carries the idea.** A number always gives the same stone, so the stone really is a record of the number.
- **Collisions change the meaning, not only the look.** After a merge the number stops being the planet's name and becomes something to look for on its surface.
- **The rules can be inspected.** The debug layers read the same code that builds the mesh and tests for contact.

## What does not work yet

| Problem | Why | What could help |
|---------|-----|-----------------|
| **Hard to read the number back** | Noise and landforms cover the digit bumps | A number-reading view that survives landforms; the mapping overlay only partly does this |
| **The fossil metaphor stops at the surface** | Interior layers come from the material, not from past collisions | One buried layer per impact |
| **Meaning does not really fade** | The note is kept word for word; a planet drops its oldest marks after eight, silently | Let notes wear away with each merge |
| **Collisions are staged** | Bodies follow set tracks and do not attract each other | Gravity between bodies |
| **Every memory is private** | Fossils live in one browser or one account | A shared system where strangers' fossils meet |
| **Nothing is alive** | No agents; particles follow fields | Debris that flocks before it settles |

## Trade-offs

| Choice | Gained | Cost |
|--------|--------|------|
| One radius per direction | Simple, fast, no holes in the mesh | No overhangs or real caves |
| Colour from 3D noise in the shader | No seams, no textures | Heavy for each pixel |
| Particles moved on the CPU | Easy to change and debug | Limits how many there can be |
| Planned chases | A collision always happens when asked for | Not a simulation |
| Six materials with formation rules | Every planet class behaves differently | Draws attention to astronomy and away from the number |

## Not measured yet

Frame rates for the surface walk and for heavy particle settings. The performance overlay shows them; they still need to be written down.

**See also:** [Precedents and design position](precedents-and-position.md) · [Process log](../../../Tutorials/Data-Fossil/process-log.md) · [Backlog](../planning/backlog.md)
