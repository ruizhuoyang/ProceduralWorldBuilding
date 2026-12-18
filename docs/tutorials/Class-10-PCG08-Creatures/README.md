# Class 10 — PCG 08: Creatures · Evolutionary solvers

*Data Fossil: genotype and phenotype, without evolution*

[← Class 09](../Class-09-PCG07-City/README.md) · [Index](../README.md) · [Class 11 →](../Class-11-DOC02-Debug/README.md)

**Status:** outline · **Slides:** [Class 10 — PCG 08: Creatures · Evolutionary solvers](https://www.figma.com/deck/8WMU4m21AqR9qvieLyVkvQ/PWB---Class-10?node-id=16-302)

## In one breath

There are no creatures and nothing evolves. The slides' vocabulary still fits the generator: the **digits and settings are the genotype**, the **stone is the phenotype**, and a collision passes the absorbed fossil's digits on as an imprint.

## From the slides → in Data Fossil

| Slides | Data Fossil | Is it the slide technique? |
|--------|-------------|----------------------------|
| Genotype: encoded instructions | Digits + seed + palette settings (what Save stores) | **Yes**, as a description |
| Phenotype: the body built from them | The stone mesh and material | **Yes**, as a description |
| Traits | The six planet materials change both formation rules and look | Partly |
| Inheritance | On a merge, the survivor keeps the other's digits and note as a crater | Partly: memory is passed on, not mixed |
| Fitness and selection | None | **No** |

## Steps (outline)

1. Same digits, same stone: the genotype fully decides the phenotype (`npm run check`).
2. One digit changed: a "mutation" changes the whole stone.
3. A merge: the survivor carries the other's record.
4. **TODO:** decide whether to keep this as a short reflection only.

## Screenshots to take

- [ ] `c10-01-genotype.png` — Rules & parameters next to the stone
- [ ] `c10-02-mutation.png` — `1208` vs `1209`
- [ ] `c10-03-inheritance.png` — a memory card on a merged planet

## Related

- Course version: [Procedural World Class 10](../../../my-react-app/tutorials/Class-10-PCG08-Creatures/README.md)
