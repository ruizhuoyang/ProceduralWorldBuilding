# Class 04 — PCG 02: Voxels · Back end

*Data Fossil: density, landforms, interior, Firebase*

[← Class 03](../Class-03-PCG01-Maps/README.md) · [Index](../README.md) · [Class 05 →](../Class-05-DOCS01-PCG03-Shaders/README.md)

**Slides:** [Class 04 — PCG 02: Voxels · Back end](https://www.figma.com/deck/nGInnCOpuzyqmq9z8mFUod/PWB---Class-04?node-id=16-302)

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

## Steps

1. **Landforms.** Add a Volcano layer, then a Basin layer. Change count, cluster, strength, size.
2. **Add vs carve.** A volcano lifts the ground; a basin cuts into it.
3. **Interior.** Cutaway → Layers → click a layer to open it.
4. **Why the layers follow the terrain.** Crust and mantle bulge with the surface; deeper layers round off into a sphere.
5. **Firebase.** Sign in → Save to the tray → Cloud Save → reload → Cloud Load. Point to [FIREBASE.md](../../../data-fossil/FIREBASE.md).

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/stone/lf-volcano.webp" width="100%" alt="Added: volcano"><br><sub>Added: volcano</sub></td>
<td width="50%" valign="top"><img src="../../assets/stone/lf-basin.webp" width="100%" alt="Carved: basin"><br><sub>Carved: basin</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/interior/rock-cut.webp" width="100%" alt="Cutaway"><br><sub>Cutaway</sub></td>
<td width="50%" valign="top"><img src="../../assets/interior/rock-layers.webp" width="100%" alt="Layers pulled apart"><br><sub>Layers pulled apart</sub></td>
</tr>
</table>

## Decisions

- **No voxels or Marching Cubes here.** A displaced sphere is enough for a closed stone, and it is simple and fast. The cost is that there are no overhangs or real caves.

## Code

`src/lib/landforms.ts` · `src/lib/planetAnatomy.ts` · `src/lib/cloudLibrary.ts` · `src/firebase.ts` · `firestore.rules`

## Related

- Course version: [Procedural World Class 04](../../../my-react-app/tutorials/Class-04-PCG02-Voxels-Backend/README.md)
