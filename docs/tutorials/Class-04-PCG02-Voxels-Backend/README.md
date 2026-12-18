# Class 04 — PCG 02: Voxels · Back end

*Data Fossil: density, landforms, interior, Firebase*

[← Class 03](../Class-03-PCG01-Maps/README.md) · [Index](../README.md) · [Class 05 →](../Class-05-DOCS01-PCG03-Shaders/README.md)

**Status:** outline · **Slides:** [Class 04 — PCG 02: Voxels · Back end](https://www.figma.com/deck/nGInnCOpuzyqmq9z8mFUod/PWB---Class-04?node-id=16-302)

## In one breath

"Sphere distance plus variation makes a planet." The stone is a radial field: landforms are added (volcano, ridge) or carved (basin, cave), like CSG. The interior shows that field as nested layers. Firebase keeps the fossils.

## From the slides → in Data Fossil

| Slides | Data Fossil |
|--------|-------------|
| Density shapes | Distance from the centre + displacement = the planet |
| CSG: union / subtract | Volcano and ridge add; basin and cave subtract |
| Volumes, not just surfaces | **Interior**: crust, mantle, outer and inner core follow the terrain |
| Firebase Authentication | Google sign-in under the title |
| Firestore: the app's memory | **Cloud Save / Cloud Load** of the tray and orbit settings |
| Security rules in the repo | `firestore.rules` |
| `.env` for keys | `.env.example` → `.env.local` |
| Hosting | https://pwb-data-fossil.web.app |

## Steps (outline)

1. **Landforms.** Add a Volcano layer, then a Basin layer. Change count, cluster, strength, size.
2. **Add vs carve.** Same site, volcano vs basin. **TODO:** side-by-side.
3. **Interior.** Cutaway → Layers → click a layer to open it.
4. **Why the layers follow the terrain.** Crust and mantle bulge with the surface; deeper layers round off into a sphere.
5. **Firebase.** Sign in → Save to the tray → Cloud Save → reload → Cloud Load. Point to [FIREBASE.md](../../../data-fossil/FIREBASE.md).

## Screenshots to take

- [ ] `c04-01-no-landforms.png` / `c04-02-landforms.png` — the same stone without and with landforms
- [ ] `c04-03-add-vs-carve.png` — volcano vs basin
- [ ] `c04-04-cutaway.png` — interior cutaway
- [ ] `c04-05-layers.png` — exploded layers
- [ ] `c04-06-sign-in.png` — signed in, Cloud Save / Load
- [ ] `c04-07-firestore.png` — the saved document in the Firebase console (hide personal data)

## Decisions and dead ends (TODO)

- Why not real voxels and Marching Cubes here? (A displaced sphere is enough for a closed stone; the interior is drawn as layers instead.)

## Code

`src/lib/landforms.ts` · `src/lib/planetAnatomy.ts` · `src/lib/cloudLibrary.ts` · `src/firebase.ts` · `firestore.rules`

## Related

- Course version: [Procedural World Class 04](../../../my-react-app/tutorials/Class-04-PCG02-Voxels-Backend/README.md)
