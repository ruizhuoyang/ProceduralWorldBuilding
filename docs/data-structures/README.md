# Data structures

What the app stores, and what it recomputes. [Docs index](../README.md)

**The main rule: save the recipe, not the mesh.** A fossil is stored as digits plus settings, and its geometry is rebuilt from them. That is why a tray of 12 fossils fits in one small database document.

```mermaid
flowchart LR
  P[FossilParams] --> E[FossilHistoryEntry]
  E -->|placed in orbit| B[SystemBody]
  B --> F[FormedPlanetState]
  F --> S[PlanetScar list]
  S --> R[ScarRecord]
```

## Fossil

| Type | Main fields | File |
|------|-------------|------|
| `FossilParams` | `digits`, noise strength / scale / octaves, `digitStrength`, colours and their heights, `landformLayers`, `surface` | [types.ts](../../data-fossil/src/lib/types.ts) |
| `SurfaceMaterial` | `kind`, look (metalness, roughness, transmission, IOR…), formation (relief, facets, bands, oblateness) | [surfaceMaterial.ts](../../data-fossil/src/lib/surfaceMaterial.ts) |
| `LandformLayer` | `kind`, `enabled`, `density`, `sparse`, `strength`, `size` | [landforms.ts](../../data-fossil/src/lib/landforms.ts) |
| `LandformSite` | Unit direction, radius, height, axis — computed from a layer and the seed, never saved | [landforms.ts](../../data-fossil/src/lib/landforms.ts) |
| `FossilHistoryEntry` | One tray slot: params, seed, `memoryNote` (up to 280 characters), thumbnail, lighting, atmosphere, orbit | [history.ts](../../data-fossil/src/lib/history.ts) |

## Planet and imprints

| Type | Main fields | File |
|------|-------------|------|
| `SystemBody` | A planet in orbit: its state, `sourceEntryIds`, orbit, phase, spin, label | [systemBodies.ts](../../data-fossil/src/lib/systemBodies.ts) |
| `FormedPlanetState` | Base digits, seed and params, plus `scars` | [planetFormation.ts](../../data-fossil/src/lib/planetFormation.ts) |
| `PlanetScar` | Where it hit and from which direction, colour, the absorbed `digits` and `memoryNote`, 24-sample outline | [planetFormation.ts](../../data-fossil/src/lib/planetFormation.ts) |
| `ScarRecord` | Time, host and absorbed names, impact angle and speed, order on the host | [planetFormation.ts](../../data-fossil/src/lib/planetFormation.ts) |

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/system/planet-card.webp" width="100%" alt="A planet that carries two records"><br><sub>A planet that carries two records</sub></td>
<td width="50%" valign="top"><img src="../assets/surface/card.webp" width="100%" alt="One record, read on the ground"><br><sub>One record, read on the ground</sub></td>
</tr>
</table>

The list of scars is the planet's history. Each rebuild starts from the original stone and applies every scar again, so errors do not build up. A planet keeps its **latest 8 marks**; older ones drop off.

When two planets merge, the survivor also takes over the impact marks the other one carried. A memory can therefore travel through several collisions.

## Mesh and particles

- **Mesh:** an indexed `BufferGeometry` with position, normal and UV. Shared vertices are found with a `Map` keyed by rounded coordinates.
- **Particles:** flat `Float32Array`s, one per property (position, life, brightness…), sent straight to the GPU. No object per particle, so nothing for the garbage collector to clean up each frame.

## Where it is saved

| Data | Browser (`localStorage`) | Cloud (Firestore) |
|------|--------------------------|-------------------|
| Fossil tray (12) | `data-fossil-history-v5` | `users/{uid}/configs/fossil` → `entries` |
| Orbit settings | `data-fossil-orbit-sys-v1` | same document → `orbit` |
| Planets formed by collisions (12) | `data-fossil-planets-v1` | Not saved to the cloud |

Thumbnails are reduced to 96 px JPEGs before upload to stay under Firestore's 1 MB document limit. Security rules let each user read and write only their own document ([FIREBASE.md](../../data-fossil/FIREBASE.md)).

Everything loaded goes through a `normalize…` function that clamps numbers and fills in missing fields. Older saves keep opening after the format changes.
