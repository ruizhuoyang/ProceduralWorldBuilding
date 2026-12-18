Data Fossil
===========

*A number you care about becomes a stone — then a planet that keeps a record of everything that hits it.*

Final project for **DESIGN 6197/4197 — Procedural World Building**, Fall 2026.

**Live:** https://pwb-data-fossil.web.app · **Video:** [watch](https://drive.google.com/file/d/1UQfMeBAsYIQbPRW3432c7rscnxt_nxFb/view) · **Docs:** [docs/](../docs/README.md) · **Tutorials:** [docs/tutorials/](../docs/tutorials/README.md) · **Course README:** [../README.md](../README.md)

<table>
<tr>
<td width="100%" valign="top"><img src="../docs/assets/app/home.webp" width="100%" alt="The home page. Press Enter to begin"><br><sub>The home page. Press Enter to begin</sub></td>
</tr>
</table>

> *What survives of a piece of data once the reason we kept it has faded?*

**Contents:** [Seven fossils](#seven-fossils) · [Concept](#concept) · [The journey](#the-journey) · [1 Make a stone](#1--make-a-stone) · [2 Give it air](#2--give-it-air) · [3 Cut it open](#3--cut-it-open) · [4 Set it in orbit](#4--set-it-in-orbit) · [5 Walk on it](#5--walk-on-it) · [6 Tools](#6--tools) · [7 Debug layers](#7--debug-layers) · [Save](#save-and-share) · [Documentation](#documentation) · [How it's built](#how-its-built) · [Run](#how-to-run) · [Deploy](#how-to-deploy)

---

## Seven fossils

Seven numbers, each saved as a fossil. Everything you see comes from the digits and the settings; nothing is modelled by hand.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/fossils/6072623930.webp" width="100%" alt="6072623930 · rock in coral and blue, one octave of noise, so the folds stay soft"><br><sub><b>6072623930</b> · rock in coral and blue, one octave of noise, so the folds stay soft</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/fossils/1208.webp" width="100%" alt="1208 · ochre rock under still, white dust"><br><sub><b>1208</b> · ochre rock under still, white dust</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/fossils/0612.webp" width="100%" alt="0612 · seven octaves of noise, pale peaks over dark valleys"><br><sub><b>0612</b> · seven octaves of noise, pale peaks over dark valleys</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/fossils/10044.webp" width="100%" alt="10044 · liquid, blue to violet"><br><sub><b>10044</b> · liquid, blue to violet</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/fossils/666.webp" width="100%" alt="666 · blue rock in a white wind"><br><sub><b>666</b> · blue rock in a white wind</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/fossils/123.webp" width="100%" alt="123 · volcanoes and a basin, in red haze"><br><sub><b>123</b> · volcanoes and a basin, in red haze</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/fossils/14850.webp" width="100%" alt="14850 · metal with mountain ridges. Digit Strength is 0, so its number shapes only the seed"><br><sub><b>14850</b> · metal with mountain ridges. Digit Strength is 0, so its number shapes only the seed</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/app/tray.webp" width="100%" alt="All seven in the tray, with 0612 open"><br><sub>All seven in the tray, with 0612 open</sub></td>
</tr>
</table>

---

## Concept

Rock stands for deep geological time. Digital information can be overwritten or deleted in an instant, yet once it is uploaded or stored in a database it seems to acquire an almost "eternal" life. How does it exist after its original purpose has disappeared?

The project starts from personally meaningful numbers: phone numbers, birthdays, house numbers. They tie us to people, places and periods of our lives. A relationship ends or we leave a home, but the numbers stay in our memory and in our digital records.

Visitors enter a number and get a stone. It is a **digital fossil**: a lasting trace of information whose personal meaning may change or fade. Saved fossils become planets that orbit, collide and merge, and every impact leaves a crater that still remembers which number made it.

By bringing geological time into a digital medium, Data Fossil questions the promise of digital eternity and asks what survives when data remains but its meaning is no longer accessible.

---

## The journey

```mermaid
flowchart LR
  N[A number] --> A[Stone]
  A --> B[Air]
  A --> C[Interior]
  A --> D[Orbit]
  D -->|collision| E[Planet]
  E --> F[Walk to the record]
  F --> D
```

Press **Enter** on the home page. **View / Edit** at the top right opens the editor. The three buttons at the bottom right open the interior, the surface and the stellar system.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/app/about.webp" width="100%" alt="About: the idea and how it is built"><br><sub>About: the idea and how it is built</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/app/edit.webp" width="100%" alt="Edit: the palette that shapes the stone"><br><sub>Edit: the palette that shapes the stone</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/app/toolbar.webp" width="100%" alt="Toolbar: wireframe, mapping, crack, particles, spin, debug layers, reset view"><br><sub>Toolbar: wireframe, mapping, crack, particles, spin, debug layers, reset view</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/app/view-buttons.webp" width="100%" alt="Interior, Surface, Stellar system"><br><sub>Interior, Surface, Stellar system</sub></td>
</tr>
</table>

---

## 1 · Make a stone

Full walkthrough with every slider: [**The stone**](../docs/project/01-stone.md)

**Type a number.** The digits become a seed, and the same number with the same settings always gives the same stone.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/digits-type.webp" width="100%" alt="Type digits and an optional note. The default stone, 1208, is still on screen"><br><sub>Type digits and an optional note. The default stone, 1208, is still on screen</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/stone/digits-generate.webp" width="100%" alt="Generate rebuilds it from 2026"><br><sub>Generate rebuilds it from 2026</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/digits-colour.webp" width="100%" alt="Give it colour and shape"><br><sub>Give it colour and shape</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/stone/digits-save.webp" width="100%" alt="Save it. 2026 appears in the tray"><br><sub>Save it. 2026 appears in the tray</sub></td>
</tr>
</table>

**Shape it.** Digits push outward, then noise covers them.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/digit-strength-lo.webp" width="100%" alt="Digit Strength 0.00"><br><sub>Digit Strength 0.00</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/stone/digit-strength-hi.webp" width="100%" alt="Digit Strength 0.60: digit 6 breaks out on the left"><br><sub>Digit Strength 0.60: digit 6 breaks out on the left</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/octaves-lo.webp" width="100%" alt="1 octave of noise"><br><sub>1 octave of noise</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/stone/octaves-hi.webp" width="100%" alt="7 octaves of noise"><br><sub>7 octaves of noise</sub></td>
</tr>
</table>

**Add landforms.** Up to eight layers, each with count, cluster, strength and size.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/lf-volcano.webp" width="100%" alt="Volcano"><br><sub>Volcano</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/stone/lf-basin.webp" width="100%" alt="Basin"><br><sub>Basin</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/lf-cave.webp" width="100%" alt="Cave"><br><sub>Cave</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/stone/lf-ridge.webp" width="100%" alt="Mountain ridge"><br><sub>Mountain ridge</sub></td>
</tr>
</table>

**Colour it by height.** Each colour sits at its own altitude.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/color-pick.webp" width="100%" alt="Open a swatch"><br><sub>Open a swatch</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/stone/color-new.webp" width="100%" alt="Change the colour"><br><sub>Change the colour</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/color-alt.webp" width="100%" alt="Move it to another altitude"><br><sub>Move it to another altitude</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/stone/color-tint.webp" width="100%" alt="Lower Height Tint to mix the bands"><br><sub>Lower Height Tint to mix the bands</sub></td>
</tr>
</table>

**Choose a material.** Each one changes the shape rules as well as the surface. [All six, with their sliders →](../docs/project/materials.md)

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/material/metal.webp" width="100%" alt="Metal"><br><sub>Metal</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/material/rock.webp" width="100%" alt="Rock, recoloured"><br><sub>Rock, recoloured</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/material/liquid.webp" width="100%" alt="Liquid"><br><sub>Liquid</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/material/crystal.webp" width="100%" alt="Crystal"><br><sub>Crystal</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/material/ice.webp" width="100%" alt="Ice"><br><sub>Ice</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/material/gas.webp" width="100%" alt="Gas giant"><br><sub>Gas giant</sub></td>
</tr>
</table>

---

## 2 · Give it air

Full walkthrough: [**Atmosphere**](../docs/project/atmosphere.md)

Up to 36,000 particles drift over the surface, carried by one of three fields. Each image on the right lays 24 frames over each other, like a long exposure, so the paths show.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/particles/vortex.webp" width="100%" alt="Vortex spins around the axis"><br><sub><b>Vortex</b> spins around the axis</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/particles/vortex-trail.webp" width="100%" alt="Vortex, 24 frames"><br><sub>Vortex, 24 frames</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/particles/curl.webp" width="100%" alt="Curl noise twists into plumes"><br><sub><b>Curl noise</b> twists into plumes</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/particles/curl-trail.webp" width="100%" alt="Curl noise, 24 frames"><br><sub>Curl noise, 24 frames</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/particles/wind.webp" width="100%" alt="Wind piles up on one side"><br><sub><b>Wind</b> piles up on one side</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/particles/wind-trail.webp" width="100%" alt="Wind, 24 frames"><br><sub>Wind, 24 frames</sub></td>
</tr>
</table>

Amount, height, size, speed, glow and colour each have a control.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/particles/amount-lo.webp" width="100%" alt="Amount 0.20"><br><sub>Amount 0.20</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/particles/amount-hi.webp" width="100%" alt="Amount 2.00"><br><sub>Amount 2.00</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/particles/size-lo.webp" width="100%" alt="Size 0.08: dust"><br><sub>Size 0.08: dust</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/particles/size-hi.webp" width="100%" alt="Size 0.50: fog"><br><sub>Size 0.50: fog</sub></td>
</tr>
</table>

---

## 3 · Cut it open

Full walkthrough: [**The interior**](../docs/project/02-interior.md)

**Cutaway** removes a quarter of the planet. **Layers** pulls the shells apart, and clicking one opens it into a full sphere.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/interior/rock-cut.webp" width="100%" alt="Cutaway"><br><sub>Cutaway</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/interior/rock-layers.webp" width="100%" alt="Layers"><br><sub>Layers</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/interior/mantle.webp" width="100%" alt="One layer opened"><br><sub>One layer opened</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/interior/outer-core.webp" width="100%" alt="Another layer: the liquid outer core"><br><sub>Another layer: the liquid outer core</sub></td>
</tr>
</table>

Each material has its own layers.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/interior/metal-cut.webp" width="100%" alt="Metal"><br><sub>Metal</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/interior/liquid-cut.webp" width="100%" alt="Liquid"><br><sub>Liquid</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/interior/crystal-cut.webp" width="100%" alt="Crystal"><br><sub>Crystal</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/interior/ice-cut.webp" width="100%" alt="Ice"><br><sub>Ice</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/interior/gas-cut.webp" width="100%" alt="Gas giant"><br><sub>Gas giant</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/system/planet-interior.webp" width="100%" alt="A planet made from two stones"><br><sub>A planet made from two stones</sub></td>
</tr>
</table>

---

## 4 · Set it in orbit

Full walkthrough: [**The stellar system**](../docs/project/04-stellar-system.md)

Click fossils in the tray to place them around a star. Each has its own size, distance, shape, tilt and pace.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/system/one.webp" width="100%" alt="1208, the first stone in orbit"><br><sub>1208, the first stone in orbit</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/system/two.webp" width="100%" alt="666 takes a track further out"><br><sub>666 takes a track further out</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/system/ellipse.webp" width="100%" alt="An elliptical orbit"><br><sub>An elliptical orbit</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/system/star-menu.webp" width="100%" alt="Four kinds of star"><br><sub>Four kinds of star</sub></td>
</tr>
</table>

**Collide with…** sends one stone after another. Here 666 is sent after 1208.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/system/collide-1.webp" width="100%" alt="1. Choose the stone to send"><br><sub>1. Choose the stone to send</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/system/collide-2.webp" width="100%" alt="2. Pick a target"><br><sub>2. Pick a target</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/system/chase.webp" width="100%" alt="3. It gives chase"><br><sub>3. It gives chase</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/system/contact.webp" width="100%" alt="4. It catches up"><br><sub>4. It catches up</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/system/flash.webp" width="100%" alt="5. Contact"><br><sub>5. Contact</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/system/formed.webp" width="100%" alt="6. Planet 1"><br><sub>6. Planet 1</sub></td>
</tr>
</table>

---

## 5 · Walk on it

Full walkthrough: [**The surface**](../docs/project/03-surface.md)

**WASD** to walk, **Shift** to run, drag to look. Mist leads to the newest impact first, then back to the number the planet began from. Click a mark to open its memory card.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/surface/card.webp" width="100%" alt="The memory card of 666"><br><sub>The memory card of 666</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/surface/origin.webp" width="100%" alt="The origin: 1208"><br><sub>The origin: 1208</sub></td>
</tr>
</table>

Every material is a different place to stand.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/surface/rock.webp" width="100%" alt="Rock"><br><sub>Rock</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/surface/metal.webp" width="100%" alt="Metal"><br><sub>Metal</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/surface/liquid.webp" width="100%" alt="Liquid"><br><sub>Liquid</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/surface/crystal.webp" width="100%" alt="Crystal"><br><sub>Crystal</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/surface/ice.webp" width="100%" alt="Ice"><br><sub>Ice</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/surface/gas.webp" width="100%" alt="Gas giant"><br><sub>Gas giant</sub></td>
</tr>
</table>

---

## 6 · Tools

Full walkthrough: [**Tools**](../docs/project/05-tools.md)

The toolbar has ways to look at a stone, and one way to break it.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/tools/wireframe-on.webp" width="100%" alt="Wireframe"><br><sub>Wireframe</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/tools/mapping-on.webp" width="100%" alt="Show Mapping leads to each digit"><br><sub>Show Mapping leads to each digit</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/tools/crack-2.webp" width="100%" alt="Crack: lines that come from the same seed"><br><sub>Crack: lines that come from the same seed</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/tools/crack-4.webp" width="100%" alt="Shatter: the inside is exposed"><br><sub>Shatter: the inside is exposed</sub></td>
</tr>
</table>

---

## 7 · Debug layers

Full walkthrough: [**Debug layers**](../docs/project/06-debug.md)

**Timelapse build** adds one rule at a time. Orange is pushed out and blue is pushed in.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/debug/build-1.webp" width="100%" alt="Sphere"><br><sub>Sphere</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/debug/build-2.webp" width="100%" alt="+ Digits"><br><sub>+ Digits</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/debug/build-3.webp" width="100%" alt="+ Noise"><br><sub>+ Noise</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/debug/build-4.webp" width="100%" alt="+ Landforms"><br><sub>+ Landforms</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/debug/build-5.webp" width="100%" alt="+ Grain"><br><sub>+ Grain</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/debug/build-6.webp" width="100%" alt="+ Colour"><br><sub>+ Colour</sub></td>
</tr>
</table>

The panel can also write out the whole recipe, draw its structure, and follow a collision.

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/debug/rules.webp" width="100%" alt="Rules and parameters"><br><sub>Rules and parameters</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/debug/structure.webp" width="100%" alt="Digit centres and landform sites"><br><sub>Digit centres and landform sites</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/debug/radii.webp" width="100%" alt="Collision radii"><br><sub>Collision radii</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/debug/log.webp" width="100%" alt="Event log"><br><sub>Event log</sub></td>
</tr>
</table>

---

## Save and share

**Save** keeps up to 12 fossils in this browser. **Export STL** downloads the mesh. Sign in with Google for **Cloud Save / Cloud Load**, which syncs the tray and orbit settings to Firestore. See [FIREBASE.md](FIREBASE.md).

<table>
<tr>
<td width="50%" valign="top"><img src="../docs/assets/stone/save-after.webp" width="100%" alt="A saved fossil in the tray"><br><sub>A saved fossil in the tray</sub></td>
<td width="50%" valign="top"><img src="../docs/assets/system/saved.webp" width="100%" alt="A saved planet, kept above the fossils"><br><sub>A saved planet, kept above the fossils</sub></td>
</tr>
</table>

---

## Documentation

| Read | For |
|------|-----|
| [Making the world](../docs/project/README.md) | Every step and control, with images |
| [Docs index](../docs/README.md) | Algorithms, data structures, shaders, critique, style guide, tutorials |
| [Learning journey](../docs/analysis/learning-journey.md) | Where I started, what went wrong, what I learned |
| [Next: an open universe](../docs/planning/open-universe.md) | The plan for sharing star systems and colliding with other people's fossils |
| [Credits and AI use](../docs/credits.md) | What was made with AI, and what was downloaded |
| [Process log](../docs/analysis/process-log.md) | How the project changed, with turning points |

---

## How it's built

```mermaid
flowchart LR
  Digits[Digit string] --> Hash[FNV-1a seed]
  Digits --> Regions[Fibonacci digit regions]
  Hash --> Fbm[3D fBm noise]
  Hash --> Sites[Landform sites]
  Material[Planet material] --> Rules[Formation rules]
  Ico[Icosphere] --> Displace[Radial displacement]
  Fbm --> Displace
  Regions --> Displace
  Sites --> Displace
  Rules --> Displace
  Displace --> Mesh[Fossil mesh]
  Mesh --> Shader[Stone shader + BSDF]
  Material --> Shader
  Shader --> View[View / Edit]
  Mesh --> Surface[Surface walk + craters]
  Mesh --> Anatomy[Interior anatomy]
  Mesh --> Save[Save to tray]
  Save --> System[Stellar system]
  System --> Merge[Collision + accretion]
  Merge --> Surface
```

- **Stack:** React 19, Three.js r185, Vite, TypeScript; Firebase Auth + Firestore + Hosting.
- **Deterministic:** the same digits and settings always build the same mesh. `npm run check` runs a determinism self-check.
- **Shading:** one patched `MeshPhysicalMaterial` with a shader permutation per planet class (object-space 3D noise, no UV seams).
- **Effects:** point-sprite systems for nebula mist, collision debris, the grainy star, gas halos and the cloud sea; the starfield is its own render pass.

### Source map

| File | Role |
|------|------|
| `src/App.tsx` | App state: views, palettes, tray, stellar system, cloud sync |
| `src/components/FossilCanvas.tsx` | The Three.js scene: cameras, every view, surface walk, render loop |
| `src/components/Controls.tsx` | Edit palette |
| `src/components/SurfacePalette.tsx` | Planet material balls, formation zones and BSDF sliders |
| `src/components/OrbitPalette.tsx` | Stellar system palette: per-planet orbits, collide, rename |
| `src/components/MemoryCard.tsx` | Surface memory card for a landmark |
| `src/components/HomePage.tsx` | Landing page |
| `src/lib/hashDigits.ts` · `digitRegions.ts` | Digit seed and Fibonacci digit regions |
| `src/lib/noise3d.ts` · `landforms.ts` | 3D fBm; volcano / basin / cave / ridge layers |
| `src/lib/buildFossilGeometry.ts` | Builds the fossil mesh from digits, noise, landforms and material rules |
| `src/lib/surfaceMaterial.ts` · `stoneNoiseMaterial.ts` | Planet materials and the stone shader |
| `src/lib/iceShell.ts` | Ice relief: escarpments and snowy ridges |
| `src/lib/planetAnatomy.ts` | Interior: cutaway, exploded layers, layer focus |
| `src/lib/planetFormation.ts` · `fossilImprint.ts` | Formed planets, impact scars, craters, memory records |
| `src/lib/solarSystem.ts` · `orbit.ts` · `systemBodies.ts` | Stellar system, orbits, bodies and merging |
| `src/lib/encounterOrbit.ts` · `accretionAnim.ts` | Collision chase and accretion merge |
| `src/lib/gasHalo.ts` · `gasScape.ts` | Gas giant halo; gas giant surface (sky + cloud sea) |
| `src/lib/fxParticles.ts` · `grainStar.ts` · `cosmosSpace.ts` | Mist and debris; particle star; galaxy backdrop |
| `src/lib/atmosphere.ts` | Surface particles: veils, curl-noise flow |
| `src/lib/debugLayers.ts` | Debug heatmap, timelapse and collision radii |
| `src/lib/history.ts` · `cloudLibrary.ts` · `src/firebase.ts` | Local tray, Firestore sync, Firebase client |

---

## How to run

```powershell
cd data-fossil
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
|--------|--------------|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Type-check (`tsc -b`) and build into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run check` | Determinism self-check |

Cloud save is optional: copy `.env.example` to `.env.local` and fill the `VITE_FIREBASE_*` keys. Without them the app runs; only Google sign-in and Cloud Save/Load are off.

## How to deploy

Firebase project `procedural-world-buildin-f602c`, Hosting site `pwb-data-fossil` (set in `firebase.json`). Auth and Firestore are shared with the course project; see [FIREBASE.md](FIREBASE.md).

```powershell
cd data-fossil
npm run build
firebase deploy --only hosting                    # site only
firebase deploy --only hosting,firestore:rules    # when firestore.rules changed
```

The live URL stays **https://pwb-data-fossil.web.app**. The Firebase CLI must be signed in with an account that has access to the project.
