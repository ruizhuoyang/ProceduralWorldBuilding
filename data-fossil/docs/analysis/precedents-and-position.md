# Precedents and design position

> **Status: draft.** Written to answer the midterm scores on *design position*, *avoidance of design tropes*, *use of precedents*, *transformation of precedents* and *originality*.
> **Before using it:** keep only the references you actually looked at, and rewrite the "what I took / what I changed" columns in your own words. References marked **(slides)** were shown in Jose's decks.

## 1. Design position

**Draft (edit):**

> Most procedural planets are made to be explored: the seed is a means to an endless supply of new places. Data Fossil runs the other way. Its seed is not random; it is a number someone chose because it once meant something. The planet is not a place to visit but a record to read, and the more it is struck and merged, the more records it holds. The project takes no side for or against digital permanence. It shows a record that is kept perfectly while the reason for keeping it can no longer be recovered.

Three claims the project makes:

1. **Data is geological, not archival.** A record is not kept in a folder; it is laid down, buried and deformed by later events (collisions, cracks).
2. **Determinism is a form of memory.** The same digits always give the same stone. The shape remembers the number even if the person forgets why it mattered.
3. **Meaning does not survive transmission.** When fossils merge, the survivor keeps the other's digits and note as an imprint, but not its context.

## 2. Tropes to avoid

| Trope | Risk in this project | How Data Fossil moves away from it |
|-------|----------------------|------------------------------------|
| "Infinite procedural universe" | Looks like another planet generator | One planet per chosen number; nothing is random, everything traces back to a person's input |
| Data visualisation as decoration | Digits become a texture with no meaning | The digit → bump mapping is readable (mapping overlay, Structure layer) |
| Glowing sci-fi space aesthetic | Generic "cosmic" look | **TODO:** describe your palette choices (charcoal / slate / sand stone, gold UI) and why |
| Memory as nostalgia | Sentimental framing | The note can be lost in a merge; the work is about what is *not* kept |

## 3. Precedents

For each one: what it is, what Data Fossil takes from it, and what it changes. **TODO:** add an image for each one you keep.

### Procedural worlds

| Precedent | What it does | What Data Fossil takes | What it changes |
|-----------|--------------|------------------------|-----------------|
| **No Man's Sky** (slides, Class 03) | Evaluates a whole galaxy from seeds instead of storing it | Seeded, deterministic planets; "the seed is the save file" | The seed is a personal number, not a coordinate in an endless galaxy |
| **Sebastian Lague**, procedural planets and terraforming (slides, Class 04) | A sphere plus noise and craters makes a planet | Radius = sphere + noise + landforms | Craters are not random: each one is a specific fossil that hit |
| **Microscope** RPG (slides, Classes 01 and 07) | Players build a history as connected eras and events | Bookend states (a number → a planet full of imprints); every new event links to an earlier one | The history is written by collisions, not by players taking turns |
| **Karl Sims**, evolved virtual creatures (slides, Class 10) | Genotype → phenotype → fitness | Digits as genotype, stone as phenotype | No fitness: nothing is selected, everything is kept |

### Geology and records (TODO: confirm or replace)

| Precedent | What it does | What Data Fossil takes | What it changes |
|-----------|--------------|------------------------|-----------------|
| Rock strata and core samples | Layers record events in order | Interior layers; the cutaway as a reading of the planet's history | **TODO** |
| Trace fossils (footprints, burrows) | Keep the *shape* of an event, not the organism | Impact imprints keep the shape of a collision and the number, not the meaning | **TODO** |
| Voyager Golden Record | A record sent into space for a reader who may never understand it | Fossils "sent into orbit" with a note | **TODO** |

### Data and memory (TODO: add 1–2 you actually looked at)

| Precedent | What it does | What Data Fossil takes | What it changes |
|-----------|--------------|------------------------|-----------------|
| **TODO** | | | |

## 4. Originality in one paragraph (TODO)

Use the table above to write 3–4 sentences: what combination is new (a personal number as a seed + geological time + collisions that pass on records), and what you would point to in a demo to show it (the memory card on a merged planet).
