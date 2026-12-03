# Option A plan 8, round 1 (the old pages): rulings and deferred minors

Plan: `2026-12-02-option-a-8-round-1.md`. Built Native on `feat/option-a`, commits `982d744..6bb6eb0` (16 tasks), plus two of Tom's follow-ups: echo set images and structured main stats (`3d8e11e`), and accurate, presentable images (`ebf158c`). Then one whole-branch review on Opus ("ready to merge after one fix": 0 Critical, 1 Important, 12 Minor) and one fix pass (`59b9201`). This file keeps the calls made on Tom's behalf, because the run's ledger is deleted at the end.

## Rulings made while building

### The shared kit (Tasks 1 to 3)

1. **The no-slop guard checks only this round's selectors in `app/select.css`** (`.skip`, `.ft`, `.rail`, `.sheet`, `.cards`). The page sheets get the full check. Plan 7's approved rules (a hover inset shadow, art mask fades, a hatched placeholder) would fail it otherwise.
   - Cost if wrong: a new slop rule in select.css under another prefix slips past.
2. **The guard test joins a rule's `selectors[]`** (the plan read `r.sel`). The skip link's focus rule is `:root .skip:focus-visible` so it outranks `body.rs :focus-visible`.
   - Cost if wrong: none.
3. **The footer disclaimer is kept word for word** except its em dash ("community trackers — always" became ", so always").
   - Cost if wrong: one wording change Tom didn't see.
4. **The rail has its own `:root .rail-tab:focus-visible`** (same declarations as `.bn-focus`), and `.rail button { font: inherit }` replaces `.bn button` for the tabs. Banners' geometry is identical at 375 and 1280.
   - Cost if wrong: none seen.
5. **`.card` sets its own padding, background and radius.** It clashes with the old `content.css` `.card`; select.css loads last, and the clash goes with content.css in round 2.
   - Cost if wrong: an old page using `.card` nearby; none found.

### Version (Tasks 4 to 6)

6. **The countdown reads "in 1 day" on launch eve** (tested) and "today" on the day (unreachable, since launch is 00:00).
   - Cost if wrong: none.
7. **VersionPage takes phases and cast instead of a fixed live lead,** so the lead follows the clock and Home's pick, like Banners.
   - Cost if wrong: none; only the props differ from the plan.
8. **Codes use Home's code tile** (one `.hf-code` per code) instead of the old-look HomeCodes list.
   - Cost if wrong: Tom may want the full list styling back.
9. **LaunchCountdown dropped from Version.** 3.8 went live Nov 12, so it only read "Playable now".
   - Cost if wrong: none until 4.0 pre-download, which gets a new checklist anyway.
10. **A hash naming a preview section opens the preview tab;** picking a tab writes its `#id` with `replaceState`; after a hash lands, the page scrolls to the target once the tab is on screen (found in the browser: `#vo-events` from the 4.0 tab didn't scroll).
    - Cost if wrong: none seen.
11. **The Banners row sits in its own small section after What's new** (index "Banners"). The spec didn't fix the order.
    - Cost if wrong: one reorder.
12. **SEVEN, DRIPS and PREVIEW_40_INDEX live in `app/version/preview-40-data.ts`** (re-exported from Preview40), so node tests import them without JSX. The plan put them in Preview40.tsx.
    - Cost if wrong: one extra file.
13. **The news label test moved from `/version-4-0` to `/version#4-0`.** The old path is a redirect now.
    - Cost if wrong: none, same label.
14. **Stale `.next/types` removed after deleting the route** (typecheck read a generated validator).
    - Cost if wrong: none, generated files only.

### Teams (Tasks 7 and 8)

15. **Mode names: Best teams, Tower, Wastes, Budget.** Short enough for two-to-a-row tabs at 375px.
    - Cost if wrong: a label change.
16. **Tower and Wastes split into index-able sections** (`tower-<id>`, `keep-out`, `buffs`, `half-N`), so the chips and the index jump within a mode.
    - Cost if wrong: anchors to rename.
17. **Modes stay two to a row on desktop too.** Four across the 432px left half truncates the names.
    - Cost if wrong: one media rule.
18. **Team rows drop "You own N of 3" and the visible role labels.** Roles are in each face's aria-label and the page foot gives the slot order. Denser rows.
    - Cost if wrong: re-add a line under the faces.
19. **"Teams I can field" with an empty roster shows only "Mark your roster first"** (no empty sections).
    - Cost if wrong: none.
20. **The `tm-jump`, `tm-pill` and `tm-focus` leftovers wait for round 2's CSS clean-up** (harmless: a min-height on coarse pointers).
    - Cost if wrong: dead selectors until then.

### The beginner guide (Task 9)

21. **Milestones keep the UL 35 row** (the brief listed 5, 15, 25, 45). The old page had it.
    - Cost if wrong: one extra row.
22. **Mistakes is a list,** not rows with leads. Five traps read as a list.
    - Cost if wrong: restyle one section.
23. **In a guide that groups sections, every index row reads as its chip;** ungrouped guides keep section titles. Mixed labels read oddly.
    - Cost if wrong: index labels change on one page.
24. **useScrollSpy finds chips by `data-gd~=`** (space-separated ids), since a grouped chip owns several ids.
    - Cost if wrong: none for single-id chips.
25. **The old Obsidian and PageHero components stay** until round 2's clean-up.
    - Cost if wrong: dead code until round 2.

### Outfits, now the Showroom (Task 10)

26. **Shelf order follows the spec** (outfits, accessories, weapons, gliders and wings, echo skins, bikes, the rest), not the old order.
    - Cost if wrong: reorder one array.
27. **`Wardrobe.tsx` keeps its filename but exports Showroom.** The brief lists it as Modify.
    - Cost if wrong: a rename in round 2.
28. **The feature is one button** (art, name, Resonator, tags, price); the Resonator link lives in the quick look, since a link inside a button is invalid.
    - Cost if wrong: one more tap to reach the Resonator.
29. **The old `#runway` and `#catalog` ids are dropped.** Nothing links to them, and they led to the page top.
    - Cost if wrong: an old shared link lands at the top.
30. **"All <n>" keeps the shelf name as screen-reader text.** A bare count reads poorly aloud.
    - Cost if wrong: none.

### Echo sets and Glossary (Task 11 and Tom's follow-up)

31. **SetCard gains optional details** (member echoes, where to farm, main stats). The spec names the card's core pieces but drops none of the old per-set content.
    - Cost if wrong: longer cards.
32. **Member echoes became text and new echoes became rows, without icons** (later reversed by Tom's follow-up, see 36).
    - Cost if wrong: none now.
33. **The "short version" notice became the sets section's intro;** the pill became "<role>, best in slot" plus the For faces.
    - Cost if wrong: copy change.
34. **Electric Reflection's faces are Electro Rover, Hsin and Buling** (the who text names Buling).
    - Cost if wrong: one face.
35. **The nav band tests for /glossary and /echo-sets were written with the change, not watched red** (trivial list entries).
    - Cost if wrong: none.
36. **Main stats became structured builds drawn as a slot strip** (five slots in order, main echo, substats, aim, note), with numbers copied from each wearer's own page (Hsin, Electro Rover, Lily, Xuanling, Suisui, Hiyuki); member echoes and new echoes carry their icons. A strip mirrors the in-game loadout, so 3-4-3-1-1 against 4-3-3-1-1 shows at a glance.
    - Cost if wrong: a set's build can drift from a character page when only one is updated.
37. **Suisui's build on the set card is 3-4-3-1-1,** because Forbidden Bastion (a 3-cost) takes the main slot; her own page writes 4-3-3-1-1 with the same main echo.
    - Cost if wrong: two layouts for her until her page is aligned (a data fix for Muse).

### Graphics settings (Task 12)

38. **SwitchOption gains an optional sub** (the tier's hardware line, e.g. "RTX 50, RTX 4080 and up"). The old cards had it as their heading.
    - Cost if wrong: one line per view.
39. **The control is two by two under 560px and four across above,** 18px corners at every width, so "Older PC and phones" fits on one line.
    - Cost if wrong: a layout tweak.
40. **The "Since" column folds into each option's text** ("Since 2.6."), and HDR's tag is "Not released". Rows carry one tag.
    - Cost if wrong: copy change.

### Leaks (Task 13)

41. **The claim count pins the old page's 67 claims plus its 11 cast rows (78).** The cast rows are claims with a version.
    - Cost if wrong: a recount if Muse counts differently.
42. **GuideClaim gains an optional `when`, and ClaimMedia gains credit, width and height.** The old page showed all four.
    - Cost if wrong: nothing if unused.
43. **Claims render as a bold lead running into the text,** not lead-over-text rows. The old leads are sentence fragments.
    - Cost if wrong: a layout change if Tom wants rows.
44. **"File 0N" cross-references became section names;** the /phase-2 link was dropped (Task 15 retires it), /banners kept.
    - Cost if wrong: none.
45. **RevealAllSpoilers removed** (one spoiler image left). The cover fades out over 200ms (none under reduced motion) and focus moves to the image's frame.
    - Cost if wrong: a reveal-all button if spoilers multiply.
46. **Amethyst gets a plain card with no element** (her element is leak-grade); the cast reuses Version's SEVEN for card art.
    - Cost if wrong: one data change when Kuro reveals her.
47. **checkGuide now flags a link in a guide's sub** (GuidePage prints the sub as plain text; Leaks had one).
    - Cost if wrong: none; a RichText sub is a later option.
48. **`.gd-sec h2` became `.gd-sec > h2`.** The rule styled the title of a Sheet opened inside a section.
    - Cost if wrong: none.

### Banners, retired routes and the sweep (Tasks 14 to 16)

49. **The `#bn-panel` scroll margin applies at every width.** On phones a `#phase-N` landing hid the panel title under the bar.
    - Cost if wrong: none.
50. **"What to farm" is its own link under each 5-star row** (a link can't nest in the row's link). The browser check ran on Dec 3, with Phase 2 already live.
    - Cost if wrong: a re-check of the soon-tab case when 4.0's phases land.
51. **Search drops the Phase 2 and Save for 4.0 entries** instead of repointing them. The Phase 2 entry named this phase's cast and would go stale on Dec 21.
    - Cost if wrong: a search miss for "phase 2".
52. **Doc mentions of the retired routes were left for Task 16's sweep.**
    - Cost if wrong: none, Task 16 landed.
53. **`tests/redirects.test.ts` was extended, not created** (a count of 8 and a lands-check per destination); `resolves()` moved to `tests/resolves.ts`, shared with search. A mutation (`/banners#nope`) proved the guard fails.
    - Cost if wrong: none.
54. **The sweep's 20 em dashes came from Muse's data** (teams 11, version notes 3, events 3, launch 1, outfits 1, Lily 1), fixed in one data commit and listed in the Muse briefing. `lib/archive.ts` still holds one for an older version that no swept page shows.
    - Cost if wrong: one dash if the archive renders it.
55. **ARCHITECTURE.md got a route row and lost the retired routes;** its older stale lines (pull planner recipe, Am* home sections) are round 2's.
    - Cost if wrong: a stale paragraph until then.

### Images (Tom's follow-up)

56. **`components/MaterialTable.tsx` deleted now,** though the spec lists it for round 2. Its material map moved to `lib/game-icons.ts`, and two copies would drift.
    - Cost if wrong: none, nothing imported it.
57. **17 framed item icons and Lullaby were cleaned in place** (crop, then clear the backdrop by an edge flood fill) instead of new files, since no new downloads are allowed.
    - Cost if wrong: a faint grid residue on a few dark items, seen only on light backgrounds.
58. **`items/bloom-of-hearkening.png` deleted; Hsin's tile shows "BH".** The file held Bloodleaf Viburnum's art (checked against a third-party copy of the real icon).
    - Cost if wrong: initials until the right icon is added.
59. **Tier chips ("LF ×4") replace "4 / 12 / 12 / 4" in Resonator farming.** The new icon column squeezed tiered names at 375px; chips pair each amount with its tier.
    - Cost if wrong: revert the farm row markup and `.rp-tiers`.

## The final review

### Fixed (each with a test that failed first; suite 713/713, build 89 pages)

1. **A nextVersion block left at the live version gave /version two "4-0" tabs** on launch day. The page now reads the next version only through `upcoming()` (`lib/version-page.ts`), which drops a block equal to the live version, and `check-data` flags the leftover block so it gets deleted. Tests: "after the move to 4.0, a nextVersion block left at 4.0 adds no second 4.0 tab", "reads the next version only through upcoming(), so a block left at the live version is ignored", "flags a nextVersion block left at the live version".

Then `origin/main` (Muse's Suisui pull guide, `06d6bce`) was merged into the branch (`9cb2f06`, clean): 713/713, 89 pages.

## Deferred minors

1. A phase span with no phases renders NaN.
2. The "What to farm" link shows for a Resonator with no materials.
3. The bike shelf preview of 12 is six rows on phones.
4. Teams smooth scroll ignores reduced motion (older than this plan).
5. Stale docs: UPDATE_PLAYBOOK.md:77, data/SOURCES.md:1167, ARCHITECTURE.md:135; LaunchCountdown.tsx is unused.
6. Test gaps: VERSION_ANCHORS is a fixed list, `resolves()` has no /teams branch, and checkGuide checks link paths, not anchors.
7. A Version section hash with no rendered section has no fallback.
8. Dropped anchors: graphics-settings `#sources`, Teams `#tw-<id>`.
9. The Calamity Effigy search hint in `lib/site-pages.ts` has an em dash.
10. Echo set and echo slugs could clash, and the " or " split could cut a real name.
11. A faint light fringe on the cleaned item icons.
12. Suisui's farming layout.

## Deferred minors fixed (Dec 3, after round 1 went live)

Tom said "Fix the minors". Each fix had a test that failed first. Suite 728/728, build 89 pages. Commits `882a720..ff644b7`.

1. **NaN phase span:** with no phases, the live tab reads "Dates not in yet" (`versionTabs`).
2. **"What to farm" with no materials:** `farmHrefs` skips a character with no materials, so the link doesn't show.
3. **Bike shelf:** the preview is 4 (two rows of two). Echo skins keep 12 (three rows of four).
4. **Teams reduced motion:** both smooth scrolls go through `glide()`, which is instant under reduced motion.
5. **Stale docs:** fixed UPDATE_PLAYBOOK (launch-day Version tabs), SOURCES.md (calculator now on /banners#afford) and ARCHITECTURE.md (`data/pull-plans.json`). `LaunchCountdown.tsx` is deleted.
6. **Test gaps:**
   - The Version page's data moved to `app/version/live-data.ts`, so `resolves()` reads the sections the page actually draws.
   - `resolves()` learned `/teams` and every guide page's anchors.
   - `checkGuide` takes a `lands` check, which the guide tests pass (a mutation to `/teams#wastez` failed it).
7. **Version hash with no section:** lands at the top (`landingScroll`).
8. **Dropped anchors:**
   - Every guide footer is `#sources` unless a section owns it (Leaks does).
   - Old `#tw-<id>` links land on `#tower-<id>`.
   - Found while fixing: `#tower-<id>`, `#keep-out`, `#buffs` and `#half-N` hadn't switched Teams to their mode. Now they do.
9. **Search hint em dash:** "Tactical Hologram: Sparring. Unlock, rewards, teams". A test now checks every guide page's search copy.
10. **Set icons:** only names in `SONATA_SETS` take an icon, so a set can't pick up an echo's art. `setNames()` keeps a set called "X or Y" whole.
11. **Icon fringe:**
    - The 18 cleaned icons lost the specks of the frame's dot texture (tested) and the light tint on their outline.
    - 14 also lost the frame's grey lower band.
    - Ruling: Howler Core, Forged Empyrean's Sigh, Rimewisp and Reverie Lily keep that band, because the grey fill ate their own dark art. Cost if wrong: a faint band under those four, visible only on light backgrounds.
12. **Suisui farming:** Ruling: no change. Her rows are built exactly like Hiyuki's (checked in the browser). Flowborne Dream's location line is 147 characters of real farming spots, so it wraps to two lines. Cost if wrong: one taller row until Muse shortens the line.
