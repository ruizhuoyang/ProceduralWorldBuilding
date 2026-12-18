Data Fossil
===========

*A number you care about becomes a stone — then a planet that keeps a record of everything that hits it.*

Final project for **DESIGN 6197/4197 — Procedural World Building**, Fall 2026.

**Live:** https://pwb-data-fossil.web.app · **Course README:** [../README.md](../README.md) · **Tutorials:** [../Tutorials/Data-Fossil](../Tutorials/Data-Fossil/README.md) · **Docs:** [docs/](docs/README.md)

![Data Fossil — home page](docs/assets/00-home.jpg)

> *What survives of a piece of data once the reason we kept it has faded?*

---

## Concept

Data Fossil explores how digital information persists over time through the metaphor of rock.

Rock stands for deep geological time; digital information can be refreshed, overwritten or deleted in an instant. Yet once it is uploaded to the cloud or stored in a database, it seems to acquire an almost "eternal" life. That apparent permanence raises a question: how does digital information ultimately exist after its original purpose or context has disappeared?

The project starts from personally meaningful numbers — phone numbers, birthdays, house numbers. These sequences tie us to people, places and periods of our lives. A relationship ends or we leave a home, but the numbers stay in our memory and in our digital records.

Visitors enter a number and get a stone. Each digit pushes on its geometry; procedural noise roughens its skin. The stone is a **digital fossil**: a lasting trace of information whose personal meaning may change or fade. Saved fossils can then become planets that orbit, collide and merge — and every impact leaves a crater that still remembers which number made it.

By bringing geological time into a digital medium, Data Fossil questions the promise of digital eternity and asks what survives when data remains but its meaning is no longer accessible.

---

## From a number to a planet

Everything is generated from the digits and a seed. Nothing is hand-modelled.

1. **Digits → seed.** The digit string (0–9, up to 16 digits, leading zeros count) is hashed (FNV-1a) into a seed, so the same number always gives the same stone.
2. **Digits → shape.** Each digit sits on a Fibonacci spiral over an icosphere and pushes the shell outward by `(d / 9) × digit strength`. A `9` makes a bulge; a `0` stays flat.
3. **Noise → skin.** Seeded 3D fBm wrinkles the surface; **landform layers** (volcano, basin, cave, mountain ridge) add local relief; a fine grain is added in the shader.
4. **Material → planet class.** One of six materials, ordered like the condensation sequence of a protoplanetary disk (metal, rock, liquid, crystal, ice, gas giant). Each one changes the *geometry* (formation rules) as well as the *look* (a principled-BSDF material).
5. **Save → tray → stellar system.** Saved fossils orbit a grainy particle star. A collision merges two bodies: the survivor keeps the other's digits and memory note as a crater on its surface.
6. **Explore.** Walk the surface, open the anatomy interior, or watch the system.

---

## Views

The bottom-right buttons switch views; **View / Edit** at the top right toggles the editor.

| View | What you see | How to use it |
|------|--------------|---------------|
| **Home** | The landing page with a slowly turning stone | **Enter** opens the app |
| **View** | The fossil turning in deep space | Drag to orbit, scroll to zoom |
| **Edit** | The same fossil with the palette on the right, world grid and axes | See *Edit palette* below |
| **Interior** | An anatomy plate of the planet's layers | **Cutaway / Layers** switch; click a layer to open it |
| **Surface** | Standing on the crust, low sun, craters at impact sites | **WASD** walk, **Shift** run, drag to look, click a landmark for its memory card |
| **Stellar system** | Saved fossils orbiting a star | Add fossils from the tray; orbit palette on the right |

### Interior — planet anatomy

![Cutaway](docs/assets/11-interior-cutaway.jpg)

A quarter of the planet is cut away. The two cut faces show its layers, each labelled with a leader line like an anatomy diagram:

- **Solid worlds** show crust, mantle, molten outer core and a solid metal inner core (the core is a real ball bulging into the cut). Ice, liquid, metal and crystal planets have their own layer stacks (e.g. ice shell → subsurface ocean → rocky mantle → core).
- **Layers follow the terrain.** The cut faces reach the stone's real outline. Crust and mantle bulge and dip with every lump; deeper layers round off until the core is a sphere.
- **Gas giants** are drawn as misty shells — cloud deck, molecular hydrogen, glowing metallic hydrogen, a small core — with drifting haze over the cut.

| Layers | One layer opened |
|--------|------------------|
| ![Layers](docs/assets/12-interior-layers.jpg) | ![Layer focus](docs/assets/13-interior-layer-focus.jpg) |

**Layers** animates the cutaway into an exploded plate: every shell shrinks to a curved slab and the slabs pull apart, crust on top, core at the bottom. **Click a slab** (or its label) to slide it to the centre and open it into a full sphere, with a card giving its depth and a short note. **← All layers** and **Cutaway** go back.

### Surface — walking a planet

| Mountain ridge on rock | Inside a gas giant |
|------------------------|--------------------|
| ![Ridge](docs/assets/18-ridge-surface.jpg) | ![Gas surface](docs/assets/16-gas-surface.jpg) |

- A low eye height and ~68° field of view so the planet reads large and the horizon stays level.
- A low-angle sun casts long shadows across the relief and the impact craters.
- **Each impact is a landmark.** Click it to open its memory card: the fossil's digits and note, latitude/longitude, when it struck, impact angle and speed, crater size, and its journey (shaped → set in orbit → struck the host).
- **Every planet class has its own environment.** A gas giant has no ground: you float over a sea of clouds under a warm, turbulent sky. A liquid planet is walked as solid water. The other classes keep the starfield.

### Stellar system

![Stellar system](docs/assets/19-stellar-orbits.jpg)

- Click a fossil in the **Add to system** tray to place it in orbit. Before any collision a planet is labelled with its digits; the first collision forms **Planet 1, 2, …**. Click a planet's name again to rename it.
- Each planet has its own orbit: **size, distance, shape (circle or ellipse), eccentricity, tilt, pace**. New planets start on a circle.
- **Collide with…** then click another planet: the mover chases it, and on contact the two merge in an accretion swirl. The survivor carries a crater with the absorbed fossil's memory.
- Gas giants carry a circling halo of gas; orbit rings and motion can be toggled.
- Fold a planet's card with its caret, or by clicking outside the list.

---

## Edit palette

| Section | What it controls |
|---------|------------------|
| **Digits** | The number, plus an optional memory note. **Generate** rebuilds the stone from the default planet settings. |
| **Planet material** | Six material balls. Click one to apply it; click it again to return to plain stone. Each shows its formation zone (AU, frost line, habitable zone), facts, and the sliders that matter for that class. |
| **Shape** | Digit strength, noise strength and scale, fBm octaves, mesh resolution. |
| **Landforms** | Up to 8 layers of **volcano / basin / cave / mountain ridge**, each with count, cluster, strength and size. |
| **Appearance** | Stone colours as a height gradient, height tint, surface grain. |
| **Lighting** | Key light strength. |
| **Atmosphere** | Surface particles on a vortex / curl-noise / wind field. |
| **Library** | **Save** to the tray (up to 12), **Export STL**. |

### Planet materials

| Material | Formation rule (geometry) | Look |
|----------|---------------------------|------|
| **Metal** | Relief × 0.7, a dense core | Metallic BSDF with oxidised patina |
| **Rock** | Full relief, digits + noise + landforms | Matte, grainy stone |
| **Liquid** | Smooth hydrostatic surface, no grain | Clear water, refraction, slow sloshing |
| **Crystal** | A coarse facet mesh: flat crystal faces | Smoky quartz, transmission, glints |
| **Ice** | Relief relaxed toward a sphere; escarpments and snowy ridges | Matte wind-packed snow, long meandering cracks |
| **Gas giant** | No solid relief, oblate spheroid | Flowing belts and zones, a spinning storm, a circling gas halo |

| Ice | Gas giant |
|-----|-----------|
| ![Ice](docs/assets/17-ice.jpg) | ![Gas giant](docs/assets/15-gas-giant.jpg) |

### Toolbar (top right)

Wireframe · digit-mapping overlay · surface particles on/off · play/pause particles · **Debug layers** (per-term relief heatmap, build timelapse, collision radii, performance overlay) · reset view. In Edit, **AXES** toggles the planet's X/Y/Z axes and corner gizmo; **WORLD** toggles the ground grid.

### Cloud library

Sign in with Google under the title, then **Cloud Save / Cloud Load** syncs the tray and orbit settings to Firestore. Local **Save** still writes to this browser only. See [FIREBASE.md](FIREBASE.md).

---

## Documentation

| Section | What it covers |
|---------|----------------|
| Algorithms | [Displacement field](docs/algorithms/displacement-field.md), [distributions](docs/algorithms/distributions.md), [Voronoi fracture](docs/algorithms/voronoi-fracture.md), [orbits and collisions](docs/algorithms/orbits-and-collisions.md) |
| [Data structures](docs/data-structures/README.md) | Fossil, planet, imprint, save format |
| [Shaders](docs/shaders/README.md) | Stone, smoke and particles |
| Project | [Topography](docs/project/topography.md), [populations](docs/project/populations.md), [atmosphere](docs/project/atmosphere.md), [interior](docs/project/interior.md), [stellar system](docs/project/stellar-system.md) |
| Analysis | [Critique](docs/analysis/critique.md), [precedents and design position](docs/analysis/precedents-and-position.md) |
| [Style guide](docs/style-guide/README.md) | Colour, type and interface rules |
| [Process log](../Tutorials/Data-Fossil/process-log.md) | How the project changed, with turning points |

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

---

## Gallery

Default seed **1208**. Stone gradient: charcoal `#31312F` (low), slate `#8E9398` (mid), sand `#C4B49A` (high).

| View — base rock | Edit — palette |
|------------------|----------------|
| ![View](docs/assets/01-view.png) | ![Edit](docs/assets/02-edit.png) |

| Two stone colours | Three stone colours |
|-------------------|---------------------|
| ![Two colours](docs/assets/03-color-2.png) | ![Three colours](docs/assets/04-color-3.png) |

| Landforms — volcano and basin | Atmosphere particles |
|-------------------------------|----------------------|
| ![Landforms](docs/assets/05-landforms.png) | ![Atmosphere](docs/assets/06-atmosphere.png) |

| Digit mapping overlay | Gas giant interior |
|-----------------------|--------------------|
| ![Mapping](docs/assets/07-mapping.png) | ![Gas interior](docs/assets/14-interior-gas.jpg) |

**Digit mapping** places each digit of `1208` on its Fibonacci region. The first six screenshots are from an earlier version of the interface; the stone itself is generated the same way.
