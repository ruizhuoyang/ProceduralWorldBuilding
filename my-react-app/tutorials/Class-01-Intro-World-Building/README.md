# Class 01 — Course intro, world building, tools

*Procedural World: the terminal*

[Index](../README.md) · [Class 02 →](../Class-02-Web-React-Three/README.md)

**Status:** solid · **Area:** tooling  
**Slides:** [Class 01 — Course intro, world building, tools](https://www.figma.com/deck/POK6565upmCTz79sU6Q2ns/PWB---Class-01?node-id=1-42)

## In one breath

The terminal (PowerShell on Windows) is how you move into the project folder, check Node/npm versions, and run the Vite React app.

## Why it exists in this project

Every install / `npm run dev` / `npm run build` command assumes you are already in `my-react-app/`. Wrong directory is the most common beginner failure.

## How it works (my words)

1. Open a terminal in Cursor (**Terminal → New Terminal**).
2. Change directory into the app:

```powershell
cd C:\Users\ry369\Desktop\pwb_class_01\my-react-app
```

3. Confirm the toolchain:

```powershell
node --version
npm --version
```

4. Install and run:

```powershell
npm install
npm run dev
```

5. Open the local URL Vite prints (usually `http://localhost:5173`).

## Key terms

| Term | Meaning |
|------|---------|
| **cwd** | Current working directory — where commands run |
| **`cd`** | Change directory |
| **Node.js** | JavaScript runtime that powers npm and Vite |
| **npm** | Package manager that installs React, Three.js, etc. |
| **npx** | Runs a package binary without a global install |

## Self-check

- [ ] `node --version` prints a version
- [ ] Terminal prompt ends in `...\my-react-app>`
- [ ] `npm run dev` opens the class app

## From the slides

Class 01 opens the course: what **world building** means (Alex McDowell, the *Microscope* RPG), the toolset (**React + Three.js**, **Git / GitHub**, **Markdown notes**, AI coding tools such as Claude Code and Codex), and reference experiments (earth.nullschool.net, terrains.zyfod.dev). This tutorial covers the practical first step: the terminal you use to run all of it.

**Assignment 1 — Initiate your GitHub repo**

| Task | Where it lives here |
|------|---------------------|
| Landing page (main README) | [`README.md`](../../../README.md) |
| `docs/` folder | [`docs/`](../../../docs/README.md) (Data Fossil) |
| `docs/planning/` | Data Fossil only: [backlog.md](../../../docs/planning/backlog.md) |
| `docs/tutorials/` | this `tutorials/` folder, and [`docs/tutorials/`](../../../docs/tutorials/README.md) for Data Fossil |
| `docs/analysis/` | Data Fossil only: [critique](../../../docs/analysis/critique.md), [precedents](../../../docs/analysis/precedents-and-position.md) |
| Backlog of features | Data Fossil only: [backlog.md](../../../docs/planning/backlog.md) |
| Commit, push, submit link | done |

## Related

- Data Fossil version: [Data Fossil Class 01](../../../docs/tutorials/Class-01-Intro-World-Building/README.md)
- App readme: [../../../my-react-app/README.md](../../README.md)

