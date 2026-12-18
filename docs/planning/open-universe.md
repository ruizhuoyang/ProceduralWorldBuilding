# Next: an open universe

Where Data Fossil goes after the course. [Docs index](../README.md) · [Backlog](backlog.md)

> Today, every universe holds one person's numbers. Next, everyone's star systems share the same sky. You can travel to a stranger's system, find their fossils, and collide yours with them.

**Status:** a plan. Nothing on this page is built yet, except what is listed under [What is already there](#what-is-already-there).

**On this page:** [Why](#why) · [What is already there](#what-is-already-there) · [A visit](#a-visit) · [Rules](#rules) · [Privacy](#privacy) · [What has to be built](#what-has-to-be-built) · [Steps](#steps) · [Open questions](#open-questions)

## Why

**Surprise.** You know your own numbers. You cannot know whose number you will meet, or what the two will become. This is what the project is [missing most](../analysis/learning-journey.md#where-i-ended-up).

**It takes the question further.** Data Fossil asks what is left of a record when its meaning has faded. A stranger's fossil is exactly that: you can see the stone and perhaps the number, but you do not know why it mattered.

**It is how data already behaves.** Our numbers sit next to strangers' numbers in the same databases. Here that meeting becomes something you can see.

## What is already there

The app already has many star systems in one space. Each has a name, a star and a place in the galaxy. You can see the others from far away and fly to them.

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/system/galaxy-far.webp" width="100%" alt="Two other systems, seen from far away. Click a name to fly there"><br><sub>Two other systems, seen from far away. Click a name to fly there</sub></td>
<td width="50%" valign="top"><img src="../assets/system/galaxy-near.webp" width="100%" alt="On arrival, with the next system already in view"><br><sub>On arrival, with the next system already in view</sub></td>
</tr>
</table>

Today they all belong to the same person. The open universe keeps this space and fills it with other people's systems.

| | Today | Open universe |
|---|-------|---------------|
| Whose systems you see | Your own | Everyone who chose to share |
| Where a system is kept | Only while the page is open | In the cloud, at a fixed place in the galaxy |
| What you can hit | Fossils in the same system | Also fossils in other people's systems |
| Who sees the new planet | You | Everyone |

## A visit

```mermaid
flowchart LR
  A[Share a system] --> B[It gets a place in the galaxy]
  B --> C[Explore and find others]
  C --> D[Fly to a stranger's system]
  D --> E[Send your fossil]
  E --> F[Collision]
  F --> G[New planet stays in public space]
  G --> H[You can save a copy]
  G --> I[The other person is told]
  I --> J[They can save a copy too]
```

1. **Share.** Choose a system and open it to others.
2. **Explore.** Drift through the galaxy and see other systems as distant lights.
3. **Arrive.** Look at their fossils and planets, cut them open, walk on them.
4. **Collide.** Pick one of your fossils and send it after one of theirs.
5. **Leave something.** The new planet stays for anyone to find.

## Rules

**The new planet belongs to nobody.** It is not owned by one person, or by both. It stays in the open universe as part of the public record.

**Both sides can keep it.** The person who started the collision can save a copy to their own tray. The person whose fossil was hit is told that it was used, and can save a copy as well.

**Nobody loses a fossil.** A collision works on copies. The original stays in its owner's tray and system, so a stranger cannot destroy something that matters to you.

**Every mark leads back.** As now, the planet carries a mark for each number it absorbed. A planet hit many times becomes a record made by many people who have never met.

## Privacy

The numbers here can be birthdays, addresses or phone numbers, so sharing has to be a choice, made one piece at a time.

| Shared | By default | Why |
|--------|------------|-----|
| The stone: shape, colour, material | Yes, once you share the system | It shows that a record exists without saying what it is |
| The number | No | It may identify a person |
| The note | No | It is the most personal part |
| Your name | No | A system can carry any name |

- Nothing is public until its owner shares it.
- Sharing can be stopped. The fossil then leaves your public system.
- A hidden number must stay hidden in the data too, not only on the screen. The shape is built from the digits, so a hidden fossil has to be shared as a finished mesh. Its seed must be left out as well, because short numbers are easy to guess from it.

## What has to be built

| Part | Now | Needed |
|------|-----|--------|
| **Star systems** | Kept in memory, lost on reload | Saved to the account, with a fixed position |
| **Database** | Each user can read only their own document | A public collection of shared systems and another for planets, with new security rules |
| **Galaxy** | Draws a few systems in full | Loads only what is near; far systems are points of light |
| **Collisions** | Within one system | A fossil can travel from one system to another |
| **Telling people** | Nothing | A list: which fossil was used, when, and the planet it became |
| **Safety** | Not needed | Reporting and hiding of names and notes; a limit on how many collisions one person can start |

Marks already store where a number came from and when it hit, so the history of a shared planet fits the [current data structure](../data-structures/README.md#planet-and-imprints).

## Steps

1. **Keep.** Save star systems and planets to the account, so they survive a reload.
2. **Visit.** Share a system with a link that others can open and look at.
3. **Explore.** Put all shared systems in one galaxy and let people find them.
4. **Collide.** Send a fossil into someone else's system; keep the new planet in public space.
5. **Return.** Tell the other person, and let both sides save a copy.

Each step is useful without the next one, so the idea can be tested early. Step 2 already answers the main question: do people want to look at a stranger's numbers?

## Open questions

- A planet keeps only its latest eight marks. Is that enough when hundreds of people can hit it, or is forgetting the point?
- Should a person be able to protect a fossil, so that it can be visited but not hit?
- If someone stops sharing, what happens to the mark their fossil already left on a public planet?
- How do you find a system: by chance, by distance, or by searching for a number?
- Should two people with the same number find each other? The same digits give the same stone.

**See also:** [Learning journey](../analysis/learning-journey.md) · [Critique](../analysis/critique.md) · [Orbits and collisions](../algorithms/orbits-and-collisions.md)
