DESIGN 6197/4197 — Procedural World Building
=============================================

Course folder for **DESIGN 6197/4197 — Procedural World Building**, Fall 2026.

The course builds worlds from rules instead of hand-made assets: noise, erosion, voxels and Marching Cubes, shaders, and scattered distributions. Every class adds one technique to a single Vite + React + Three.js app. The final project takes those techniques somewhere personal.

This repository is not a single app. It holds two independent projects:

1. **Procedural World** (course) — the in-class world, built one class at a time. *How far can a few equations go toward a believable landscape?*
2. **Data Fossil** (final) — a number you care about becomes a digital rock, then a planet with its own surface, interior and orbit. *What survives of a piece of data once its meaning has faded?*

| Project                       | Live                                           | README                                           |
| ----------------------------- | ---------------------------------------------- | ------------------------------------------------ |
| **Procedural World** (course) | https://procedural-world-buildin-f602c.web.app | [my-react-app/README.md](my-react-app/README.md) |
| **Data Fossil** (final)       | https://pwb-data-fossil.web.app                | [data-fossil/README.md](data-fossil/README.md)   |

**[Final video](https://drive.google.com/file/d/1UQfMeBAsYIQbPRW3432c7rscnxt_nxFb/view)**

---

## Read first

| Looking for | Page |
|-------------|------|
| How a number becomes a world | [Making the world](docs/project/README.md) |
| Algorithms and key parameters | [Displacement field](docs/algorithms/displacement-field.md#key-parameters), [distributions](docs/algorithms/distributions.md), [fracture](docs/algorithms/voronoi-fracture.md), [collisions](docs/algorithms/orbits-and-collisions.md) |
| Table of contents, with a summary of each page | [Docs index](docs/README.md#contents) |
| Debug layers | [Debug layers](docs/project/06-debug.md) |
| Where I started, what went wrong, what I learned | [Learning journey](docs/analysis/learning-journey.md) |
| What comes next | [An open universe](docs/planning/open-universe.md) |
| AI use and downloaded assets | [Credits](docs/credits.md) |
| How each class was used | [Data Fossil](docs/tutorials/README.md), [Procedural World](my-react-app/tutorials/README.md) |

---

## What's in this folder

```text
pwb_class_01/
├── docs/                  Data Fossil documentation — start here
│   ├── project/           Making the world: stone → interior → surface → stellar system
│   ├── algorithms/        Displacement, distributions, fracture, collisions
│   ├── data-structures/   Fossil, planet, imprint, save format
│   ├── shaders/           Stone, smoke and particle shaders
│   ├── analysis/          Learning journey, critique, design position, process log
│   ├── style-guide/       Colour, type and interface rules
│   ├── tutorials/         How Data Fossil uses each class
│   ├── planning/          Next steps, backlog, final video
│   ├── credits.md         AI use and downloaded assets
│   └── assets/            Images
├── data-fossil/           Final project: the Data Fossil app
├── my-react-app/          Course project: the Procedural World app
│   └── tutorials/         Course notes, one folder per class
└── README.md              This page
```

The two apps do not share code. Each has its own `package.json`, build, and Firebase Hosting site.

---

## How to run

Both apps need **Node.js 20+** and npm. Run each from its own folder.

**Procedural World (course)**

```powershell
cd my-react-app
npm install
npm run dev        # http://localhost:5173
```

**Data Fossil (final)**

```powershell
cd data-fossil
npm install
npm run dev        # http://localhost:5173
```

Only one dev server can hold port 5173 at a time; Vite picks the next free port for the second one.

Cloud save (Google sign-in + Firestore) is optional in both apps. Copy `.env.example` to `.env.local` and fill the `VITE_FIREBASE_*` keys first; without them everything else still runs. See each project's `FIREBASE.md`.

---

## How to deploy

Both apps deploy to **Firebase Hosting** in the same Firebase project (`procedural-world-buildin-f602c`), each on its own site.

| Project | Hosting site | Live URL |
|---------|--------------|----------|
| Procedural World | default site | https://procedural-world-buildin-f602c.web.app |
| Data Fossil | `pwb-data-fossil` | https://pwb-data-fossil.web.app |

```powershell
cd data-fossil              # or: cd my-react-app
npm run build               # type-check + Vite build into dist/
firebase deploy --only hosting
```

Add `,firestore:rules` to the `--only` list when the Firestore rules changed. The Firebase CLI must be signed in with an account that has access to the project (`firebase login`, or `firebase login:use <account>` if you have several).
