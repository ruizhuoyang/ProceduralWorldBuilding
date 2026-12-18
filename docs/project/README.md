# Making the world

How one number becomes a stone, the stone becomes a planet, and the planet collects the numbers of every stone that hits it. Read the four steps in order. [Docs index](../README.md)

```mermaid
flowchart LR
  N[A number] --> A[1 Stone]
  A --> B[2 Interior]
  B --> C[3 Surface]
  C --> D[4 Stellar system]
  D -->|a collision leaves a new record| C
```

| Step | You | The world |
|------|-----|-----------|
| [**1 · The stone**](01-stone.md) | Type a number and a short note | Turns the digits into a seed, then builds a stone layer by layer |
| [**2 · The interior**](02-interior.md) | Cut the stone open | Shows crust, mantle and core, and how far down the number still reaches |
| [**3 · The surface**](03-surface.md) | Land and walk | Leads you through mist to each record, newest first |
| [**4 · The stellar system**](04-stellar-system.md) | Set stones in orbit and send one after another | Merges two stones into a planet and writes the impact on its ground |

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/stone/digits-colour.webp" width="100%" alt="1 · The stone"><br><sub>1 · The stone</sub></td>
<td width="50%" valign="top"><img src="../assets/interior/rock-cut.webp" width="100%" alt="2 · The interior"><br><sub>2 · The interior</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../assets/surface/approach.webp" width="100%" alt="3 · The surface"><br><sub>3 · The surface</sub></td>
<td width="50%" valign="top"><img src="../assets/system/chase.webp" width="100%" alt="4 · The stellar system"><br><sub>4 · The stellar system</sub></td>
</tr>
</table>

The last step leads back to the third. Each collision adds a place to visit, so the world is built by going round, not once from start to end.

## Looking closer

Two pages about the instruments, for use at any step.

| Page | Subject |
|------|---------|
| [**5 · Tools**](05-tools.md) | Wireframe, mapping, crack and shatter, particles, spin, reset |
| [**6 · Debug layers**](06-debug.md) | Watch a stone being built, see each rule, follow a collision |

## Themes

The same world, seen by subject instead of by step.

| Page | Subject |
|------|---------|
| [Materials](materials.md) | Six kinds of planet, with every slider |
| [Topography](topography.md) | Digits, noise, landforms and craters as ground |
| [Populations](populations.md) | What there is more than one of, and what places it |
| [Atmosphere](atmosphere.md) | The particle system and its three fields, smoke, gas giants and space |
