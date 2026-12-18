# 2 · The interior

Cutting the stone open to see its layers. [← The stone](01-stone.md) · [Making the world](README.md) · Next: [The surface →](03-surface.md)

Rock keeps its record in layers, so the first thing to do with a fossil is to look inside.

## Step 1 · Open it

The three buttons at the bottom right change the view. The first one is **Interior**.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/app/view-buttons.webp" width="100%" alt="Interior, Surface and Stellar system"><br><sub>Interior, Surface and Stellar system</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/rock-cut.webp" width="100%" alt="Cutaway: a quarter is removed and each layer is named"><br><sub>Cutaway: a quarter is removed and each layer is named</sub></td>
</tr>
</table>

The view is drawn like an anatomy plate. This is 6072623930. Crust and mantle follow every lump above them; deeper layers become rounder, until the core is a ball.

## Step 2 · Pull the layers apart

Press **Layers** at the bottom. The shells lift away from each other, crust at the top and core at the bottom.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/interior/rock-opening.webp" width="100%" alt="The shells begin to separate"><br><sub>The shells begin to separate</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/rock-layers.webp" width="100%" alt="All four, in order"><br><sub>All four, in order</sub></td>
</tr>
</table>

## Step 3 · Open one layer

Click a layer or its name. It closes into a full sphere, with a card giving its depth and a short note. **← All layers** goes back.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/interior/crust.webp" width="100%" alt="Crust"><br><sub>Crust</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/mantle.webp" width="100%" alt="Mantle: hot rock"><br><sub>Mantle: hot rock</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/interior/outer-core.webp" width="100%" alt="Outer core: liquid metal"><br><sub>Outer core: liquid metal</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/inner-core.webp" width="100%" alt="Inner core: solid iron"><br><sub>Inner core: solid iron</sub></td>
</tr>
</table>

## Six kinds of interior

The layers depend on the [material](materials.md). Cutaway on the left, the same planet pulled apart on the right.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/interior/metal-cut.webp" width="100%" alt="Metal: crust, silicate mantle, molten iron, solid iron–nickel"><br><sub>Metal: crust, silicate mantle, molten iron, solid iron–nickel</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/metal-layers.webp" width="100%" alt="14850"><br><sub>14850</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/interior/liquid-cut.webp" width="100%" alt="Liquid: surface ocean, deep ocean, high-pressure ice, rocky core"><br><sub>Liquid: surface ocean, deep ocean, high-pressure ice, rocky core</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/liquid-layers.webp" width="100%" alt="10044"><br><sub>10044</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/interior/crystal-cut.webp" width="100%" alt="Crystal: quartz crust, silica melt, magma, metal"><br><sub>Crystal: quartz crust, silica melt, magma, metal</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/crystal-layers.webp" width="100%" alt="10044 as crystal"><br><sub>10044 as crystal</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/interior/ice-cut.webp" width="100%" alt="Ice: ice shell, hidden ocean, rocky mantle, iron and rock"><br><sub>Ice: ice shell, hidden ocean, rocky mantle, iron and rock</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/ice-layers.webp" width="100%" alt="10044 as ice"><br><sub>10044 as ice</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/interior/gas-cut.webp" width="100%" alt="Gas giant: cloud deck, molecular hydrogen, metallic hydrogen, rock and ice"><br><sub>Gas giant: cloud deck, molecular hydrogen, metallic hydrogen, rock and ice</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/gas-layers.webp" width="100%" alt="10044 as a gas giant"><br><sub>10044 as a gas giant</sub></td>
</tr>
</table>

## How deep the number goes

A digit that is a mountain on the crust is a gentle swell in the mantle and nothing at the centre. Going down, the number fades out.

## What it does not show

The layers depend on the material, not on the planet's history. Past collisions leave no buried layers, although the geological metaphor suggests they should. See the [critique](../analysis/critique.md).

**Code:** [planetAnatomy.ts](../../data-fossil/src/lib/planetAnatomy.ts)
