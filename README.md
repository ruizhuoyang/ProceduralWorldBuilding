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

---

## What's in this folder

```text
pwb_class_01/
├── my-react-app/          Course app: Class 01–06 world (Vite + React + Three.js)
├── data-fossil/           Final project: Data Fossil (Vite + React + Three.js + Firebase)
│   └── docs/assets/       Screenshots used in its README
├── Tutorials/             Class notes, one folder per class
│   ├── Class-01-Terminal/
│   ├── Class-02-Node-React-TypeScript/
│   ├── Class-03-Noise/
│   ├── Class-04-Voxel/
│   ├── Class-05-Shader/
│   └── Class-06-Distributions/
└── README.md              This page
```

| Path | What it is |
|------|------------|
| `my-react-app/` | **Procedural World** — the course app. 2D terrain, 3D world, voxel terrain and water shaders, one view per class. |
| `data-fossil/` | **Data Fossil** — the final project. Digits → rock → planet, with surface walk, anatomy interior and a stellar system. |
| `Tutorials/` | Class 01–06 notes: what each class covered and how it maps onto the course app. Start at [Tutorials/README.md](Tutorials/README.md). |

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

---

## Read more

- **[Procedural World — course README](my-react-app/README.md)**: views, architecture, and the class-by-class map.
- **[Data Fossil — final project README](data-fossil/README.md)**: concept, how a number becomes a planet, every view, source map, and gallery.
- **[Tutorials](Tutorials/README.md)**: Class 01–06 notes.
