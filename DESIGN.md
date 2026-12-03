# WuWa Today: Design System (Option A, "Select screen")

One system, built like a game's character select. Each page opens on a
header in the current character's element colour, and its content sits on a
dark slate page below. Since plan 8 round 2 (Dec 3, 2026) the old
"Resonance / Aftermath" layer is gone: no old sheet, font or component is
left. `tests/old-layer.test.ts` keeps the old sheets, fonts and body class out, and
`tests/reachable.test.ts` fails on any file nothing imports.

## Principles

1. **Colour comes from the character.** `--el` is the element colour of the
   Home hero pick (a registered `<color>`, so a change eases across the page).
   Headers fill with it; everything else is ink and paper.
2. **Dense and scannable.** Ruled rows, not padded cards. Labels are plain
   sentence case; numbers sit in the text, not in big stat tiles.
3. **Solid surfaces.** No glass (`backdrop-filter`), no gradients, no heavy
   shadows; a shadow appears only on a focus ring. `tests/plan8-css.test.ts`
   enforces this on the plan 8 sheets and on `select.css`'s shared kit
   (`.skip`, `.ft`, `.rail`, `.sheet`, `.cards`). Every page sits on flat
   ink; the old glow behind the page is gone (Dec 3, 2026). The only
   gradients left are art edge fades (`mask-image`) and the hatched
   placeholder.
4. **Two fonts.** Dela Gothic One for display (`--font-display`), Zen Kaku
   Gothic New for everything else (`--font-body`). Both are self-hosted
   latin subsets (`next/font/local` in `app/layout.tsx`).
5. **Copy:** no em dashes, middle dots or arrows; errors say what happened
   and what to do.
6. **Phones first.** Test at 375x812, 669x951, 466x678 and 890x626 (the
   iPhone Duo, folded and open), then 1024x768, 1280x800, 1280x600. Never a
   sideways scroll.

## Tokens (`app/select.css`, `:root`)

| Token | Value | Use |
|---|---|---|
| `--ink` | `#0e1319` | Page ground, text on colour |
| `--paper` | `#eef1f4` | Text on ink, selected pills |
| `--el` | hero's element | Headers, accents |
| `--grey-90` … `--grey-11` | slate-tinted steps | Soft text (90), secondary text (64), rules (18), raised rows (11) |
| `--font-display`, `--font-body` | Dela, Zen | The only two `font-family` values a sheet may use |
| `--bar-h` | `64px` | Top bar height, for sticky offsets |

Under the tokens, `select.css` keeps the base rules from the old layer that
pages still lean on (box sizing, body, links, `main` and `.container`
padding, heading sizes, focus ring, selection, the open-dialog scroll lock,
reduced motion).

## Sheets

`app/select.css` is the only global sheet. Each page adds its own:
`home-select.css`, `news-select.css`, `guide-select.css` (every guide, and
Version's and Teams' rows), and the route folders' `*-select.css`
(banners, events, roster, resonator, teams, outfits, version).
`app/lost.css` styles the 404 and error pages; Next bundles a root
`not-found`'s CSS into every page, so every rule in it is scoped to `.lost`.

## Components

| Piece | Where | Notes |
|---|---|---|
| Shell | `components/shell/` | Top bar, dock, Menu (`PauseMenu`) with search, back pill, page wipe, `Sheet` (a `<dialog>`), tab rail, card strip, split index. `openSiteSearch()` opens the Menu's search from a page. |
| Guide page | `components/guide/` | Colour header with facts, chip bar, sections of ruled rows. Beginner, Echo sets, Glossary, Graphics settings, Leaks and the mode guides use it. |
| Lost page | `components/LostPage.tsx` | The 404 and error pages: guide-style header, a row per dock page, Search. |
| Home | `components/home/` | Hero (swipe and tilt), feed, quest log. |
| Explorers | `components/TeamsExplorer.tsx` and the route folders | Teams, Outfits, Characters, Banners, Events. |

## Proving a restyle invisible

`scripts/style-snap/` records every element's computed style on 21 routes
at the 7 test sizes and diffs two runs (`node scripts/style-snap/diff.mjs`).
Build, run `node scripts/style-snap/serve.mjs out 4320 .superpowers/snaps`,
then open `http://localhost:4320/__snap?run=<name>` (`&only=` takes an exact,
comma-separated route list; write `#` as `%23`). Runs land in the
git-ignored `.superpowers/snaps/`.
Each capture starts with empty storage and with CSS transitions and
animations switched off, so it reads settled styles even in a hidden tab.
Capture twice before a change to learn what noise is left (clock text,
lazy thumbnails below the fold).
