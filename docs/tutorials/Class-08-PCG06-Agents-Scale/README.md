# Class 08 — PCG 06: Agents · Scale

*Data Fossil: no agents; scale of the planet, the orbit and the walker*

[← Class 07](../Class-07-PCG05-Branching/README.md) · [Index](../README.md) · [Class 09 →](../Class-09-PCG07-City/README.md)

**Slides:** [Class 08 — PCG 06: Agents · Scale](https://www.figma.com/deck/ZXPEZJjOz4JqAmhYm8KHW5/PWB---Class-08?node-id=16-302)

## In one breath

Data Fossil has **no agents and no flocking**. Its moving things follow fields or planned paths, and none of them perceives the others. **Scale** is used: the planet's size, the walker's eye height and the formation zones in AU are set relative to each other.

## From the slides → in Data Fossil

| Slides | Data Fossil | Is it the slide technique? |
|--------|-------------|----------------------------|
| Flocking (separation, alignment, cohesion) | Smoke columns over impact marks (`markPlumes.ts`): puffs on twisting helices, shaped by a noise field and leaning in the wind | **No.** No puff knows where its neighbours are |
| Particles that react to each other | Atmosphere haze (`atmosphere.ts`): each particle reads a vortex / curl / wind field | **No.** Vector field (Class 06), not agents |
| Steering behaviours: seek, pursue | **Collide with…** (`encounterOrbit.ts`): the mover's orbit is planned to reach the target's phase, then it speeds up | **Partly.** A planned pursuit, not a steering loop |
| Event log, state labels | Debug **Event log** (HIT, Merge) | Debug tool (Class 11) |
| Define a scale | Planet radius ≈ 1; walker eye height 0.016 (`SURFACE_EYE_HEIGHT`); 68° field of view (`SURFACE_FOV`) | **Yes** |
| Objects proportional to the scale | Smoke columns 0.42 tall, so they rise over the horizon from far away | **Yes** |
| Resolution follows scale and camera | Denser mesh for the surface walk (`SURFACE_MESH_DETAIL`), see [Class 07](../Class-07-PCG05-Branching/README.md) | **Yes** |
| Real-world scale | Planet materials placed by formation zone in AU: frost line, habitable zone (`SurfacePalette.tsx`) | **Yes**, as a diagram |

## Steps

1. **Scale on the surface.** Go to **Surface**: with a low eye and a wide view, the planet reads large and the horizon stays level.
2. **Smoke columns.** Walk towards an imprint: the column shows where it is from far away. This is not flocking: each puff follows its own path and never looks at its neighbours.
3. **Formation zones.** In **Planet material**, the AU axis with the frost line and habitable zone.
4. **Possible extension (not built).** Flocking debris or dust after a collision: separation, alignment, cohesion, so the cloud stays together and drifts. It stays on the [backlog](../../planning/backlog.md).

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/system/formed.webp" width="100%" alt="Planet 1 from space, before landing"><br><sub>Planet 1 from space, before landing</sub></td>
<td width="50%" valign="top"><img src="../../assets/surface/approach.webp" width="100%" alt="The horizon, with smoke rising behind it"><br><sub>The horizon, with smoke rising behind it</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/surface/column.webp" width="100%" alt="A smoke column close up"><br><sub>A smoke column close up</sub></td>
<td width="50%" valign="top"><img src="../../assets/material/rock.webp" width="100%" alt="Planet materials, placed by distance from the star"><br><sub>Planet materials, placed by distance from the star</sub></td>
</tr>
</table>

## Code

`src/lib/markPlumes.ts` · `src/lib/atmosphere.ts` · `src/lib/encounterOrbit.ts` · `src/components/FossilCanvas.tsx` (`SURFACE_EYE_HEIGHT`, `SURFACE_FOV`) · `src/components/SurfacePalette.tsx`

## Related

- Course version: [Procedural World Class 08](../../../my-react-app/tutorials/Class-08-PCG06-Agents-Scale/README.md)
