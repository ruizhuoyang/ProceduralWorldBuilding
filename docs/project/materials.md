# Materials

Six kinds of planet, and what each one does to the stone. [Docs index](../README.md) · [← Back to the stone](01-stone.md#step-7--choose-a-material)

In **Edit → Planet material**, click a ball to apply it and click it again to go back to plain stone. They are ordered by distance from a star, the way materials condense in a young solar system. The small diagram under the balls shows each one's zone.

A material brings its own colours, which you can change afterwards. All images below are 10044. On the left is the material and its facts, on the right its sliders.

## Metal

Dense and low, with flattened relief. Patches of oxide break up the shine.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/metal.webp" width="100%" alt="Metal"><br><sub>Metal</sub></td>
<td width="50%" valign="top"><img src="../assets/material/metal-sliders.webp" width="100%" alt="Metallic, roughness, clearcoat, reflections"><br><sub>Metallic, roughness, clearcoat, reflections</sub></td>
</tr>
</table>

## Rock

The fullest relief: digits, noise and landforms all show. Here its stone colours have been changed to rust and sand.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/rock.webp" width="100%" alt="Rock"><br><sub>Rock</sub></td>
<td width="50%" valign="top"><img src="../assets/material/rock-sliders.webp" width="100%" alt="Relief, roughness, metallic, sheen"><br><sub>Relief, roughness, metallic, sheen</sub></td>
</tr>
</table>

## Liquid

A surface cannot hold sharp grain if it flows, so it stays smooth and moves slowly. It bends light like water.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/liquid.webp" width="100%" alt="Liquid"><br><sub>Liquid</sub></td>
<td width="50%" valign="top"><img src="../assets/material/liquid-sliders.webp" width="100%" alt="Transmission, refraction (IOR), thickness, iridescence, sparkle"><br><sub>Transmission, refraction (IOR), thickness, iridescence, sparkle</sub></td>
</tr>
</table>

## Crystal

The mesh is rebuilt with large flat faces. Some of them catch the light and flash.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/crystal.webp" width="100%" alt="Crystal"><br><sub>Crystal</sub></td>
<td width="50%" valign="top"><img src="../assets/material/crystal-sliders.webp" width="100%" alt="Facet density sets how many faces there are"><br><sub>Facet density sets how many faces there are</sub></td>
</tr>
</table>

## Ice

Warm ice relaxes, so the stone sinks toward a sphere. Long cracks wander across packed snow.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/ice.webp" width="100%" alt="Ice"><br><sub>Ice</sub></td>
<td width="50%" valign="top"><img src="../assets/material/ice-sliders.webp" width="100%" alt="Relief, roughness, sheen, sparkle"><br><sub>Relief, roughness, sheen, sparkle</sub></td>
</tr>
</table>

## Gas giant

No solid ground and almost no relief. Cloud bands flow past one storm, and gas circles the planet in a wide disk.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/gas.webp" width="100%" alt="Gas giant"><br><sub>Gas giant</sub></td>
<td width="50%" valign="top"><img src="../assets/material/gas-sliders.webp" width="100%" alt="Circling gas, cloud bands, oblateness"><br><sub>Circling gas, cloud bands, oblateness</sub></td>
</tr>
</table>

Each material also has its own [layers inside](02-interior.md#six-kinds-of-interior) and its own [ground to walk on](03-surface.md#six-kinds-of-ground).

**Code:** [surfaceMaterial.ts](../../data-fossil/src/lib/surfaceMaterial.ts) · [stoneNoiseMaterial.ts](../../data-fossil/src/lib/stoneNoiseMaterial.ts) · [iceShell.ts](../../data-fossil/src/lib/iceShell.ts)
