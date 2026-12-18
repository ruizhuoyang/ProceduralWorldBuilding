# Atmosphere

The particle system, and the other air, smoke and sky in the project. [Docs index](../README.md)

Haze has two jobs: it gives a stone the presence of a planet, and on the ground it **leads you to the memories**.

**On this page:** [Turn it on](#turn-it-on) · [Three fields](#three-fields) · [Sliders](#sliders) · [On the surface](#on-the-surface) · [Gas giants](#gas-giants) · [Space](#space)

## Turn it on

The controls are in **Edit → Atmosphere**. **Visible** shows the particles; **Motion** lets them move or freezes them.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/off.webp" width="100%" alt="666 without particles"><br><sub>666 without particles</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/on.webp" width="100%" alt="The same stone with particles"><br><sub>The same stone with particles</sub></td>
</tr>
</table>

## Three fields

A field is a rule that says which way a particle moves at each place. There are three.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/menu.webp" width="100%" alt="Choosing a field"><br><sub>Choosing a field</sub></td>
<td width="50%" valign="top"><img src="../assets/fossils/666.webp" width="100%" alt="666 as it was saved, in the wind field"><br><sub>666 as it was saved, in the wind field</sub></td>
</tr>
</table>

Each row shows one field. On the left is a single moment. On the right, 24 frames are laid over each other like a long exposure, so the paths show. The stone and the other settings are the same.

**Vortex** spins the haze around the vertical axis. It forms an even ring.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/vortex.webp" width="100%" alt="Vortex"><br><sub>Vortex</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/vortex-trail.webp" width="100%" alt="Vortex, 24 frames"><br><sub>Vortex, 24 frames</sub></td>
</tr>
</table>

**Curl noise** has no direction of its own. The haze gathers into plumes that twist away from the stone.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/curl.webp" width="100%" alt="Curl noise"><br><sub>Curl noise</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/curl-trail.webp" width="100%" alt="Curl noise, 24 frames"><br><sub>Curl noise, 24 frames</sub></td>
</tr>
</table>

**Wind** pushes everything one way. The haze leaves one side bare and piles up on the other.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/wind.webp" width="100%" alt="Wind"><br><sub>Wind</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/wind-trail.webp" width="100%" alt="Wind, 24 frames"><br><sub>Wind, 24 frames</sub></td>
</tr>
</table>

All three also carry some curl, so the haze never moves in plain straight lines.

## Sliders

| Control | Range | Default |
|---------|-------|---------|
| Amount | 0–2 | 0.22 |
| Height | 0–0.18 | 0.03 |
| Size | 0–0.5 | 0.22 |
| Speed | 0–1.2 | 0.32 |
| Glow | 0.1–1 | 0.38 |

**Amount:** how many particles there are, up to 36,000.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/amount-lo.webp" width="100%" alt="0.20"><br><sub>0.20</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/amount-hi.webp" width="100%" alt="2.00"><br><sub>2.00</sub></td>
</tr>
</table>

**Height:** how far they float above the ground.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/height-lo.webp" width="100%" alt="0.000"><br><sub>0.000</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/height-hi.webp" width="100%" alt="0.180"><br><sub>0.180</sub></td>
</tr>
</table>

**Size:** small values look like dust, large ones like fog.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/size-lo.webp" width="100%" alt="0.08"><br><sub>0.08</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/size-hi.webp" width="100%" alt="0.50"><br><sub>0.50</sub></td>
</tr>
</table>

**Speed:** how hard the field pushes.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/speed-lo.webp" width="100%" alt="0.10"><br><sub>0.10</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/speed-hi.webp" width="100%" alt="1.20"><br><sub>1.20</sub></td>
</tr>
</table>

**Glow:** how bright they are. Overlapping particles add up, so dense haze turns white.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/glow-lo.webp" width="100%" alt="0.10"><br><sub>0.10</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/glow-hi.webp" width="100%" alt="1.00"><br><sub>1.00</sub></td>
</tr>
</table>

**Color:** one colour for the whole layer.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/particles/color-white.webp" width="100%" alt="White haze on 666"><br><sub>White haze on 666</sub></td>
<td width="50%" valign="top"><img src="../assets/particles/color-orange.webp" width="100%" alt="The same haze in orange"><br><sub>The same haze in orange</sub></td>
</tr>
</table>

## On the surface

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/surface/column.webp" width="100%" alt="A memory column over an opened mark, with guide mist along the ridge"><br><sub>A memory column over an opened mark, with guide mist along the ridge</sub></td>
<td width="50%" valign="top"><img src="../assets/surface/approach.webp" width="100%" alt="The same place before the mark is opened"><br><sub>The same place before the mark is opened</sub></td>
</tr>
</table>

| Element | What it tells you |
|---------|-------------------|
| **Guide mist** | Seven ribbons flow toward a mark. Follow the flow |
| **Memory column** | Rises from a mark when it is opened, in the absorbed fossil's colour at the base and fading to white |
| **Ground spiral** | Coloured arms around each mark, visible before you reach it |

The first version used soft round sprites and looked like cotton. The [wisp shader](../shaders/README.md#wisp-shader) replaced them with one shared field of folds and filaments.

## Gas giants

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/gas.webp" width="100%" alt="From space"><br><sub>From space</sub></td>
<td width="50%" valign="top"><img src="../assets/surface/gas.webp" width="100%" alt="From inside"><br><sub>From inside</sub></td>
</tr>
</table>

A gas giant is all atmosphere. From space it has moving bands, one storm and a wide disk of circling gas, whose inner part overtakes the outer part until the streams wind into spirals. From inside there is a warm turbulent sky over a sea of clouds. An earlier version had a tail of escaping gas; the disk replaced it.

## Space

The galaxy is made of real points at different depths instead of a painted sky, so nearby stars shift as the camera moves. It is drawn in its own pass, so the surface walk can keep a very short near distance without losing depth precision.

**Code:** [atmosphere.ts](../../data-fossil/src/lib/atmosphere.ts) · [mistRibbons.ts](../../data-fossil/src/lib/mistRibbons.ts) · [markPlumes.ts](../../data-fossil/src/lib/markPlumes.ts) · [gasHalo.ts](../../data-fossil/src/lib/gasHalo.ts) · [gasScape.ts](../../data-fossil/src/lib/gasScape.ts) · [cosmosSpace.ts](../../data-fossil/src/lib/cosmosSpace.ts)
