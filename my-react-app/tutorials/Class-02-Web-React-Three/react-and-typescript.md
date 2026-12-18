# React and TypeScript: first setup

How the course app was created, and how to run it. [← Class 02](README.md)

## Before you start

React needs **Node.js**, which includes **npm**. Check that both are there:

```powershell
node --version
npm --version
```

If not, install the **LTS** version from https://nodejs.org and reopen the terminal.

## Create the app

In an empty project folder:

```powershell
npm create vite@latest . -- --template react-ts
npm install
npm run dev
```

Open http://localhost:5173. Stop the server with `Ctrl + C`.

Without `--template`, Vite asks questions instead. The answers used here:

| Question | Answer |
|----------|--------|
| Folder is not empty | Ignore files and continue |
| Framework | React |
| Variant | TypeScript (not SWC) |
| Linter | ESLint |

## First edit

Open `src/App.tsx`, change the text inside `<h1>` and save. The page updates by itself. This is **hot reload**.

**TypeScript** is JavaScript with types. It catches mistakes before the app runs. Components use `.tsx`, plain logic uses `.ts`.

## Commands

| Command | What it does |
|---------|--------------|
| `npm install` | Install what `package.json` lists |
| `npm run dev` | Start the development server |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Open the built site locally |
| `npm run lint` | Check the code for common mistakes |

## Main files

```text
my-react-app/
├── index.html          Entry page
├── package.json        Scripts and libraries
├── vite.config.ts      Vite settings
└── src/
    ├── main.tsx        Starts React
    ├── App.tsx         Main component
    └── index.css       Global styles
```

## Problems I might meet

| Problem | Fix |
|---------|-----|
| "Could not read package.json" | Wrong folder. Run `cd my-react-app` first |
| "npm is not recognized" | Install Node.js, then reopen the terminal |
| Port 5173 is in use | Stop the other server, or use the address Vite prints |
| Changes do not show | Save the file, then press `Ctrl + Shift + R` |

**Learn more:** [React](https://react.dev/learn) · [TypeScript](https://www.typescriptlang.org/docs/handbook/)
