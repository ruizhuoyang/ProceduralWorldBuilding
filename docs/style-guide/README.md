# Style guide

The look of Data Fossil and the rules that keep it consistent. [Docs index](../README.md)

## Principles

1. **The stone comes first.** Panels are dark glass floating over a full-screen view.
2. **One accent.** Amber means "active" or "this is a value". Nothing else in the interface is amber.
3. **Warm against cold.** Interface, star and molten rock are warm. Space and mist are blue-white.
4. **Glow means energy or memory.** Stars, impacts, molten rock, opened marks. Do not add glow as decoration.
5. **Show the rule.** If something is generated, there should be a way to see how: mapping, debug layers, memory card.

## Colour

Defined in [App.css](../../data-fossil/src/App.css). Use the variable, not the hex value.

| Variable | Value | Use |
|----------|-------|-----|
| `--bg`, `--bg-stage` | `#08080a`, `#040406` | Page, 3D stage |
| `--panel`, `--panel-deep` | `#0e0d0c`, `#171513` | Solid panels, wells |
| `--glass`, `--glass-strong` | Near black at 66 %, 88 % | Panels over the stars |
| `--border`, `--border-soft` | `#3a332a`, `#272219` | Lines |
| `--text`, `--text-muted`, `--text-faint` | `#ece4d6`, `#a89d8c`, `#716858` | Values, labels, hints |
| `--accent`, `--accent-hot` | `#d99a4e`, `#eab06a` | Active, hover |
| `--accent-fill`, `--accent-line` | Amber at 16 %, 55 % | Selected background, outline |
| `--danger` | `#c2654c` | Delete, errors |

Selected controls get a faint amber fill and a line, never a solid amber block.

**Stones.** The rock palette is charcoal `#31312f`, slate `#8e9398` and sand `#c4b49a`, from low to high. Keep low ground dark and high ground light, so height is readable from far away.

**Debug.** Data colours are kept apart from the interface: digits `#e0a050`, noise `#4fb3bf`, landforms `#c46fd0`, grain `#bfc4c9`.

## Type

| Font | Use |
|------|-----|
| DM Sans | Titles, labels, text |
| IBM Plex Mono | Digits, values, data, debug |

Labels are small (9–12 px), uppercase, with wide letter spacing. Anything that is *data* is set in mono: the number a visitor typed always looks like a number.

## Components

- **Corners** 2–3 px. Only switches and round icons are fully rounded.
- **Glass panels** use a 6–8 px blur and a thin amber border.
- **Sliders** show the name on the left and the value in amber mono on the right.
- **Toolbar** buttons are icons with a tooltip.
- **Keyboard focus** must stay visible.
- **Small screens:** panels rearrange below 800 px.

## Images for the docs

Every image is 1600 × 900 and shows the whole interface. Use a saved fossil with colour and material, never the plain grey stone unless the text is about it. Change one control at a time, put low and high side by side, and mark the control with an amber frame. Save as WebP in a subject folder under `docs/assets/`.

## How it got here

<table>
<tr>
<td width="50%" valign="top"><img src="../assets/style/before.webp" width="100%" alt="Before (October)"><br><sub>Before (October)</sub></td>
<td width="50%" valign="top"><img src="../assets/app/edit.webp" width="100%" alt="Now"><br><sub>Now</sub></td>
</tr>
</table>

The first interface was a light studio with grey panels. On 2026-11-18 it became dark, because the stones had become planets and needed a space to be in. Solid gold buttons became faint fills in the same change.

The course app has its own, separate guide: [Procedural World style guide](../../my-react-app/STYLE-GUIDE.md).
