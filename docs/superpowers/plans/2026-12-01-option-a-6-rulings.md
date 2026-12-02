# Option A plan 6 (Characters): rulings and deferred minors

Plan: `2026-12-01-option-a-6-characters.md`. Built Native on `feat/option-a`, commits `f71a230..8c740ba`. Then one whole-branch review on Opus, and one fix pass (`6b3b63e`). This file keeps the calls made on Tom's behalf, because the run's ledger is deleted at the end.

## Rulings made while building

### Characters and the tier list

1. **The metadata's version is the live one** (`versionNow().version`), as the old page used.
   - Cost if wrong: the description names 3.8 while 4.0 is pending, which is still true.
2. **The `#tier-<id>` anchors sit on each tier's section,** not on zero-height spans. A sticky heading stays inside its own section, so it sticks only over its own faces, and the anchor still lands the heading under the bar.
   - Cost if wrong: a jump lands a few px off; one CSS line.
3. **The search test's link checker learns `/characters#tiers`.** The nav item now carries that hash, and the "links only to pages and anchors that exist" guard has to know it.
   - Cost if wrong: none; a wrong hash still fails.
4. **The old Resonator page's "Tier list" button and four stale comments moved off `/tier-list` too,** though Task 5 rewrote that page anyway.
   - Cost if wrong: none.

### A Resonator's page

5. **`livePhaseIndex` takes any list with `endsAt`,** so the banner line can pass its phase windows. It only ever read `endsAt`.
   - Cost if wrong: none; callers unchanged.
6. **Six records with no https source** (Chisa, Hsin, Iuno, Lucilla, Lynae, Suoming) read "Data current as of version X." alone. A dangling "Sources: " reads broken.
   - Cost if wrong: one string.
7. **Unreleased Resonators empty every build field,** not only the ones the brief listed. Anna and Lucielle have no build data at all.
   - Cost if wrong: none.
8. **The glance's Echoes line takes the first real set,** skipping placeholders (the prototype took the first, same result today). A Resonator in several pick-one pools gets the latest.
   - Cost if wrong: one line of copy.
9. **The "unreleased" page title keys on having no ranked weapons** (Anna, Lucielle), not `isPreRelease()`, which also flags Suoming.
   - Cost if wrong: one title.
10. **`og-seq-*` and `og-plain-box` in content.css are now unused but stay.** They sit in the old character block shared with the /echo-sets plates.
    - Cost if wrong: a few KB of dead CSS.

### Desktop

11. **The hovered tier row's colour outranks `body.rs .cr a { color: inherit }`,** the same trap as Task 5's tier pill.
    - Cost if wrong: none.
12. **The left halves scroll away with the page as the site footer arrives,** not fixed for good. The footer follows main on every page.
    - Cost if wrong: a 22px nudge when a tier link lands near the page end.
13. **The Characters header scrolls on very short windows,** so the tier index stays reachable. Resonator headings and old-id anchors use bar + 75px on desktop, so they still land 14px under the taller chip row.
    - Cost if wrong: a scrollbar in the coloured half on very short windows.

### Set aside by the final reviewer

14. **Copy the spec's table drops stays dropped:** uncertainty caveats, `teams_meta` notes, third teams, set and material notes, and the old hub's search, sort and filters.
    - Cost if wrong: a later plan restores what's missed.
15. **On phones, a no-art Resonator's name overlaps the face square.** That's the board's look, and the ring keeps it legible.
    - Cost if wrong: one CSS nudge.
16. **The Rover face icon shows both Rovers.** That's the image, not this branch.
17. **The phone band fades over 520ms on client navigation** while the header already has the new colour. That's the shell's transition, shared with Banners.
18. **The element filter doesn't announce the count to screen readers.** `aria-pressed` carries the state.
    - Cost if wrong: a polite live region later.
19. **iPad landscape (1024px+) gets the split layout.** The spec ties the split to width, and it works by touch.
20. **Fractional widths between 1023 and 1024px fall through both media rules.** That's a site-wide pattern.
21. **`redirects()` in next.config.js does nothing under static export.** That's the existing pattern; vercel.json carries `/tier-list`.
22. **"Back to <this page>" after typing a URL** is the trail's existing behaviour.

### Not checked

- The browser checks ran at 1280×800, 1280×600, 1024×768, 1023×800 and 375×812, with the pane hidden: smooth scrolling and transitions were finished by hand, so chip-tap scrolling was checked through the same scroll margin the hash uses.

## Fixed after the final review

The review found no Critical issues. Five came as Important; four Minors were raised to Important for what a visitor sees.

1. **Shell Credits showed a stray ", " on 59 pages.** The data's `"farm": "—"` became a comma. A placeholder made only of dashes now reads as nothing.
2. **Links read as plain text on both pages** (sources, Echo set names, the Prydwen note). The pages' link reset outranked them.
3. **`/characters#tiers` hid the first row of faces** under the SS heading. That's where the nav, the menu, the `/tier-list` redirect and Home's card land.
4. **The Characters title overflowed its half from 1024 to about 1200px wide.** It now shrinks to fit.
5. **On short desktop windows the glance card covered the name block and the tier link.** They now flow in a column.
6. **Lily's cost layout ran past the edge** (raised from Minor: she's on the banner now). It wraps.
7. **"3-piece + 2-pc" on 10 pages** (raised: it breaks the copy rule). Every "-pc" now reads "-piece".
8. **A sentence showed as the bold Energy Regen value** for Lucilla, Changli and Zani (raised). The glance now cuts at the em dash.
9. **Galbrena's glance read "Fusion DMG, Fusion DMG, ATK%, ATK%"** (raised), and her stat rows had duplicate keys. Each stat and piece is named once.

## Deferred minors

None left: Tom asked to fix all three before going live.

## Minors fixed

1. **A preview build shows its own day on Resonator pages.** `buildNow` now reads `BUILD_NOW` (as Characters does), so `WUWA_BUILD_NOW=… npm run build` gives that day's badges and banner lines in the static HTML. Test: "is the WUWA_BUILD_NOW day on a preview build".
2. **The banner line is pinned at the flip:** "On the banner now, until Thu Dec 3, 09:59" at 09:58, "Last ran in 3.8 Phase 1, 1 phase ago" at 09:59; the incoming Resonator reads "from … 10:00" at 09:59 and "now, until Mon Dec 21, 11:59" at 10:00. The behaviour was already right, so the test passed at once; changing `<` to `<=` in `bannerLine` made it fail, which shows it catches a one-minute slip.
3. **The copy rules run on copy only.** `plainCopy` skips `slug`, `color`, `src`, `srcSet`, `face`, `href`, `startsAt`, `endsAt` and the built `sources` line, so an address or time with a dash in it stays as the data has it. Every page's visible copy is unchanged.
