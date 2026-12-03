# Option A plan 8, round 2 (the clean-up): rulings

Plan: `2026-12-03-option-a-8-round-2.md`. Built Native on `feat/option-a`, commits `1c4ad38..` (6 tasks). Task 4 ran in a subagent at high effort; the rest ran in the main session. This file keeps the calls made on Tom's behalf, because the run's ledger is deleted at the end.

## Rulings made while building

### Setup

1. **Task 4 ran in a subagent at high effort, and the final review at xhigh.** The app refuses a session changing its own effort.
   - Cost if wrong: Task 4's subagent re-read the context (more tokens).

### The proof tool (Task 2)

2. **`diff.mjs` allows 2px of drift on width, height, top, left, margin and rect.** Countdown text widths drift by under 1px between minutes, and a second capture can't catch a clock change.
   - Cost if wrong: a real 1 to 2px geometry shift goes unseen. Colour, font, padding and border stay exact.
3. **`snap.html`'s `?only=` is an exact, comma-separated list of routes.** As a substring, "/" matched every route.
   - Cost if wrong: none.
4. **`tests/reachable.test.ts` starts from Next's special app files, `scripts/` and `next.config.js`** (the plan said every `app/` file). It also checks that every other `app/` file is reached, which is stricter.
   - Cost if wrong: a test-only app file would be flagged.

### The 404 and error pages (Task 3)

5. **Their styles live in `app/lost.css`, with every selector scoped to `.lost`.** Next bundles a root `not-found`'s CSS into every page, so importing `guide-select.css` there reordered the cascade on Teams and Characters.
   - Cost if wrong: about 40 lines copy the guide header's values, so a guide header change won't follow on the 404.
6. **`diff.mjs` ignores `margin` when the element's box is unchanged.** Chrome wrote auto margins as "0px" or "0px 7px" for identical boxes.
   - Cost if wrong: none for layout; a moved sibling still shows in its own box.
7. **The snapshot route `/characters/xuanling` stays as the 404 capture.** It was never a real page (the page is `yangyang-xuanling`). The reference runs became `ref` and `ref2`, with the new 404 swapped in.
   - Cost if wrong: one fewer character page in the proof (Aalto still covers the type).

### The old sheets (Task 4)

8. **The kept base rules keep their old selectors and weight** (`body.rs h1`, `body.rs main`, `body.rs :focus-visible` and so on), in one section near the top of `select.css`, with the old tokens' values written in. The page sheets beat these rules through their `body.rs` prefix; a lighter selector would let page rules win where they lost before.
   - Cost if wrong: none for looks. Task 5 edited font stacks in place instead of tokens.
9. **`body.rs::before` keeps its three radial gradients.** Home, the 404's top strip and every scrollbar gutter paint straight onto the page ground, so the glow is visible.
   - Cost if wrong: a gradient kept that could have gone.
10. **Border-box sizing now covers `::before` and `::after` too** (the old rule covered elements only). No live pseudo-element sets a size together with padding or a border, so nothing moves.
    - Cost if wrong: a future sized pseudo-element with padding measures border-box.
11. **The Outfits thumbnail diffs are the capture tool, not CSS.** Lazy images measure their distance against the browser pane's small window, so thumbnails below the fold never load during a capture.
    - Cost if wrong: a real thumbnail change below the fold on Outfits goes unseen. Tiles above the fold are checked.

### The old fonts (Task 5)

12. **The base font rules now use the site's two fonts** instead of keeping Jost and Cormorant (body text and h3/h4 use Zen, h1/h2 use Dela). A probe found visible text still in Jost: Version's event sub-heads, Aalto's build headings, guide h4s and reward lines, Teams' element tags, and the skip link. Cormorant reached only a screen-reader comma. So this task is a small visible change, not an invisible one.
    - Cost if wrong: Tom may prefer those spots as they were. Reverting is two lines in `select.css` plus the font imports.

### Docs (Task 6)

13. **The countdown boot is dead but stays.** `CdBoot` was the last thing that drew a countdown placeholder, and no built page has one now. The inline `__cd` script, `lib/countdown-boot.ts` and the `[data-cd-v]::before` rule still ship; the docs say so.
    - Cost if wrong: about 1 KB of inline script on every page until a follow-up removes it.

## Final review

One whole-branch review on Opus at xhigh effort (`9ca5851..254ed8b`): 0 Critical, 1 Important, 7 Minor, "ready to merge with fixes". It checked every class the six old sheets styled against the built pages and found nothing still rendered that lost its styling.

### Fixed

1. **`.superpowers/` and `.playwright-mcp/` are now git-ignored.** About 650 MB of snapshot runs sat one "stage all" away from a commit. Test: `tests/gitignore.test.ts`. (`dfe53c5`)
2. **The 404's Search gives focus back to its own row on Safari.** Safari doesn't focus a button on click, so the Shell fell back to the dock's Menu link. `openSiteSearch` now passes the button. Re-graded from Minor because Review Focus 4 asks for exactly this, and Tom tests on an iPhone. Test: `lost-page.test.ts`, plus a browser check with focus on the page body. (`38d5073`)
3. **ARCHITECTURE.md and DESIGN.md no longer name deleted files**, and they say what the guards actually cover. Fixed here because Task 6's own check was not met. (`a9d03ef`)

### Rulings

14. **The `body.rs::before` glow stays.** This round had to be invisible; whether it goes is Tom's call.
    - Cost if wrong: a faint glow Tom may dislike stays.
    - Resolved after release: Tom said "drop the glow". The rule is gone and every page sits on flat ink.
15. **The 4.0 header colour that flips between captures is left for its own look.** It flips pink and orange between runs of one build, so it is not CSS. It may be a real intermittent bug in `VersionPage`.
    - Cost if wrong: an occasional wrong header colour on `/version#4-0`.
    - Resolved after release: not a site bug. The page paints the live tab first (static HTML), then opens 4.0 and eases the header to orange in 0.52s. A hidden tab or pane pauses that transition, so a capture there read its start. The live site opens 4.0 in orange every time. `snap.html` now switches transitions and animations off in each capture, and a front-tab run and a background-tab run match with 0 diffs (Home and Aalto too, which were the other "timing noise").

### Deferred minors, then fixed

Tom said "Fix the minors first", so all six are fixed, each test-first:

1. The Try again row is pinned as a `<button>` that calls `retry()`. `old-layer.test.ts` also catches an unquoted old font name and any `og-` class. (`e8380b0`)
2. The 404 row hints are block `<span>`s, so the buttons hold only phrasing content. A snapshot of the 404 at all 7 sizes matches the old one. (`103bdfb`)
3. `select.css` lost the dead `body:not(.rs)` rule and the comments that blamed deleted sheets. (`bbd9a87`)
4. Style-snap clears localStorage and sessionStorage before each capture, and `diff.mjs` counts files only the second run has. (`2bb13b6`)
5. The dead countdown boot is gone: the inline script on every page, `lib/countdown-boot.ts`, its CSS rule and its test. (`308a1e9`)
6. The top bar's search link passes itself as the opener, like the 404's Search. (`7d263f4`)
