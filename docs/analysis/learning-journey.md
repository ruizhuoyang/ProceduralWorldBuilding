# Learning journey

Where I started, what went wrong, what I learned, and where I ended up. [Docs index](../README.md) · Dates and commits are in the [process log](process-log.md).

## Where I started

At the start of the course I knew HTML, CSS, JavaScript and some Python. I had never made a 3D web page, and I had never used React to build something interactive.

For the first weeks I did not have a topic of my own. I followed the classes and built [Procedural World](../../my-react-app/README.md), one technique at a time: noise, erosion, voxels, water shaders, scattering. That is where I first saw a landscape come out of a few rules.

<table>
<tr>
<td width="50%" valign="top"><img src="../../my-react-app/docs/assets/03-erosion.png" width="100%" alt="The course app: terrain shaped by noise and erosion"><br><sub>The course app: terrain shaped by noise and erosion</sub></td>
<td width="50%" valign="top"><img src="../../my-react-app/docs/assets/04-voxel-mesh.png" width="100%" alt="The course app: voxel terrain"><br><sub>The course app: voxel terrain</sub></td>
</tr>
</table>

## Finding the idea

Data Fossil began on 23 October, and it came from moving house.

Last semester I lived in Ithaca. This semester I moved to New York for Cornell Tech, and I had to change my address everywhere: the street, the door number, the zip code. I stopped using **14850** and started using **10044**. Once the old address was deleted from my accounts, it was gone, and I may never live there again. It had become a number that disappears.

So much of life is digital now that many of the things worth remembering are numbers. Fossils keep the remains of something very old. A number can already live forever in the digital world, but it has no body. I wanted to give the numbers that matter to people a physical form, and a course about procedural world building was the right place to try.

Both zip codes are in the project:

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/fossils/14850.webp" width="100%" alt="14850, Ithaca"><br><sub>14850, Ithaca</sub></td>
<td width="50%" valign="top"><img src="../assets/fossils/10044.webp" width="100%" alt="10044, New York"><br><sub>10044, New York</sub></td>
</tr>
</table>

## What went wrong

**Working with AI tools.** This was the most frustrating part. I began with Codex and Cursor, and the models often did not do what I meant. Part of the problem was mine: my prompts did not explain enough. The result was a lot of back and forth, changing the same thing many times. I also tried writing prompts in ChatGPT first and carrying them over, which only added another step. It became easier when I moved to Claude Code, wrote to it directly, and described what I wanted more completely.

**Things that looked wrong.** Many versions were built and then replaced:

| What was wrong | What changed |
|----------------|--------------|
| The planet felt small, and the edges of the screen were stretched | A narrower view, a lower eye and a slower walk |
| Particles piled up like cotton | Smoke in which every puff shares one noise field, so it folds as a single body |
| Ice looked like floor tiles | The plate grid was dropped for cracks that wander |
| A moving liquid surface swallowed the camera | The surface holds still while you walk on it |

**Things the rules hid.** The number is the whole point of the stone, yet the [debug heatmap](../project/06-debug.md#what-the-layers-revealed) shows it can be the smallest part of the shape.

## What I learned

**A different way of working.** Before this course, making a website meant designing the interface first, then each button and bar, then details such as click and hover. Now I can also start from the rules. If I understand the idea behind an algorithm, I can build step by step, and the steps add up to something much larger: a game scene, a world, a complete system.

**Algorithms are there to help.** A page that looks very difficult becomes possible once the concepts behind it are clear.

**Explaining well saves time.** The more completely I described what I wanted, the fewer times I had to change it.

## Where I ended up

A number becomes a stone. The stone can be cut open, walked on, broken, and sent to collide with another. I think it reaches 80 to 90 percent of what I imagined.

Two things are missing:

- **The visuals could go further.** I do not yet have a clear idea of how.
- **Surprise.** At the presentation a guest gave me the idea of creating more of it. A personal page should make people expect the unexpected when they click, and Data Fossil does not do that enough yet.

## What comes next

Every fossil is private now. It stays in one browser or one account. Next, I want to open the universe: people share their star systems, travel to a stranger's, and see what happens when their numbers collide. The new planet stays in public space, and both people can save a copy.

This may also be an answer to the question of surprise. You know your own number, but you cannot know whose number will hit it, or what the two will become.

The full plan is in [Next: an open universe](../planning/open-universe.md).

What the project still cannot do is listed in the [critique](critique.md).

**See also:** [Credits and AI use](../credits.md) · [Process log](process-log.md) · [Precedents and design position](precedents-and-position.md)
