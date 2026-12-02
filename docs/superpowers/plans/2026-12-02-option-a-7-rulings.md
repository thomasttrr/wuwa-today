# Option A plan 7 (slate palette and desktop split): rulings and deferred minors

Plan: `2026-12-02-option-a-7-desktop.md`. Built Native on `feat/option-a`, commits `4118b93..c3e7a6f`. Then one whole-branch review on Opus (0 Critical, 4 Important, 7 Minor, "with fixes"), and one fix pass (`7fd04fb`). This file keeps the calls made on Tom's behalf, because the run's ledger is deleted at the end.

## Rulings made while building

### The split kit

1. **The index's 2.5px top rule sits on the first row,** not on the nav. The nav keeps 24px of padding above the rows as a floor under the controls, so a border on the nav would float 24px above the first row.
   - Cost if wrong: the top rule runs 12px wider each side than `.cr-index`'s; it matches the other row rules instead.
2. **Button rows take `font: inherit`.** A button doesn't inherit the page font, so its label would fall back to the browser's.
   - Cost if wrong: none visible.

### Guides

3. **`.split-row` takes `color: inherit; text-decoration: none`** (with a test). In the browser the guide rows came out cream: the old sheets colour every link (`a { color: var(--rs-ink) }`), and guides have no `body.rs .gd a` reset.
   - Cost if wrong: none.

### Events

4. **A day group lands at the bar itself,** not 16px under it. Its heading sticks at the bar, so that is where it sits after the jump.
   - Cost if wrong: a heading sits flush to the bar instead of 16px down.
5. **The no-end-date heading lands 16px under the bar on desktop** (`body.rs .ev .ev-perm h2`, with a test). Without it the index's last row would put that heading under the fixed bar.
   - Cost if wrong: none.
6. **The 28px left edge is the text edge.** `.ev-list` sits 12px in (its rows pad 16px inside), and `.ev-perm` and `.ev-foot` sit 28px in with a 688px cap, so text lines up at 28px on both.
   - Cost if wrong: the list's rules start 12px in while the notes' rule starts 28px in.
7. **EventsPage takes `useScrollSpy`'s `go` as `jumpTo`.** The page's hash effect already has a local `go`.
   - Cost if wrong: none.

### News and Banners

8. **News follows rule 6:** `.nw-list`, `.nw-foot` and `.nw-empty` sit 12px in, so text starts 28px in.
9. **The Banners slide class goes on the art's image (or face square), not on `.bn-art`.** `.bn-art` is the clipping box; sliding it 56px past the half's edge would flash a sideways scrollbar in the head.
   - Cost if wrong: none; the art still slides with the panel.
10. **The face square sits inside `.bn-art`:** one positioned, clipped layer for either kind of art.
    - Cost if wrong: none.
11. **The index's colour band takes the head's 520ms colour change,** and stops with it under reduced motion.
    - Cost if wrong: none.
12. **Banners follows rule 6** for `.bn-panel > *` and `.bn-sec`.

## The final review

### Fixed (each with a test that failed first; suite 526/526, build 97 pages)

1. **Index rows underlined on hover on Events and the guides.** The old `a:hover { text-decoration: underline }` outranked the row's reset. The hover rule now sets `text-decoration: none`.
2. **The index's focus ring was paper, under 3:1 on every element colour.** A focused row now rings in ink.
3. **A News pick made deep in the feed left you mid-feed.** The window now goes back to the top first (`newsPickScroll`), instantly, since the items scrolled past are replaced.
4. **Index jumps on Events and Banners didn't move keyboard focus.** Sections and panels get `tabindex="-1"` when needed (`makeFocusable`), so Tab carries on inside the section. Graded up from Minor: the index is how a keyboard user reaches a section.

### Rulings on the review

13. **Guide left halves are taller than 1280×800** (752 to 987px of content in 732px), so the index's lower rows sit below the fold until the half is scrolled. The code stands: the spec says the half scrolls, and Characters' approved `.cr-head` does the same. A more compact desktop guide header is Tom's call.
    - Cost if wrong: laptop users scroll the left half to reach the last rows.
14. **The slate greys lose a little contrast** (spec-approved values). The only text in `--grey-35` is the calculator's placeholder: 3.0:1 before, 2.69:1 now; the field's label carries the meaning.
15. Set aside as already decided: the `body.og` strip above the old footer (plan 8); `/teams` taking the softer element colours (spec call 9); desktop HTML may fetch the build-time phase's art before the Home pick swaps it (as the header colour already does); `sizes="480px"` (the Resonator page's approved values); Characters and Resonator keeping their own index (non-goal); the panel row's bare 5★ count and Events' two "no end date" rows (spec-defined); the art behind the title at 1280 (as the Resonator page, checked in the browser).

## Deferred minors

All six were fixed after plan 7 went live (Tom: "fix minors"), in the commit after `7bf021c`: the panel scrolls into view after a deep phase pick (`phasePickScroll`); `leakLead()` gives the 4.0 tab its art and colour; `useScrollSpy` keeps one media query and reads only the line it needs; the palette floor is 6.6:1; a pick index renders as `role="group"`; `newsTabCount` counts directly, and `useScrollSpy` moved to `components/shell` with `spyLine` and `makeFocusable` in `lib/split-index.ts`.

1. Banners: a phase pick made deep in the page changes only the off-screen panel (the left half's colour, art and title do change).
2. The 4.0 tab's art and colour come from two places; they agree today because Anna is Fusion.
3. `useScrollSpy` reads `--bar-h` and builds a `matchMedia` on every scroll.
4. The palette test's floor is 6.5:1; the spec says 6.6:1 (real minimum 6.69).
5. News's filter index is a `nav` landmark around toggle buttons; `role="group"` would fit better.
6. `newsTabCount` builds full rows just to count; `useScrollSpy` and `spyLine` live under `guide` though Events and Banners use them.
