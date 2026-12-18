# 1 · The stone

How a number becomes a stone, one control at a time. [Making the world](README.md) · Next: [The interior →](02-interior.md)

<table>
<tr>
<td width="100%" valign="top"><img src="../assets/app/edit.webp" width="100%" alt="The editor, with fossil 666 open. Every control in this page is in the palette on the right. An amber frame in a screenshot marks the control being described."><br><sub>The editor, with fossil 666 open. Every control in this page is in the palette on the right. An amber frame in a screenshot marks the control being described.</sub></td>
</tr>
</table>

**On this page:** [Number](#step-1--type-a-number) · [Digits](#step-2--find-the-digits-in-the-stone) · [Shape](#step-3--shape-it) · [Landforms](#step-4--add-landforms) · [Colour](#step-5--colour-it-by-height) · [Light](#step-6--set-the-light) · [Material](#step-7--choose-a-material) · [Save](#step-8--save-it)

## Step 1 · Type a number

Choose a number that meant something: a birthday, an old address, a phone number. Add a note about why it mattered, then press **Generate**. The note never changes the shape. The stone knows *what* the number is, not *why* you kept it.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/digits-type.webp" width="100%" alt="1. Type up to 16 digits and an optional note. The stone on screen is still the default, 1208"><br><sub>1. Type up to 16 digits and an optional note. The stone on screen is still the default, 1208</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/digits-generate.webp" width="100%" alt="2. Press Generate. The stone is rebuilt from 2026"><br><sub>2. Press Generate. The stone is rebuilt from 2026</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/digits-colour.webp" width="100%" alt="3. Give it colour and shape"><br><sub>3. Give it colour and shape</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/digits-save.webp" width="100%" alt="4. Save it. 2026 appears in the tray"><br><sub>4. Save it. 2026 appears in the tray</sub></td>
</tr>
</table>

The digits are hashed into one value, the seed, and every later choice about the stone reads from it. The same number with the same settings always gives the same stone. Generate also resets the other controls to their defaults.

## Step 2 · Find the digits in the stone

Each digit gets a place on a spiral around the stone and pushes the ground outward there. A 9 is a peak; a 0 stays flat. **Digit Strength** sets how far they push. To see which lump is which digit, use [Show Mapping](05-tools.md#show-mapping).

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/digit-strength-lo.webp" width="100%" alt="Digit Strength 0.00: the digits are hidden"><br><sub>Digit Strength 0.00: the digits are hidden</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/digit-strength-hi.webp" width="100%" alt="Digit Strength 0.60: digit 6 breaks out on the left"><br><sub>Digit Strength 0.60: digit 6 breaks out on the left</sub></td>
</tr>
</table>

## Step 3 · Shape it

Noise covers the digits with lumps and wrinkles, like time wearing the data down. Four sliders control it. Each pair below changes one slider on 0612 and leaves the rest alone.

**Noise Strength** is how deep the wrinkles go. At zero, only the digits are left on a smooth ball.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/noise-strength-lo.webp" width="100%" alt="0.00"><br><sub>0.00</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/noise-strength-hi.webp" width="100%" alt="0.55"><br><sub>0.55</sub></td>
</tr>
</table>

**Noise Scale** is how large each wrinkle is. Low values give a few broad swells, high values many small ones.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/noise-scale-lo.webp" width="100%" alt="0.60"><br><sub>0.60</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/noise-scale-hi.webp" width="100%" alt="4.00"><br><sub>4.00</sub></td>
</tr>
</table>

**Octaves** is how many layers of noise are added. Each layer is finer than the one before.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/octaves-lo.webp" width="100%" alt="1 layer: soft folds"><br><sub>1 layer: soft folds</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/octaves-hi.webp" width="100%" alt="7 layers: sharp, broken ridges"><br><sub>7 layers: sharp, broken ridges</sub></td>
</tr>
</table>

**Resolution** is how many triangles the stone is made of.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/resolution-lo.webp" width="100%" alt="8: the triangles are visible"><br><sub>8: the triangles are visible</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/resolution-hi.webp" width="100%" alt="40: smooth enough to hold fine detail"><br><sub>40: smooth enough to hold fine detail</sub></td>
</tr>
</table>

## Step 4 · Add landforms

Landforms are events larger than the data. There are four kinds, and up to eight layers can be stacked. Turn a layer on with its switch and open it to see its sliders. The stone here is 6072623930 with its noise turned down, so the landforms stand out.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/lf-volcano.webp" width="100%" alt="Volcano: a cone with a crater on top"><br><sub>Volcano: a cone with a crater on top</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/lf-basin.webp" width="100%" alt="Basin: a wide hollow with a raised rim"><br><sub>Basin: a wide hollow with a raised rim</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/lf-cave.webp" width="100%" alt="Cave: a long, steep-sided cut"><br><sub>Cave: a long, steep-sided cut</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/lf-ridge.webp" width="100%" alt="Mountain ridge: a curved chain of peaks"><br><sub>Mountain ridge: a curved chain of peaks</sub></td>
</tr>
</table>

Every layer has the same four sliders, shown here on the volcano layer.

| Slider | Low | High |
|--------|-----|------|
| **Count** | Fewer sites | More sites, kept apart from each other |
| **Cluster** | Spread around the stone | Gathered into a group |
| **Strength** | Barely raised | Tall or deep |
| **Size** | Narrow | Wide |

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/lf-count-lo.webp" width="100%" alt="Count 2"><br><sub>Count 2</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/lf-count-hi.webp" width="100%" alt="Count 14"><br><sub>Count 14</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/lf-cluster-lo.webp" width="100%" alt="Cluster 0.00"><br><sub>Cluster 0.00</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/lf-cluster-hi.webp" width="100%" alt="Cluster 0.92: the group sits on one side"><br><sub>Cluster 0.92: the group sits on one side</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/lf-strength-lo.webp" width="100%" alt="Strength 0.20"><br><sub>Strength 0.20</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/lf-strength-hi.webp" width="100%" alt="Strength 1.00"><br><sub>Strength 1.00</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/lf-size-lo.webp" width="100%" alt="Size 0.15"><br><sub>Size 0.15</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/lf-size-hi.webp" width="100%" alt="Size 1.00"><br><sub>Size 1.00</sub></td>
</tr>
</table>

## Step 5 · Colour it by height

A stone can have several colours, and each one sits at an altitude: 0 is the deepest valley, 1 the highest peak. Click a swatch to change the colour or move it up and down.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/color-pick.webp" width="100%" alt="1. Open a swatch"><br><sub>1. Open a swatch</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/color-new.webp" width="100%" alt="2. Pick a new colour: the peaks turn orange"><br><sub>2. Pick a new colour: the peaks turn orange</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/color-alt.webp" width="100%" alt="3. Lower its altitude to 0.45: the orange moves to the slopes"><br><sub>3. Lower its altitude to 0.45: the orange moves to the slopes</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/color-tint.webp" width="100%" alt="4. Lower Height Tint to 0.40: the bands start to mix"><br><sub>4. Lower Height Tint to 0.40: the bands start to mix</sub></td>
</tr>
</table>

**Height Tint** decides how strictly the colours follow height.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/tint-lo.webp" width="100%" alt="0.00: colours fall in loose patches"><br><sub>0.00: colours fall in loose patches</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/tint-hi.webp" width="100%" alt="1.00: dark valleys, pale peaks"><br><sub>1.00: dark valleys, pale peaks</sub></td>
</tr>
</table>

**Surface Grain** adds fine roughness, the texture of rock.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/grain-lo.webp" width="100%" alt="0.00"><br><sub>0.00</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/grain-hi.webp" width="100%" alt="1.60"><br><sub>1.60</sub></td>
</tr>
</table>

## Step 6 · Set the light

One slider sets the strength of the main light.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/light-lo.webp" width="100%" alt="Light 0.30"><br><sub>Light 0.30</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/light-hi.webp" width="100%" alt="Light 2.00"><br><sub>Light 2.00</sub></td>
</tr>
</table>

**Axes** and **World**, beside the palette, show the planet's axes and a ground grid to judge its tilt and size.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/axes-on.webp" width="100%" alt="Axes and World on"><br><sub>Axes and World on</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/axes-off.webp" width="100%" alt="The same stone with both off"><br><sub>The same stone with both off</sub></td>
</tr>
</table>

## Step 7 · Choose a material

A material turns the stone into a kind of planet. It changes the build rules as well as the surface: crystal breaks into flat faces, and a gas giant has almost no relief, so its number nearly disappears.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/material/metal.webp" width="100%" alt="Metal"><br><sub>Metal</sub></td>
<td width="50%" valign="top"><img src="../assets/material/rock.webp" width="100%" alt="Rock, recoloured"><br><sub>Rock, recoloured</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/material/liquid.webp" width="100%" alt="Liquid"><br><sub>Liquid</sub></td>
<td width="50%" valign="top"><img src="../assets/material/crystal.webp" width="100%" alt="Crystal"><br><sub>Crystal</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/material/ice.webp" width="100%" alt="Ice"><br><sub>Ice</sub></td>
<td width="50%" valign="top"><img src="../assets/material/gas.webp" width="100%" alt="Gas giant"><br><sub>Gas giant</sub></td>
</tr>
</table>

Each one has its own sliders. See [Materials](materials.md). Haze and smoke have their own page too: [Atmosphere](atmosphere.md).

## Step 8 · Save it

**Save** puts the stone in the tray at the bottom left, with its number, note, shape, colours and haze. The tray holds up to 12. **Export STL** downloads the mesh for 3D printing.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/save-before.webp" width="100%" alt="Save and Export STL are at the end of the palette. The tray is empty"><br><sub>Save and Export STL are at the end of the palette. The tray is empty</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/save-after.webp" width="100%" alt="After Save, 2026 waits in the tray"><br><sub>After Save, 2026 waits in the tray</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/app/tray.webp" width="100%" alt="A tray with seven fossils. 0612 is open"><br><sub>A tray with seven fossils. 0612 is open</sub></td>
<td width="50%" valign="top"><img src="../assets/app/tray-open.webp" width="100%" alt="Click another, 10044, to bring it back"><br><sub>Click another, 10044, to bring it back</sub></td>
</tr>
</table>

**Look closer:** [Tools](05-tools.md) for wireframe, mapping and breaking the stone · [Debug layers](06-debug.md) to watch it being built

**In detail:** [Displacement field](../algorithms/displacement-field.md) · [Distributions](../algorithms/distributions.md) · [Voronoi fracture](../algorithms/voronoi-fracture.md) · [Stone shader](../shaders/README.md) · [Topography](topography.md)
