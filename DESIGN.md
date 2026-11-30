# WuWa Today — Design System ("Tide chart")

The site reads like a hydrographic chart of Solaris-3 at night: deep-water
canvas, contour lines, italic lettering for names, a graduated scale for
time. Wuthering Waves is a game about tides, waveplates, shores and
resonance; a sea chart is the most precise picture of that world, and charts
are built for exactly what this site does: dense, exact data you scan fast.

`app/tide.css` holds the tokens, base type and shared primitives and loads
last. `app/tide-shell.css` holds the chrome (rail, top bar, dock, index
sheet, search palette, version scale, page header, footer). Older layers
(`content.css`, `resonance.css`, `resonance-shared.css`) still style the
long-form blocks; their tokens are re-pointed here, so every page wears the
chart without a rewrite.

## Principles

1. **Ink, water, and colour that means something.** Chrome and text are chart
   ink on deep water. Colour only appears when it carries data: a
   Resonator's element, or the red "now" mark. No decorative gradients, no
   glow, no glass, no drop shadows.
2. **Depth tints, not cards.** Surfaces step from deep water (canvas) to shoal
   (panels) to shelf (raised, hover, selected), the way a chart tints depth.
   Panels are insets: square corners, one isobath line. Controls are small
   rounded rectangles. Status is a symbol plus words, never a pill alone.
3. **Names are italic.** Charts letter water features in italic. Here every
   proper name and title is set in Castoro Italic; everything you use or
   compare is Archivo, with tabular figures in every readout.
4. **The scale is real.** The graduated band at the top of every page is the
   live version: one segment per day, phase boundaries, today in red. It is
   never decoration.
5. **One moment of motion.** On the home cover and character pages the
   contour lines draw in once on load. Everything else moves only when you
   act (opening the index, copying a code). All of it is off under
   `prefers-reduced-motion`. Images are never faded in from invisible.
6. **Trust is visible.** Estimated dates say "estimated"; verified-on stamps
   sit next to what they verify.

## Palette (Night chart)

| Token | Hex | Role |
|---|---|---|
| `--deep` | `#0a1721` | Canvas: deep water |
| `--shoal` | `#0f2230` | Panels and insets |
| `--shelf` | `#163142` | Raised, hover, selected |
| `--isobath` | `#24445a` | Rules and inset borders |
| `--isobath-soft` | `#1a3446` | Hairlines inside panels |
| `--ink` | `#e2edf1` | Primary text, the house accent off character pages |
| `--ink-2` | `#a9bdc8` | Secondary text (9:1 on shoal) |
| `--ink-3` | `#7f98a7` | Tertiary text (5.2:1 on shoal) |
| `--now` | `#ff5468` | Today, live, under 72 hours. Rare: a mark, never a fill |

Element colours (`lib/elements.ts`) are the only other hues: Spectro
`#f0d46a`, Havoc `#ec6aa6`, Aero `#5fd9aa`, Fusion `#f5824f`, Glacio
`#6fc3f2`, Electro `#b28cf6`. They share one lightness, so they read the same
on every depth tint.

`--el` stays the accent hook. Off character pages it is chart ink; character
pages re-tune it to the element (`ElementTheme`). The **Chart ink only**
appearance (`html[data-theme="dark"]`) keeps it ink everywhere.

## Type

| Role | Face | Setting |
|---|---|---|
| Names and titles | Castoro Italic 400 (`--f-name`) | Page titles 40–72px, section titles 24–30px, Resonator names. Sentence case. |
| Reading and UI | Archivo, width 100 (`--f-ui`) | Body 16px / 1.55. Never below 12px. |
| Labels | Archivo, width 86, weight 560 | 12–13px, sentence case, `--ink-3`. No tracked capitals. |
| Readouts | Archivo, width 74, weight 400 | Countdowns and big figures, `tabular-nums lining-nums`. |

Scale (px): 12 · 13 · 14 · 16 · 18 · 21 · 24 · 30 · 40 · 56 · 72. Display
sizes use `clamp()` and fit a 320px screen.

## Layout

```
Desktop (≥ 1024px)                       Phone and small tablet (< 1024px)
┌──────────┬─────────────────────────┐   ┌───────────────────────────┐
│ WuWa     │ 3.8 ▕▏▏▏▏▏▏▏▏▼▏▏▏▏ 12d  │   │ WuWa Today          Find  │ top bar
│ Today    ├─────────────────────────┤   │ 3.8 ▕▏▏▏▏▏▼▏▏▏▏▏▏▏  12d   │ version scale
│          │ page title (italic)     │   ├───────────────────────────┤
│ Live     │ lede                    │   │ content, one column       │
│  Today   │                         │   │                           │
│  Banners │ content: insets on      │   │                           │
│  …       │ deep water, left        │   │                           │
│ Plan     │ aligned, max 1160px     │   │                           │
│ Learn    │                         │   ├───────────────────────────┤
│ Find ⌘K  │                         │   │ Today Banners Chars Teams │ dock
│ UTC+8    │                         │   │                     Index │
└──────────┴─────────────────────────┘   └───────────────────────────┘
```

- The rail is 232px, sticky, with every section grouped (Live, Characters and
  builds, Plan, Learn) from `lib/nav.ts`. The current page is marked by an ink
  bar on its left edge, which slides when you navigate.
- The dock holds the four most-used sections and **Index**, a full-height sheet
  with every section, search and the appearance switch. It sits on the
  safe-area inset; content clears it.
- Content is left aligned. Grid tracks are `minmax(0, 1fr)`; text children get
  `min-width: 0`. Touch targets are 44px.
- Breakpoints: 1024px (rail ↔ bar and dock), 760px (one column ↔ two),
  and 700px for the home cover. Checked at 669×951 first, then 466×678,
  890×626, 390 and 320 wide, then desktop.

## Signature pieces

| Piece | Where | Notes |
|---|---|---|
| **Version scale** | `components/VersionScale.tsx`, `lib/version-scale.ts` | One segment per server day, alternating ink and water like a chart's neatline. Taller ticks at phase starts, red today mark placed after hydration (no layout shift). Links to the version overview. |
| **Contours** | `components/Contours.tsx`, `lib/contours.ts` | Deterministic isobaths seeded by a Resonator's slug, in their element colour, every fifth line an index contour. Unlabelled: the figure stands over the middle, so labels would be hidden. Draws in once on load (off under reduced motion). |
| **Chart title** | `components/PageHero.tsx` | Kicker as a plain line, Castoro Italic title, lede, a thin rule with the freshness stamp. |
| **Rail and dock** | `components/ChartNav.tsx`, `components/ChartIndex.tsx` | Replace the old capsule nav and More sheet. |
| **Search** | `components/CommandPalette.tsx` | ⌘K / Ctrl K / `/`. Grouped results, restyled as a chart index. |

## Images

Official art only, already in the repo (`public/images`): full-body renders,
outfit art, event and card art. Featured "glamour" placements (the home
lookbook, large figure crops) show adult-presenting characters only, cropped
for face and full figure like a fashion editorial: never suggestive framing,
never explicit. Banner leads and character pages always show whoever the data
says, at the same dignified crop.

## Review against the brief

The first plan was a paper "press proof": cream stock, a Didone, vermilion
rules, newspaper columns. That is two of the most common generated looks at
once (cream + serif + warm accent; broadsheet hairlines + zero radius), so it
was dropped. The chart keeps the density and precision but takes its
vocabulary from the game's own world (tides, shores, waveplates), sets names
in italic the way charts do, encodes time as a real scale, and limits colour
to meaning. Labels are sentence case, not tracked capitals; there are no
middle-dot meta strings, no arrows appended to links, and no monospace.
