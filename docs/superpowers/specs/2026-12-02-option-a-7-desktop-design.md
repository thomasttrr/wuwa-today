# Option A plan 7: palette and desktop split screen (design)

Status: draft for Tom's approval, Dec 2, 2026. Parent spec: `2026-11-30-new-direction-design.md`
(Round 3, part 8, "Desktop: split screen" and "Still open"). Roadmap:
`docs/superpowers/plans/2026-11-30-option-a-roadmap.md`.

## Why

From 1024px wide, Home, Characters and the Resonator pages are split screen: a sticky left half
in colour, and a right half that scrolls. Banners, Events, News and the five guides are still a
608px phone column under a full-width colour band, with empty black space on both sides. Plan 7
gives those four page types the same split screen. The parent spec decided the split ("inner pages
keep their colour header on the left half"); the desktop board never drew these pages.

While deciding, Tom asked to step "a little" away from the ZZZ colour scheme: pure black, pure
white and bright candy accents. So plan 7 also moves the whole site to a new palette.

## What Tom decided (Dec 2)

1. **Order.** Plan 7 is the palette and the desktop split screen. The 16 pages still in the old
   look, and removing the old CSS and fonts, become plan 8.
2. **Left half.** It holds the title, the page's own controls and an index of sections to jump
   to, like the Characters tier index.
3. **Art.** Only Banners gets art in its left half: the chosen phase's first 5★, cut off at the
   right edge like a Resonator page. Events, News and guides stay plain colour.
4. **Palette: "Both, lightly".** A deep blue-slate ground instead of pure black, a slightly softer
   white, and element colours moved halfway toward the game's own element hues. Compared live on
   https://claude.ai/artifact/Sqh1DS5ghSAuEVVSz5cVg3.
5. Tom approved the rest of the recommended calls (listed under "My calls").

## Goals

- One palette across every page in the new look, with the values below.
- Banners, Events, News and every guide built on `GuidePage` are split screen from 1024px.
- Nothing changes below 1024px except colour.

## Non-goals

- The 16 old-look pages (plan 8). They keep their own CSS. The new palette reaches them only
  through the shell (the bar, dock and menu) and any `var(--ink)` or `var(--paper)` they read.
- Removing old CSS or fonts (plan 8).
- Moving Characters or the Resonator page onto the new split kit. They already work, so they
  stay as built. They take the new palette through the tokens.
- New content, new data fields, new routes.

## Anti-goals (a failure even if it works)

- It reads as ZZZ again: neon accents, pure black, or white outlines that glare.
- The four pages drift apart: different sticky offsets, index styles or hover behaviour.
- A left half's controls or index can't be reached on a short window (1280×600, 1024×640).
- Anything moves on hover except what the parent spec allows: outlines on top-bar pills, a slight
  zoom on faces, and the index rows' fill.

## Constraints

- Copy rules: no em dashes, middle dots or arrows in visible copy, sentence case, no caps
  eyebrows.
- Images only from `public/`. No new image files, no downloads, no new npm packages.
- Server time (UTC+8) for every date and time.
- Reduced motion turns off every new transition and smooth scroll.
- The repo is hand-formatted at about 140 columns. Never run prettier.
- CSS specificity: `body.rs .X a { color: inherit; text-decoration: none }` outranks plain link
  classes. Page link and hover rules need `body.rs .<root> …` in front. Plan 6 hit this twice.
- Checks: `npm run verify` (check, typecheck, lint, test) and `npm run build` (97 pages) stay
  green. Stop the dev server before a build.
- Browser checks at 1280×800, 1280×600, 1024×768, 1023×800 and 375×812, plus Tom's iPhone test
  size (669×951). The browser pane is hidden, so finish animations by hand
  (`document.getAnimations().forEach(a => a.finish())`) and scroll with `behavior: 'instant'`.
- Git: commit on `feat/option-a` with the noreply identity copied from `git log -1
  origin/feat/option-a`; end messages with `Co-Authored-By: Claude Opus 5.5
  <noreply@anthropic.com>`. Never stage `.superpowers/`. No push to main, no PR, without Tom.

## Approaches considered

1. **Shared split kit (picked).** One set of desktop split rules and one index component. Each
   of the four page types puts its header pieces in the left slot and the rest in the right. The
   sticky, height, short-window and hover rules exist once, so the pages can't drift.
2. **Per-page CSS, as plan 6 did.** Each page gets its own 1024px block and its own index
   markup. Each page stands alone, but the sticky rules and index styles get copied four times.
3. **One layout component for every page,** with Characters and the Resonator page refactored
   onto it. The most uniform result, but it reworks two pages that shipped on Dec 2.

Tom left the how to me. I picked 1: it guards the "pages drift apart" anti-goal without touching
the pages that already work.

## The palette

Almost every new-look colour comes from the tokens below. Replace these values exactly. The one
exception is `app/banners/banners-select.css`, which has 15 hard-coded neutral greys (`#333`,
`#e6e6e6`, `#2e2e2e`, `#5a5a5a`, `#262626`), each equal to an old token value: swap each for its
token (`--grey-20`, `--grey-90`, `--grey-18`, `--grey-35`, `--grey-15`), so Banners takes the slate
greys too. No other colour values change.

**`app/select.css` tokens**

| Token | Now | New |
|---|---|---|
| `--ink` | `#000000` | `#0e1319` |
| `--paper` | `#ffffff` | `#eef1f4` |
| `--el` (default) | `#ffd23d` | `#efc84d` |
| `--grey-90` | `#e6e6e6` | `#e2e7eb` |
| `--grey-83` | `#d4d4d4` | `#d1d5d9` |
| `--grey-64` | `#a3a3a3` | `#a0a4a8` |
| `--grey-54` | `#8a8a8a` | `#878a8f` |
| `--grey-42` | `#6b6b6b` | `#686b70` |
| `--grey-35` | `#5a5a5a` | `#575a5f` |
| `--grey-34` | `#575757` | `#54575c` |
| `--grey-23` | `#3a3a3a` | `#363b40` |
| `--grey-20` | `#333333` | `#2f3439` |
| `--grey-18` | `#2e2e2e` | `#2a2f34` |
| `--grey-15` | `#262626` | `#22272c` |
| `--grey-13` | `#222222` | `#1e2328` |
| `--grey-11` | `#1c1c1c` | `#181d22` |

The greys keep their lightness (OKLab L) and take the ground's hue (about 253°) at low chroma.

**`lib/elements.ts` `ELEMENT_COLORS`**

| Element | Now | New |
|---|---|---|
| Spectro | `#ffd23d` | `#efc84d` |
| Havoc | `#ff7eb3` | `#ec73a0` |
| Aero | `#4fe3ad` | `#47d0a3` |
| Fusion | `#ff9a5c` | `#f58d56` |
| Glacio | `#8fd4ff` | `#7ec5f1` |
| Electro | `#c9a8ff` | `#bb9bf2` |

`ELEMENT_FALLBACK` (`#a7a9b4`) stays. Every element colour keeps at least 6.6:1 contrast against
the new ink, both ways (ink text on a colour band, and colour text on the ground).

**Elsewhere**

- `app/layout.tsx` `themeColor` and `app/manifest.ts` `background_color` and `theme_color`
  become `#0e1319`.
- The `#000` values in `app/select.css` mask gradients stay: a mask reads alpha, not colour.
- Tests that pin the old hexes (`tests/elements.test.ts`, fixtures in `tests/guide.test.ts` and
  `tests/hero.test.ts`) move to the new values.
- Old-look pages are not re-coloured beyond what reads the tokens or `ELEMENT_COLORS`. That
  includes `/teams` and `/beginner/first-teams`, whose `TeamsExplorer`, `SelectorCards` and
  `ObsidianTeamCard` read `ELEMENT_COLORS`: they take the softer element colours now. No second,
  old colour list is kept; plan 8 redoes those pages anyway.

## The split kit

From 1024px, a page root that opts in becomes two equal columns, as `.cr` does today:

- **Left half (`.split-head`):** `position: sticky; top: var(--bar-h); height: calc(100vh -
  var(--bar-h))`, a flex column, `overflow-y: auto` so short windows scroll inside it. Padding,
  title size (the `min(84px, …)` fit Characters uses) and the root's `margin-top: -1.75rem` match
  `.cr-head` and `.cr`. The background is the page's colour, and the text is ink.
- **Right half (`.split-body`):** scrolls with the page. Its content stops at 720px wide,
  aligned to the split, with the same side padding as the Characters grid.
- **The index (`SplitIndex`, `components/shell/SplitIndex.tsx`):** sits at the bottom of the left
  half (`margin-top: auto`), under a 2.5px top rule in ink. Each row is the section's name and an
  optional count, in the type and spacing of `.cr-index-row`. Hover (with `hover: hover` only)
  fills the row in ink with paper text, exactly as `.cr-index-row:hover` does. The row for the
  section you're reading carries `aria-current="location"` and the same fill. Rows are anchor
  links with `data-no-wipe`, or buttons where the index filters (News).
- **Landing under the bar:** headings and anchors the index targets use `scroll-margin-top:
  calc(var(--bar-h) + 16px)` on desktop, since there is no chip row above them.
- The site footer follows main, so the left half scrolls away at the very end of the page, as on
  Characters (plan 6 ruling 12).
- The phone colour band under the bar (`.sh-band` in `app/select.css`) is already hidden from
  1024px, so it never paints across the right half. Nothing to add.

Class names use the `split-` prefix, which is unused today.

## Per page

**Banners (`components/banners/BannersPage.tsx`)**
- Left: the h1, the phase bars and tabs (unchanged behaviour, including swipe and arrow keys),
  the art, and the index.
- Art: the same Resonator whose colour the left half already takes. `headerColor()` in
  `lib/banners-page.ts` uses the Home pick when the pick is on the tab being viewed, and the
  tab's first 5★ otherwise; the art follows that one rule, so colour and art never disagree.
  One shared helper picks the Resonator and gives both. Art is its full render from `cast` (as
  Home's hero uses), or from `leakArt` on the 4.0 tab. It sits behind the title and controls, cut off by the left half's
  right edge, like `img.rp-art`. When that Resonator has no render, use the face in a rounded
  square, like `.rp-sq`. The art changes with the tab and keeps the tab's slide animation, off
  under reduced motion.
- Index: the panel's own title (for example "Version 3.8, Phase 2", with the number of 5★s as the
  count), Who to pull (`#who`), Can you afford it? (`#afford`) and Waiting for a rerun (`#reruns`,
  with the rerun count). The lit row follows the scroll.
- Right: the phase panel, Who to pull, Can you afford it, Waiting for a rerun.

**Events (`components/events/EventsPage.tsx`)**
- Left: the h1, the week line, the week strip, Still to claim with its note, and the index.
- Index: one row per group ("Ends Thu Dec 3", "Unlocks Mon Dec 7", "New in 3.8, no end date"),
  with the number of events in it. Each group's `<section>` gets a stable id built from its kind
  and day. The ended fold is not in the index.
- Right: the groups, the fold, the no-end-date notes and the foot.

**News (`components/news/NewsPage.tsx`)**
- Left: the h1, the summary line, and the kind tabs as the index: All, Notices, Leaks, Codes,
  Reveals, each with its item count. They keep their filter behaviour and `aria-pressed`. The
  pressed row is filled in ink, as the current row is elsewhere.
- Right: the day headings and items, the last-visit line, the empty state and the foot. Day
  headings stick under the bar, not under a chip row.

**Guides (`components/guide/GuidePage.tsx`, all five guides)**
- Left: the h1, the sub line, the tick row, the facts, and the chips as the index.
- The index keeps `useScrollSpy`'s behaviour: tap to scroll and the lit row follows the page. On
  desktop the reading line is the bar's bottom, since the chips no longer sit above the content.
  `components/characters/ResonatorPage.tsx` also uses `useScrollSpy` with its chips above the
  content: its behaviour must not change.
- Right: the sections and the sources.

## My calls (Tom approved the set; any can still change)

1. The left half's colour is whatever the page's header uses today (the phase colour on Banners,
   the Home pick's colour elsewhere).
2. Two equal halves at every desktop width, as Characters. On wide screens the right half's
   content stops at 720px.
3. Rows that open (Events, News) still open in place on the right.
4. Index rows react to hover the way the tier index does. Nothing else new moves on hover.
5. Under 1024px nothing changes except colour.
6. Characters and Resonator pages keep their own CSS. Their tier index is not moved onto
   `SplitIndex` in this plan.

Settled after the builder check (my calls, not yet seen by Tom):

7. Banners art follows the same Resonator as the left half's colour: the Home pick when it's on
   the viewed tab, otherwise the tab's first 5★. Without this, picking the second 5★ on Home
   would pair one Resonator's colour with the other's art.
8. Banners' 15 hard-coded greys move onto the grey tokens, so Banners isn't the one page with
   neutral greys on slate.
9. Old-look pages that read `ELEMENT_COLORS` (`/teams`, `/beginner/first-teams`) take the softer
   element colours now, rather than keeping a second colour list until plan 8.
10. Hovered and current index rows use paper text on ink, exactly as the tier index does.

## Left to the builder

- Exact markup for splitting each page's header into the left slot. Keep each page's phone
  markup order where possible, so the phone layout doesn't change.
- How the index learns its counts and lit row on each page, within the behaviour above.
- The art's exact size and position on Banners. Start from the Resonator page's values.
- Tests: the palette values, contrast against the new ink, and the index's rows and counts for
  each page (pure functions where there is logic). The CSS rules the anti-goals depend on get
  the same parser-style checks as `tests/characters-css.test.ts`.

## Not in plan 7 (plan 8)

- The 5 Beginner pages, Echo sets, Teams, Glossary, Graphics settings, Leaks, Outfits, Phase 2,
  Pre-farm, Save for 4.0, Version and Version 4.0: keep, merge or retire each, then move the kept
  ones to the new look.
- Remove `content.css`, `resonance.css`, `resonance-shared.css`, `guide-kit.css`,
  `theme-dark.css` and `aftermath.css`, and the Cormorant, Jost and Geist Mono fonts.
