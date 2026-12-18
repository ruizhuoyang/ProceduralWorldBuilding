# 5 · Tools

The toolbar at the top right: ways to look at a stone, and one way to break it. [← The stellar system](04-stellar-system.md) · [Making the world](README.md) · Next: [Debug layers →](06-debug.md)

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/app/toolbar.webp" width="100%" alt="From left to right: wireframe, mapping, crack, particles, spin, debug layers, reset view"><br><sub>From left to right: wireframe, mapping, crack, particles, spin, debug layers, reset view</sub></td>
<td width="50%"></td>
</tr>
</table>

None of these tools changes the saved stone. Every image on this page is 0612, and the amber frame marks the button being used.

**On this page:** [Wireframe](#wireframe) · [Show Mapping](#show-mapping) · [Crack and shatter](#crack-and-shatter) · [Particles](#particles) · [Spin](#spin) · [Reset view](#reset-view)

## Wireframe

Shows the triangles the stone is made of. Use it to check **Resolution**, or to see how far the ground has been pushed.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/tools/wireframe-off.webp" width="100%" alt="Off"><br><sub>Off</sub></td>
<td width="50%" valign="top"><img src="../assets/tools/wireframe-on.webp" width="100%" alt="On"><br><sub>On</sub></td>
</tr>
</table>

## Show Mapping

Finds the digits. Each digit gets a card with a close-up of its place, its latitude, longitude and height. A line joins the card to the stone. Cards fade when their digit is on the far side, so turn the stone to find them all.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/tools/mapping-off.webp" width="100%" alt="Off"><br><sub>Off</sub></td>
<td width="50%" valign="top"><img src="../assets/tools/mapping-on.webp" width="100%" alt="On: the line leads to a digit on this side"><br><sub>On: the line leads to a digit on this side</sub></td>
</tr>
</table>

## Crack and shatter

Splits the stone along lines that come from its seed, so the same stone always breaks the same way. Cracks spread first, and after about four seconds the plates come apart. Press the button again to put it back together.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/tools/crack-1.webp" width="100%" alt="1. Press the button"><br><sub>1. Press the button</sub></td>
<td width="50%" valign="top"><img src="../assets/tools/crack-2.webp" width="100%" alt="2. Glowing cracks spread"><br><sub>2. Glowing cracks spread</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/tools/crack-3.webp" width="100%" alt="3. The plates come loose"><br><sub>3. The plates come loose</sub></td>
<td width="50%" valign="top"><img src="../assets/tools/crack-4.webp" width="100%" alt="4. The inside is exposed"><br><sub>4. The inside is exposed</sub></td>
</tr>
</table>

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/tools/reassembled.webp" width="100%" alt="5. Press again: the stone is whole"><br><sub>5. Press again: the stone is whole</sub></td>
<td width="50%"></td>
</tr>
</table>

**How it is computed:** [Voronoi fracture](../algorithms/voronoi-fracture.md)

## Particles

Shows or hides the haze without opening the editor. Whether it moves depends on **Motion** in the editor. See [Atmosphere](atmosphere.md).

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/tools/particles-off.webp" width="100%" alt="Hidden"><br><sub>Hidden</sub></td>
<td width="50%" valign="top"><img src="../assets/tools/particles-on.webp" width="100%" alt="Shown"><br><sub>Shown</sub></td>
</tr>
</table>

## Spin

Turns the planet on its axis, or holds it still. It is on when you enter in View and off in Edit, so the stone does not move while you work on it.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/tools/spin-1.webp" width="100%" alt="Spinning"><br><sub>Spinning</sub></td>
<td width="50%" valign="top"><img src="../assets/tools/spin-2.webp" width="100%" alt="Seven seconds later"><br><sub>Seven seconds later</sub></td>
</tr>
</table>

## Reset view

Brings the camera back after you have turned or zoomed.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/tools/reset-1.webp" width="100%" alt="Turned and zoomed in"><br><sub>Turned and zoomed in</sub></td>
<td width="50%" valign="top"><img src="../assets/tools/reset-2.webp" width="100%" alt="After Reset view"><br><sub>After Reset view</sub></td>
</tr>
</table>

**Code:** [ViewportToolbar.tsx](../../data-fossil/src/components/ViewportToolbar.tsx) · [FossilCanvas.tsx](../../data-fossil/src/components/FossilCanvas.tsx)
