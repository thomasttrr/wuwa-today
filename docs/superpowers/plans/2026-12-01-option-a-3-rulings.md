# Option A plan 3 (Banners page): rulings and deferred minors

Plan: `2026-12-01-option-a-3-banners.md`. Built Native on `feat/option-a`, commits `1f44ace..7ab9ef6`. Then one whole-branch review on Opus, and one fix pass (`c3f9a20`). This file keeps the calls made on Tom's behalf, because the run's ledger is deleted at the end.

## Rulings made while building

### Data and maths

1. **Rerun history stores each character's last run only.** `data/reruns.json` holds each character's last run before 3.8, not every lineup since 1.0. Both numbers the page shows need only the last run.
   - Cost if wrong: a later feature that needs every past lineup means widening the file.
2. **A run can carry an element and weapon.** This lets a first-time 5★ (Lily) get a waiting row once her phase ends.
   - Cost if wrong: none.
3. **The 4.0 lineup lives in its own file,** `lib/v4-banners.ts`. The tag scale moved to `lib/leak-tags.ts`, and the Leaks page keeps its prose.
   - Cost if wrong: the Leaks prose and the lineup file can drift apart on who is in which phase.
4. **One tag scale, checked by a test.** A test checks that News's tag bars match the shared tag strengths. News's code was not rewritten.
   - Cost if wrong: none.
5. **The calculator uses the worst-case pull maths directly.** The older helper counted spare Forging Tides as character pulls even with the weapon switched off.
   - Cost if wrong: none.
6. **"Add event Astrite" counts live events and events still to come**, as the prototype does.
   - Cost if wrong: the switch's number is higher than Home's "Still to claim" by the upcoming events.

### Header and phase panels

7. **The colour band under the phone bar takes the header's colour on Banners.** It is cleared when you leave the page.
   - Cost if wrong: none.
8. **Until you tap a tab, the page follows the opening rule live.** So the page moves to Phase 2 by itself when Phase 1 ends during a visit.
   - Cost if wrong: none.
9. **The pick-one box hides** on the 4.0 tab, on an ended phase, and once the pick-one banner ends.
   - Cost if wrong: none.
10. **Smaller tab text on very small phones.** Under 360px the tab name drops to 15px and the small lines to 11px. At 320px, "Phase 1" was overflowing its tab.
    - Cost if wrong: smaller text on the smallest phones.
11. **4.0 leak rows link to /leaks with a letter tile.** Their "Back after N phases" numbers are worked out from the rerun data.
    - Cost if wrong: none.

### Calculator, Who to pull and the rerun list

12. **Calculator changes always build on the latest saved numbers,** so two quick taps both count.
    - Cost if wrong: none.
13. **Number fields are text fields with a number keypad.** They accept digits only and are capped for each field.
    - Cost if wrong: no spinner buttons on desktop.
14. **Who to pull warns when its picks are out of date.** A note shows if the picks were written for an older version.
    - Cost if wrong: one extra sentence.
15. **The rerun list's leak chip uses the lineup file's tag.**
    - Cost if wrong: none.
16. **The rerun section hides when there is nothing to list.**
    - Cost if wrong: the section is missing until the data lands.

### Folding in the Pull planner

17. **Dead code removed.** `NextVersionNote` was deleted along with the old planner components.
    - Cost if wrong: none.
18. **Save for 4.0 is in the nav and in search.**
    - Cost if wrong: none.
19. **Links to `#who`, `#afford` and `#reruns` land again after load.** The jump repeats once the panel settles on the Home pick's phase, because that change moves the page by 26px. This stops at your first scroll, tap or key press, or after 1.5s.
    - Cost if wrong: a late pick change within the first 1.5s moves the page once.
20. **The Pull planner name is gone.** The Home tile is now "Pull calculator" and the version page links say "Who to pull".
    - Cost if wrong: copy only.

### Final review

21. **No separate "current phase number" function.** The waiting count uses the live phase, or in a gap the phase about to start, which matches the opening tab. The line that disagreed, "On a banner now", now uses the new running-phase check.
    - Cost if wrong: the waiting numbers are one phase early during the one-minute gap.

## Fixed after the final review

1. **"On a banner now" only shows a phase that is actually running.**
   - In the gap between phases and after the last one, it says what's next instead.
   - After 3.8 ends, the page opens on the 4.0 tab.
   - After launch day, that tab reads "Out now" instead of "in 0 days".
2. **The leak tab and chips show only while 4.0 is announced but has no banners in the data.**
   - Once 4.0's banners are entered, the rail shows both versions' phases.
   - The `nextVersion` note in `data/banners.json` now says to keep that block until `_meta.version` moves.

## Deferred minors

1. `AFFORD_KEY` duplicates `PULLS_KEY`, and `parsePulls`/`serializePulls` no longer have callers.
2. The version page's "Who to pull →" link still has an arrow in its text.
3. An empty phase list with no next version would crash the build.
4. There is no test that names weapon pity 40 alone or copies 7. The code path is covered.
