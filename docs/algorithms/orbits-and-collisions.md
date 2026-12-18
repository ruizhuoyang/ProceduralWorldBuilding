# Orbits and collisions

How fossils move, meet and merge. [Docs index](../README.md)

## Orbits

Each body follows a fixed ellipse with the star at one focus:

```text
r(θ)  = a(1 − e²) / (1 + e·cos θ)
speed = 0.42 / √a · pace
```

Outer planets move more slowly, as in a real system, but this is a simplification: the speed stays constant around an ellipse, and bodies do not attract each other.

## Arranging a meeting

**Collide with…** is planned, not steered. The mover takes the target's distance, eccentricity and tilt, gets a faster pace, and catches up along the shared track. The waiting time is the angle between them divided by the difference in speed, limited to 1.2–28 s.

## Contact test

Every frame, each pair of bodies is tested in world space:

```text
hit = distance ≤ radiusA + radiusB
   or (same track and less than 0.28 rad apart)
```

The second line catches fast bodies that would otherwise pass through each other between two frames. The test covers all pairs, which is fine for a tray of 12 fossils but would not scale to thousands.

```mermaid
flowchart LR
  A[Collide with...] --> B[Share the target's track]
  B --> C[Faster pace]
  C --> D{Touching?}
  D -->|no| C
  D -->|yes| E[Pick the survivor]
  E --> F[Write the mark]
  F --> G[Reshape the planet]
```

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/radii.webp" width="100%" alt="The contact test, drawn by Collision radii"><br><sub>The contact test, drawn by Collision radii</sub></td>
<td width="50%" valign="top"><img src="../assets/system/flash.webp" width="100%" alt="The hit"><br><sub>The hit</sub></td>
</tr>
</table>

## Merge

1. **Survivor.** The body with more source fossils, then more marks, then the larger size.
2. **Silhouette.** The absorbed fossil is rebuilt at low resolution and seen along its flight direction. The farthest point in each of 24 angular slices becomes the outline of the imprint.
3. **Record.** Digits, note, time, angle, speed and earlier impacts are written to a new mark ([data structures](../data-structures/README.md#planet-and-imprints)).
4. **Reshape.** With *n* impacts the planet grows by `1 + 0.085n` and blends toward a sphere by `1 − 0.62ⁿ`. Each imprint presses a shallow bowl and rim in the fossil's outline.

On the surface walk each impact also gets a crater: a parabolic bowl, an uneven rim, rayed ejecta and, for larger ones, a central peak. Faster impacts make wider craters.

**Code:** [orbit.ts](../../data-fossil/src/lib/orbit.ts) · [encounterOrbit.ts](../../data-fossil/src/lib/encounterOrbit.ts) · [solarSystem.ts](../../data-fossil/src/lib/solarSystem.ts) · [systemBodies.ts](../../data-fossil/src/lib/systemBodies.ts) · [fossilImprint.ts](../../data-fossil/src/lib/fossilImprint.ts) · [planetFormation.ts](../../data-fossil/src/lib/planetFormation.ts)
**See it:** Debug layers → **Collision radii** and **Event log**. Both use the same contact test as the simulation.
