# Precedents and design position

[Docs index](../README.md) · Draft: confirm each reference and adjust the wording before the final submission. **(slides)** marks references shown in class.

## 1. Design position

> Most procedural planets are made to be explored: the seed is a means to an endless supply of new places. Data Fossil runs the other way. Its seed is not random; it is a number someone chose because it once meant something. The planet is not a place to visit but a record to read, and the more it is struck and merged, the more records it holds. The project takes no side for or against digital permanence. It shows a record that is kept perfectly while the reason for keeping it can no longer be recovered.

Three claims the project makes:

1. **Data is geological, not archival.** A record is not kept in a folder; it is laid down, buried and deformed by later events (collisions, cracks).
2. **Determinism is a form of memory.** The same digits always give the same stone. The shape remembers the number even if the person forgets why it mattered.
3. **Meaning does not survive transmission.** When fossils merge, the survivor keeps the other's digits and note as an imprint, but not its context.

## 2. Tropes to avoid

| Trope | Risk in this project | How Data Fossil moves away from it |
|-------|----------------------|------------------------------------|
| "Infinite procedural universe" | Looks like another planet generator | One planet per chosen number; the stone's shape is fully set by what a person typed and chose |
| Data visualisation as decoration | Digits become a texture with no meaning | The digit → bump mapping is readable (mapping overlay, Structure layer) |
| Glowing sci-fi space aesthetic | Generic "cosmic" look | Stones keep mineral colours (charcoal, slate, sand). Glow is kept for energy and memory ([style guide](../style-guide/README.md)) |
| Memory as nostalgia | Sentimental framing | A planet keeps only its latest eight marks, and a mark keeps the number but not the stone; the work is about what is *not* kept |

## 3. Precedents

For each one: what it is, what Data Fossil takes from it, and what it changes.

### Procedural worlds

| Precedent | What it does | What Data Fossil takes | What it changes |
|-----------|--------------|------------------------|-----------------|
| **No Man's Sky** (slides, Class 03) | Evaluates a whole galaxy from seeds instead of storing it | Seeded, deterministic planets; "the seed is the save file" | The seed is a personal number, not a coordinate in an endless galaxy |
| **Sebastian Lague**, procedural planets and terraforming (slides, Class 04) | A sphere plus noise and craters makes a planet | Radius = sphere + noise + landforms | Craters are not random: each one is a specific fossil that hit |
| **Microscope** RPG (slides, Classes 01 and 07) | Players build a history as connected eras and events | Bookend states (a number → a planet full of imprints); every new event links to an earlier one | The history is written by collisions, not by players taking turns |
| **Karl Sims**, evolved virtual creatures (slides, Class 10) | Genotype → phenotype → fitness | Digits as genotype, stone as phenotype | No fitness: nothing is selected, everything is kept |

### Geology and records

| Precedent | What it does | What Data Fossil takes | What it changes |
|-----------|--------------|------------------------|-----------------|
| Rock strata and core samples | Layers record events in order | The interior cutaway as a way to read a planet | The order of events is kept on the surface, as marks, not in buried layers |
| Trace fossils (footprints, burrows) | Keep the *shape* of an event, not the organism | An imprint keeps the outline of the fossil that hit, not the fossil | The trace also carries a number and a note, so it can be opened |
| Voyager Golden Record | A message sent to a reader who may never understand it | Fossils sent into orbit with a note | The message is private, and the likely stranger is its own author, years later |

## 4. Originality

A seed in procedural generation is usually arbitrary: a way to get another world. Here the seed is the content, a number that mattered to someone. Geological time then acts on it. Collisions merge records, and each merge moves a number from being a planet's name to being a mark on another planet. The memory card on a merged planet shows this most directly: the number and note are complete, and the stone they came from is gone.
