# Class 10 — PCG 08: Creatures · Evolutionary solvers

*Data Fossil: genotype and phenotype, without evolution*

[← Class 09](../Class-09-PCG07-City/README.md) · [Index](../README.md) · [Class 11 →](../Class-11-DOC02-Debug/README.md)

**Slides:** [Class 10 — PCG 08: Creatures · Evolutionary solvers](https://www.figma.com/deck/8WMU4m21AqR9qvieLyVkvQ/PWB---Class-10?node-id=16-302)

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

## Steps

1. Same digits, same stone: the genotype fully decides the phenotype (`npm run check`).
2. One digit changed: a "mutation" changes the whole stone.
3. A merge: the survivor carries the other's record.

## Images

<table>
<tr>
<td width="50%" valign="top"><img src="../../assets/debug/rules.webp" width="100%" alt="Genotype: the rules and the seed"><br><sub>Genotype: the rules and the seed</sub></td>
<td width="50%" valign="top"><img src="../../assets/stone/digits-generate.webp" width="100%" alt="Phenotype: a stone built from digits"><br><sub>Phenotype: a stone built from digits</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="../../assets/surface/card.webp" width="100%" alt="Inheritance: a planet still carries the number it absorbed"><br><sub>Inheritance: a planet still carries the number it absorbed</sub></td>
<td width="50%"></td>
</tr>
</table>

## Related

- Course version: [Procedural World Class 10](../../../my-react-app/tutorials/Class-10-PCG08-Creatures/README.md)
