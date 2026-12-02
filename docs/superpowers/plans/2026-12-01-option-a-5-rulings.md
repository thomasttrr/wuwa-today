# Option A plan 5 (guide template): rulings and deferred minors

Plan: `2026-12-01-option-a-5-guides.md`. Built Native on `feat/option-a`, commits `e29259d..9f3f775`. Then one whole-branch review on Opus, and one fix pass (`7ab4953`). This file keeps the calls made on Tom's behalf, because the run's ledger is deleted at the end.

## Rulings made while building

### The guide model

1. **Face names come from the character record.** `faceFor("yangyang-xuanling")` reads "Yangyang Xuanling", not the plan's "Yangyang: Xuanling", and Luuk Herssen is Spectro, not Havoc. The face reads the record, as the character page does.
   - Cost if wrong: the name reads without the colon that `banners.json` uses.
2. **A link that starts with `//` stays plain text.** A protocol-relative link would leave the site while styled as a site link.
   - Cost if wrong: none.

### The layout, with the Endstate Matrix on it

3. **The Mimic's tag reads "Resists none",** not the plan's "No resistances", to keep the "Resists X" pattern of the other four tags.
   - Cost if wrong: a copy tweak.
4. **The sub says what the mode is:** "The boss-rush endgame. Adversity Vanguard, Phase IV: the last phase of the cycle." The plan's line didn't tell someone new what the mode is.
   - Cost if wrong: copy.
5. **The old "Current phase" block went into the Phases row, the facts and the rewards note.** The final review showed two dates did get dropped (see ruling 22).
   - Cost if wrong: a reader looking for a "Current phase" heading finds the Phases row instead.
6. **Matrix team rows have no names, and a "why" only where Game8 gives one.** Game8 lists them by circuit, not by name.
   - Cost if wrong: the rows look plainer than named teams.
7. **The tick reads "Done this phase" (Matrix) or "Done" (events),** with the label "<title>, done this phase", to match the quest log's checkbox naming.
   - Cost if wrong: copy.
8. **The header tick gets a black focus ring** (`.gd-focus-k`), because the site's ring vanishes on the character's colour.
   - Cost if wrong: none.
9. **Face tiles don't prefetch.** Up to 75 tiles on a page would prefetch 75 character pages.
   - Cost if wrong: a character page opens a beat slower.
10. **A chip tap replaces the address's hash instead of adding a history step.** Back leaves the guide instead of stepping back through chips.
    - Cost if wrong: Back doesn't return to the previous chip.
11. **The spy runs straight on scroll and resize, with no animation-frame wrapper.** It's a few position reads, and frame callbacks stall in background tabs.
    - Cost if wrong: none seen.
12. **The test's list of known routes adds `/characters/<slug>`.** Face tiles link to pages generated from data, which have no folder of their own.
    - Cost if wrong: none.
13. **`useScrollSpy` returns `{ at, go, barRef, rowRef }`,** not the plan's `{ at, go, rowRef, headRef(id) }`. Headings already carry ids for deep links, so they're found by id. The bar's ref gives the spy line. The lint rule for refs needs them destructured under `…Ref` names.
    - Cost if wrong: none outside GuidePage.
14. **A chip tap scrolls by the heading's own scroll margin,** not a computed offset. The computed offset read the chips' position before they stick, so from the top of the page, Teams landed 565px low. One rule now serves taps and deep links.
    - Cost if wrong: if the chip bar's height changes, the 71px in `app/guide-select.css` must change with it.

### The four guides

15. **Calamity Effigy loses the boss's icon picture.** The template has no image slot. The icon's one fact (it's a first-clear reward, the same mask as the boss) moved into the Stages note.
    - Cost if wrong: the guide shows no picture of the boss.
16. **"The fight is days old" is gone** from Who to bring. It was true on Nov 13, not now.
    - Cost if wrong: none.
17. **Whimpering Wastes turns the farm's em dashes into colons.** The guide checker rejects em dashes, and `data/teams.json` also feeds /teams, so the change happens on the guide only.
    - Cost if wrong: an awkward colon in a farmed sentence until the next farm rewrites it.
18. **The Wastes cycle intro opens with "This cycle began <date>."** The farm's reset line never says when the cycle began.
    - Cost if wrong: one extra clause if the farm ever adds its own start date.
19. **The Wastes teams intro states the slot order** (main damage dealer, sub-DPS, support), because the guide's face tiles drop /teams' role and element line.
    - Cost if wrong: a farmed team out of that order would read mislabeled.
20. **The Wastes sources line drops "server time (UTC+8)".** It contradicted the reset line, which cites the America server's ET.
    - Cost if wrong: readers on other servers convert the reset time themselves, as before.
21. **Wastes reward rows use the stage range as the number and the area as the label** (7–11 Chasm stages, 12 Infinite Torrents, 1–6 Forbidden Waters).
    - Cost if wrong: none beyond the look.

### Notes

- The old Lahai-Roi and Unwritten Dreams pages lost their event art and "short version" boxes (plan call 6). Every fact from the boxes lives in the facts, the notes or the tick row's end time.
- Lint warnings went from 5 to 0: each old guide page had a plain `<img>`.

### After the final review

22. **Ruling 5 was wrong about "nothing dropped".** While Phase IV is live, the Matrix no longer says it opened Nov 19 or that 3.8 launched Nov 12. Lahai-Roi lost its official name, "Turnabout". All three are deferred minor 1.
    - Cost if wrong: a reader looking for those dates or the in-game name doesn't find them on the page.
23. **The Matrix copy stays in the present tense after Dec 22.** The header then says "This phase has ended", and the page is rewritten when the next phase is farmed.
    - Cost if wrong: after Dec 22 a reader sees last phase's advice under an "ended" header.
24. **Scrolling doesn't update the address's hash.** The plan and the prototype set it on a tap only.
    - Cost if wrong: a copied link can carry a stale `#section`.
25. **Near the very bottom, a tap on the second-to-last chip can light the last one.** That's the spy's bottom rule, which gives a short last section its turn.
    - Cost if wrong: one chip lit off by one at the very bottom.
26. **Ctrl- or Cmd-click on a chip scrolls in place.** Chips are links within the page.
    - Cost if wrong: none.
27. **Outside links open a new tab with no screen-reader cue.** That's a site-wide decision, not this plan's.
    - Cost if wrong: screen-reader users aren't told a new tab opened.
28. **Metadata titles keep their em dashes.** Titles aren't guide copy, and changing them moves search results.
    - Cost if wrong: none.
29. **The Matrix shows every Game8 team (25 rows by circuit), not the spec's five.** The plan chose that on purpose.
    - Cost if wrong: a longer page.
30. **Ticks are keyed on the version.** If a new version launches before Dec 22, the Matrix tick resets. That's the tick store's behaviour from plan 3.
    - Cost if wrong: one tick lost at a version change.

### Not checked

- The fixes were checked in the browser at 1280 and 390 wide. Faces were measured on Whimpering Wastes; every guide uses the same tile.

## Fixed after the final review

1. **The chip row keeps the lit chip in view on wide windows.** It scrolled by the chip's `offsetLeft`, which on a wide window includes the centred row's own offset. So on Unwritten Dreams at 1280, the lit chip sat 115px out of view, and the hidden scrollbar left no way back.
   - It now measures from window positions (`chipScrollLeft` in `lib/guide.ts`). Tests: `tests/guide.test.ts`, "chipScrollLeft". Checked in the browser at 1280 and 390.
2. **Faces are square.** The tiles were squares with the 5px stripe inside, so the art was measured against a box 5px shorter and drawn about 4% flat (190×181.7). The review graded it Minor; it was fixed because every team face is affected and main goes live today.
   - The square is now the picture, and the stripe sits below it. Measured in the browser: 190×190.

## Deferred minors

All five were fixed on Dec 1, when Tom asked; see "Minors fixed" below.


1. Facts dropped from the old pages: the Matrix's Phase IV open date (Nov 19) and 3.8 launch date (Nov 12), and Lahai-Roi's official name, "Turnabout".
2. Old links from outside the site lose their section and land at the page top: `#board` (now `#bosses`), `#great-rover` (now `#rover`), and the removed `#phase`, Lahai-Roi's `#new` and Effigy's `#unknowns`. Nothing inside the site links to them.
3. A malformed link in guide copy (`[x](http://…)`, `[x](teams)`, `mailto:`) shows as plain text with no test failure.
4. The Matrix face name says "Yangyang Xuanling", while the note, /teams and Banners say "Yangyang: Xuanling".
5. Whimpering Wastes' meta description hard-codes "(Nov 23 – Dec 21, 2026)", so search snippets go stale after the next reset.

## Minors fixed

1. **Facts back:** the Matrix's Phases row says "Phase IV opened Nov 19, 7 days after 3.8 launched Nov 12" (both from the data), and Lahai-Roi's sub names "Lahai-Roi Blocks: Turnabout" from the event's own name.
2. **Old links land:** a section can carry `aliases`, its old ids, drawn as empty anchors with the heading's scroll margin. `#board` and `#phase` land on the Matrix's Bosses and How it works, `#great-rover` on Great Rover, Lahai-Roi's `#new` on How a stage plays (the rotation rule lives there), and Effigy's `#unknowns` on Stages V and VI (the first of the three settled gaps). Checked in the browser: each lands 14px under the chips.
3. **Broken links fail the tests:** `checkGuide` reads every `[label](href)` in the copy and names any href that isn't a site path or `https://`.
4. **One name on the Matrix:** its note says "Yangyang Xuanling", the character record's name, as the face tile and the character page do. /teams and Banners keep the colon form from their own data.
   - Cost if wrong: the site still spells her two ways across pages.
5. **The Wastes description dates itself:** `description` in `app/whimpering-wastes/guide.ts` builds "(Nov 23 – Dec 21, 2026)" from the farmed cycle.

Tests: `tests/guide.test.ts` (old ids, broken links) and `tests/guides.test.ts` ("links shared before the new layout", "facts kept from the old pages"), all seen failing first; suite 439/439.

Plan 3's four and plan 4's eight deferred minors are still open: see `2026-12-01-option-a-3-rulings.md` and `2026-12-01-option-a-4-rulings.md`.
