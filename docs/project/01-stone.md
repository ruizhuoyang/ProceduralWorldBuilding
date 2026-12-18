# 1 · The stone

How a number becomes a stone, one control at a time. [Making the world](README.md) · Next: [The interior →](02-interior.md)

<table>
<tr>
<td width="100%" valign="top"><img src="../assets/app/edit.webp" width="100%" alt="The editor, with fossil 666 open. Every control in this page is in the palette on the right. An amber frame in a screenshot marks the control being described."><br><sub>The editor, with fossil 666 open. Every control in this page is in the palette on the right. An amber frame in a screenshot marks the control being described.</sub></td>
</tr>
</table>

**On this page:** [Number](#step-1--type-a-number) · [Digits](#step-2--find-the-digits-in-the-stone) · [Shape](#step-3--shape-it) · [Landforms](#step-4--add-landforms) · [Colour](#step-5--colour-it-by-height) · [Light](#step-6--set-the-light) · [Material](#step-7--choose-a-material) · [Save](#step-8--save-it) · [Watch it being built](#watch-it-being-built) · [Break it](#break-it)

## Step 1 · Type a number

Choose a number that meant something: a birthday, an old address, a phone number. Add a note about why it mattered, then press **Generate**. The note never changes the shape. The stone knows *what* the number is, not *why* you kept it.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/digits-type.webp" width="100%" alt="1. Type up to 16 digits and an optional note"><br><sub>1. Type up to 16 digits and an optional note</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/digits-generate.webp" width="100%" alt="2. Generate builds a plain stone from the digits"><br><sub>2. Generate builds a plain stone from the digits</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/digits-colour.webp" width="100%" alt="3. Colour and shape make it yours"><br><sub>3. Colour and shape make it yours</sub></td>
<td width="50%" valign="top"><img src="../assets/app/library.webp" width="100%" alt="4. Save it when it looks right"><br><sub>4. Save it when it looks right</sub></td>
</tr>
</table>

The digits are hashed into one value, the seed, and every later choice about the stone reads from it. The same number with the same settings always gives the same stone. Generate also resets the other controls to their defaults.

## Step 2 · Find the digits in the stone

Each digit gets a place on a spiral around the stone and pushes the ground outward there. A 9 is a peak; a 0 stays flat. **Show Mapping** draws a line to each digit. **Digit Strength** sets how far they push.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/mapping.webp" width="100%" alt="Show Mapping on 0612. Each card is one digit, with its latitude, longitude and height."><br><sub>Show Mapping on 0612. Each card is one digit, with its latitude, longitude and height.</sub></td>
<td width="50%" valign="top"><img src="../assets/fossils/0612.webp" width="100%" alt="The same stone with mapping off"><br><sub>The same stone with mapping off</sub></td>
</tr>
</table>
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
<td width="50%" valign="top"><img src="../assets/stone/tint-hi.webp" width="100%" alt="Height Tint at 1.00 ties every colour to its height"><br><sub>Height Tint at 1.00 ties every colour to its height</sub></td>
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
<td width="50%" valign="top"><img src="../assets/app/edit.webp" width="100%" alt="Axes and World on"><br><sub>Axes and World on</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/world.webp" width="100%" alt="Both off"><br><sub>Both off</sub></td>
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
<td width="50%" valign="top"><img src="../assets/app/library.webp" width="100%" alt="Save and Export STL, at the end of the palette"><br><sub>Save and Export STL, at the end of the palette</sub></td>
<td width="50%" valign="top"><img src="../assets/app/tray.webp" width="100%" alt="Seven saved fossils in the tray. Click one to bring it back."><br><sub>Seven saved fossils in the tray. Click one to bring it back.</sub></td>
</tr>
</table>

## Watch it being built

**Debug layers → Timelapse build** adds one layer at a time. This is 123. The layers go in this order for a reason: digits go in first and are covered by everything after them, like a fossil under sediment.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/build-1.webp" width="100%" alt="1. An even ball. Nothing recorded yet"><br><sub>1. An even ball. Nothing recorded yet</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/build-2.webp" width="100%" alt="2. Digits: the data itself"><br><sub>2. Digits: the data itself</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/build-3.webp" width="100%" alt="3. Noise: time wearing it down"><br><sub>3. Noise: time wearing it down</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/build-4.webp" width="100%" alt="4. Landforms: events larger than the data"><br><sub>4. Landforms: events larger than the data</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/build-5.webp" width="100%" alt="5. Grain: the texture of rock"><br><sub>5. Grain: the texture of rock</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/build-6.webp" width="100%" alt="6. Colour"><br><sub>6. Colour</sub></td>
</tr>
</table>

The **heatmap** shows how much each layer moved the ground. Orange is pushed out, blue is pushed in, black is unchanged. The bars give each layer's share of the whole: in 123, noise makes 75% of the relief and the digits only 3%.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/dominant.webp" width="100%" alt="Dominant: the layer that moved each point most"><br><sub>Dominant: the layer that moved each point most</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/digits.webp" width="100%" alt="Digits only"><br><sub>Digits only</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/fbm.webp" width="100%" alt="Noise only"><br><sub>Noise only</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/land.webp" width="100%" alt="Landforms only"><br><sub>Landforms only</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/grain.webp" width="100%" alt="Grain only"><br><sub>Grain only</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/perf.webp" width="100%" alt="Performance overlay, in the same panel (0612)"><br><sub>Performance overlay, in the same panel (0612)</sub></td>
</tr>
</table>

Two more views explain the rules. **Rules & parameters** writes out the whole recipe. **Structure** draws the digit centres and landform sites on the stone. **Wireframe**, in the toolbar, shows the mesh.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/debug/rules.webp" width="100%" alt="Rules & parameters"><br><sub>Rules & parameters</sub></td>
<td width="50%" valign="top"><img src="../assets/debug/structure.webp" width="100%" alt="Structure"><br><sub>Structure</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/wireframe.webp" width="100%" alt="Wireframe"><br><sub>Wireframe</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/mapping.webp" width="100%" alt="Show Mapping"><br><sub>Show Mapping</sub></td>
</tr>
</table>

## Break it

**Crack & shatter** splits the stone along lines that come from the same seed, so the same stone always breaks the same way. Press the button again to reassemble it.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/crack-1.webp" width="100%" alt="1. Whole"><br><sub>1. Whole</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/crack-2.webp" width="100%" alt="2. Glowing cracks spread"><br><sub>2. Glowing cracks spread</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/crack-3.webp" width="100%" alt="3. The plates come loose"><br><sub>3. The plates come loose</sub></td>
<td width="50%" valign="top"><img src="../assets/stone/crack-4.webp" width="100%" alt="4. The inside is exposed"><br><sub>4. The inside is exposed</sub></td>
</tr>
</table>

**In detail:** [Displacement field](../algorithms/displacement-field.md) · [Distributions](../algorithms/distributions.md) · [Voronoi fracture](../algorithms/voronoi-fracture.md) · [Stone shader](../shaders/README.md) · [Topography](topography.md)
