# Option A plan 5: the guide template

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One guide layout (title on the colour header, the quest tick and countdown, four key facts, sticky section chips with a scroll spy, team rows with face tiles), and the five event and endgame guides moved onto it.

**Architecture:** Pure logic in `lib/guide.ts` (types, header timing, scroll spy, reward totals, link parsing, a guide checker) and `lib/faces.ts` (slug to face), with unit tests. Each guide's content is typed data in `app/<guide>/guide.ts`, checked by `checkGuide` in the tests. The server page builds plain props (`lib/guide-props.ts`); one client component (`components/guide/GuidePage.tsx`) draws every guide.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-30-new-direction-design.md`, "Round 3, part 7: guide pages". Markup and logic reference: `docs/superpowers/prototype/phone.dc.html` lines 408–553 (markup), 1336–1414 (the Matrix data, chip taps, spy, chip row scroll), 1996–2014 and 2101–2112 (rows, header states).

## Global Constraints

- The guides in this plan: `/endstate-matrix`, `/lahai-roi-blocks`, `/solaris-endings`, `/calamity-effigy`, `/whimpering-wastes`. Every other page waits for plan 7.
- Every fact on an old page survives: numbers, names, dates, caveats, sources and links. The sentences are rewritten in the prototype's voice: short, plain, sentence case. No em dashes, no middle dots, no "→", no caps eyebrows. `checkGuide` rejects "—", "·" and "→" in any string.
- The old pages' content is the source, not the prototype's: the Matrix was re-checked against the live Phase IV on Nov 29, after the board was drawn.
- Server time (UTC+8) for every date and time.
- The header is the Home character's colour (`var(--el)`) with black text. Below it the page is ink with paper text.
- The tick is the quest store (`useQuestTicks(version)`), so a tick on a guide shows on Home and Events, and theirs show here.
- Faces are `public/images/chars/<slug>.webp`, cropped by CSS to the square from 36,52 to 336,352 of the 500px icon. No new image files, no downloads.
- Chips are anchor links (`#rewards`). Headings carry `scroll-margin-top` for the bar plus the chips, so a reader without JavaScript still lands under them.
- Reduced motion turns off the chip colour transition, the tick animation and smooth scrolling.
- Desktop: one centred column (608px) under the desktop bar. The split layout is plan 7.
- Never stage `.superpowers/`. Commits use the remote's noreply identity (copy it from `git log -1 origin/feat/option-a`) and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No PR, no push to main.

## Review Focus

1. **The spy at the page's ends.** At the top the first chip is lit. When the last section is shorter than the screen, reaching the bottom lights the last chip, and a tap on it holds while the page scrolls. Test `spyIndex` at the top, mid-page and the bottom.
2. **The header's time edges.** One millisecond before opening, at opening, one millisecond before the end, and at the end: the row reads "Not open yet", then the tick, then "This phase has ended". No "0m left". Test `guideTiming` at all four.
3. **Links in the copy.** `[label](/path)` becomes a site link, `[label](https://…)` opens in a new tab, and a `javascript:` link, a missing bracket or a stray `[x]` stays plain text. Internal links point at routes that exist. Test `splitLinks` and `checkGuide`.
4. **Faces drifting from the data.** A team slug with no character record fails the tests instead of drawing a broken image. Names with a colon or two words (Yangyang: Xuanling, Luuk Herssen) resolve. Test `faceFor` and `checkGuide`.
5. **Copy and ids.** Two sections with one id, a chip too long for the row, a fact count other than 4, an em dash or middle dot left in, or a tick on an event that isn't a quest event: each is a test failure, not a quiet bug. Test `checkGuide` for each.

---

### Task 1: The guide model and its logic

**Files:**
- Create: `lib/guide.ts`, `lib/faces.ts`
- Test: `tests/guide.test.ts`

**Interfaces:**
- Produces, in `lib/guide.ts`:
  - `GuideFact { value: string; text: string }`
  - `GuideRow { lead: string; text: string; tag?: string; element?: string }`: `tag` draws a pill, filled in the element's colour when `element` is set, outlined otherwise.
  - `RewardRow { value: string; unit: string; astrite: number; rest: string }` and `RewardGroup { head: string; sub?: string; rows: RewardRow[] }`
  - `TeamRow { name?: string; tag?: string; why?: string; faces: string[] }` (three slugs) and `TeamGroup { head?: string; rows: TeamRow[] }`
  - `GuideSection`: `{ id; chip; title; intro?; note? }` plus one of `{ kind: "rows"; rows: GuideRow[] }`, `{ kind: "list"; rows: GuideRow[] }` (numbered), `{ kind: "rewards"; groups: RewardGroup[] }`, `{ kind: "teams"; groups: TeamGroup[] }`. `intro`, `note`, `text`, `why` and `rest` may hold `[label](href)` links.
  - `Guide { title: string; sub: string; quest?: { id: string; period: "phase" | "event" }; facts: GuideFact[]; sections: GuideSection[]; sources: string }`
  - `guideTiming(startsAt: string, endsAt: string, now: number): { state: "soon" | "live" | "ended"; when: string; left: string }`
  - `spyIndex(p: { tops: readonly number[]; line: number; scrollY: number; viewH: number; docH: number }): number`
  - `groupAstrite(g: RewardGroup): number` and `groupSub(g: RewardGroup): string`
  - `splitLinks(text: string): ({ text: string } | { text: string; href: string; external: boolean })[]`
  - `guideFaceSlugs(g: Guide): string[]`
  - `checkGuide(g: Guide, known: { faces: ReadonlySet<string>; quests: ReadonlySet<string>; routes: ReadonlySet<string> }): string[]`
- Produces, in `lib/faces.ts`: `Face { slug; name; element; color; src; href }`, `faceFor(slug: string): Face | null`, `facesFor(slugs: readonly string[]): Record<string, Face>`.

- [ ] **Step 1: Failing tests** in `tests/guide.test.ts`:
  - `guideTiming` with the Matrix's `2026-11-19T04:00:00+08:00` to `2026-12-22T03:59:00+08:00`:
    - at `2026-11-30T21:00:00+08:00`: `{ state: "live", when: "Ends Tue Dec 22, 03:59", left: "21d 6h left" }`
    - at `2026-11-18T04:00:00+08:00`: `{ state: "soon", when: "Opens Thu Nov 19, 04:00", left: "in 1d" }`
    - at the start exactly: `live`. One millisecond before the end: `live` with `left: "1m left"`. At the end exactly: `{ state: "ended", when: "Ended Tue Dec 22", left: "Closed" }`.
  - `spyIndex` with `line: 160, viewH: 800, docH: 4000`:
    - `tops: [500, 1500, 2500], scrollY: 0` gives 0
    - `tops: [-800, 120, 2000], scrollY: 1200` gives 1
    - `tops: [-2000, -900, 400], scrollY: 3200` (at the bottom) gives 2
    - `tops: [100, 400, 600], scrollY: 0, docH: 700` (a short page at its top) gives 0
    - `tops: []` gives 0
  - `groupAstrite` of rows paying 50, 50 and 50 is 150, and `groupSub` reads "150 Astrite". A group with `sub: "Wiped Dec 22"` keeps it. A group with no Astrite and no `sub` reads "".
  - `splitLinks("See [Teams](/teams) and [the clear](https://www.youtube.com/watch?v=RIq__HS370k).")` gives five parts: text, `{ text: "Teams", href: "/teams", external: false }`, text, `{ …, external: true }`, ".". `[bad](javascript:alert(1))` gives the plain text "bad". `a [b] c` and `[open(` stay one plain part.
  - `faceFor("luuk-herssen")` is `{ slug: "luuk-herssen", name: "Luuk Herssen", element: "Havoc"… , src: "/images/chars/luuk-herssen.webp", href: "/characters/luuk-herssen" }` (element and colour as `lib/characters.ts` and `lib/elements.ts` give them). `faceFor("yangyang-xuanling")?.name` is "Yangyang: Xuanling". `faceFor("nobody")` is null.
  - `checkGuide` on a small valid fixture gives `[]`. Each of these gives one error naming the problem: two sections with id `how`; an id with a capital or space; a chip over 14 characters; 3 facts; a face slug `nobody`; a team row with 2 faces; "—", "·" or "→" anywhere in the guide; a quest id that isn't a quest event; an internal link to a route that doesn't exist.
- [ ] **Step 2:** Run `npx vitest run tests/guide.test.ts`. Expected: FAIL, the modules don't exist.
- [ ] **Step 3: Implement.** `guideTiming` builds on `formatServerWeekday`, `formatServerClock` and `formatSpan` from `lib/dates.ts` (`formatSpan` floors to 1m, so no "0m left"). `spyIndex` returns the last index whose top is at or above `line`, or the last index when `scrollY > 0 && scrollY + viewH >= docH - 4`, else 0. `splitLinks` accepts only hrefs starting with `/` or `https://`. `checkGuide` walks every string in the guide for the banned characters, takes the path before `#` for routes, and requires exactly 4 facts. `faceFor` reads `getCharacter` and `elementColor`.
- [ ] **Step 4:** Run `npx vitest run tests/guide.test.ts`. Expected: PASS.
- [ ] **Step 5:** `npm run verify`. Expected: PASS. Commit `feat(guides): guide model, timing, spy and faces`.

### Task 2: The guide layout, with the Endstate Matrix on it

**Files:**
- Create: `components/guide/GuidePage.tsx` (client), `components/guide/GuideSections.tsx`, `components/guide/FaceTile.tsx`, `components/guide/RichText.tsx`, `components/guide/useScrollSpy.ts`, `lib/guide-props.ts`, `app/guide-select.css`, `app/endstate-matrix/guide.ts`
- Modify: `app/endstate-matrix/page.tsx` (keeps its `metadata`), `lib/nav.ts` (`BAND_PAGES` gains the five guides), `app/select.css` (main's top padding skips `.gd`, as for `.ev`)
- Delete: `app/endstate-matrix/matrix.css`, once nothing imports it
- Test: `tests/guides.test.ts` (new), `tests/nav.test.ts`

**Interfaces:**
- Consumes: Task 1's types and functions; `useQuestTicks(version)`, `useNow`.
- Produces:
  - `guideProps(guide: Guide): { guide: Guide; quest: { id: string; period: "phase" | "event"; startsAt: string; endsAt: string } | null; faces: Record<string, Face>; version: string; buildNow: number }`
  - `<GuidePage {...guideProps(guide)} />`, what every guide page renders
  - `<FaceTile face={Face} />`, a link to the character's page (plan 6 reuses it)
  - `useScrollSpy(ids: string[]): { at: string; go(id: string, e?: { preventDefault(): void }): void; rowRef; headRef(id) }`

- [ ] **Step 1: Failing tests.**
  - `tests/guides.test.ts`, Matrix block: `checkGuide(matrix, known)` is `[]`, with `known` built from `characterSlugs()`, `questEvents()` ids and the app's routes. Chips are How it works, Rewards, Circuits, Bosses, Teams, Bonuses. The reward groups total 150, 250 and 0, and 150 + 250 equals the first fact's value (400). The bosses are Feilian Beringal, Denia, Crownless, Sigillum and Matrix Mimic, in order. The teams have 4 groups and 25 rows. The quest is `endstate-matrix-adversity-vanguard` with period `phase`. The second fact's value is `formatServerDay` of the event's end ("Dec 22").
  - `tests/nav.test.ts`: `hasBand` is true for the five guides.
- [ ] **Step 2:** Run `npx vitest run tests/guides.test.ts tests/nav.test.ts`. Expected: FAIL.
- [ ] **Step 3: The Matrix's content**, in `app/endstate-matrix/guide.ts`, from the current page:
  - Title "Endstate Matrix". Sub "Adversity Vanguard, Phase IV. The last phase of the cycle."
  - Facts:
    - 400: Astrite for clearing the phase. Rewards reset each phase, not each week.
    - Dec 22 (from the event's end): Encrypted Data is wiped when the cycle ends. Spend it first.
    - 24: Tower of Adversity Crests to unlock, plus 3,500 points in Whimpering Wastes.
    - 5,000: points a team is the pace to aim for. Boss health carries over.

  | id | chip | heading | kind | from the old page |
  |---|---|---|---|---|
  | how | How it works | How it works | rows: the unlock, two zones, health carries over, Vigor, phases; note: the 3.8 swap change | "How it works" and "The current phase" |
  | rewards | Rewards | Rewards | rewards: Stability Accords, Singularity Expansion, Encrypted Data shop (sub "Wiped" plus the end day); intro: the 2,000 endgame total; note: medals | "Rewards" |
  | circuits | Circuits | Power Circuits | rows: the four circuits; intro: checked Nov 29, effects changed from last phase | "Power Circuits" |
  | bosses | Bosses | Bosses | list: the five, tagged "Resists Aero" and so on in the element's colour, the Mimic "No resistances"; intro: both zones, this order; note: matches the October leaks, confirmed live | "The board" |
  | teams | Teams | Teams for Phase IV | teams: one group per circuit, every Game8 team, `why` where Game8 notes one; intro: Game8's picks, each Resonator fights once and healers twice, so swap repeats; note: the 9-team Phase III clear with its video link | "Teams" |
  | bonuses | Bonuses | Cycle bonuses | rows: the 12 enhanced Resonators, the Emergency Resonator | "Cycle bonuses" |

  Sources: Game8's Matrix guides, SenseOS's cycle guide and Kuro's 3.8 patch notes, Phase IV re-checked Nov 29, 2026; times are server time (UTC+8).
- [ ] **Step 4: Props and page.** `guideProps` reads the quest's dates with `eventById`, the faces with `facesFor(guideFaceSlugs(guide))`, the version as `EventsPage` gets it, and `BUILD_NOW`. `app/endstate-matrix/page.tsx` imports `../guide-select.css` and renders `<GuidePage {...guideProps(guide)} />`; the old back link, hero, toolbar, art and reveals go. `BAND_PAGES` and `app/select.css` take the guides. Run the Step 2 tests. Expected: PASS.
- [ ] **Step 5: The layout,** to the prototype's markup and values (lines 408–553), in `.gd` classes:
  - Header: `h1` (`tabIndex={-1}`), sub, the ruled row, the facts `dl`. Live: a `role="checkbox"` button with the box and "Done this phase" (period `phase`) or "Done" (period `event`), aria-label naming the guide. Soon: "Not open yet". Ended: "This phase has ended" or "This event has ended". The right side shows `when` and `left`. A guide with no quest has no ruled row.
  - Chips: a sticky `nav aria-label="On this page"` at `top: var(--bar-h)`; each chip is `<a href="#id" data-no-wipe>` with `aria-current="location"` when lit. A tap scrolls the heading to 14px under the chips, focuses it, sets the hash with `history.replaceState`, and holds the lit chip for 700ms (80ms with reduced motion). The row scrolls sideways to keep the lit chip in view.
  - Sections in order: `h2` with `tabIndex={-1}` and `scroll-margin-top: calc(var(--bar-h) + 68px)`, the intro, the rows by kind, the note. Rewards rows put Astrite first in `var(--el)`.
  - Face tiles: `<a href="/characters/<slug>">` with an `aria-label` of the name, the cropped face, the name on a black pill and a 5px element stripe. On desktop tiles stop at 132px.
  - Sources last. `RichText` draws links: site links with `next/link`, others with `target="_blank" rel="noreferrer"`.
- [ ] **Step 6: Check in the browser** (dev server, 390 wide, then 1280):
  - /endstate-matrix shows the header in the character's colour with the tick row and four facts.
  - Tapping Teams lands its heading under the chips and lights Teams. Scrolling lights each chip in turn, and the bottom lights Bonuses.
  - Ticking here shows ticked on Home's quest log and on /events, and unticking there shows here after coming back.
  - A face opens its character page, and the back pill returns to the same scroll with the same chip lit.
  - No console errors.
- [ ] **Step 7:** `npm run verify` and `npm run build`. Expected: both pass. Commit `feat(guides): the guide layout, with the Endstate Matrix on it`.

### Task 3: Lahai-Roi Blocks

**Files:** Create `app/lahai-roi-blocks/guide.ts`. Modify `app/lahai-roi-blocks/page.tsx`. Delete `app/lahai-roi-blocks/blocks.css`. Test `tests/guides.test.ts`.

**Interfaces:** Consumes Task 2's `guideProps` and `GuidePage`.

- [ ] **Step 1: Failing test** in `tests/guides.test.ts`: `checkGuide` is `[]`. Chips are How it plays, Tips, Rewards, To confirm. The steps are 4 in order. The quest is `lahai-roi-blocks-turnabout` with period `event`. The first fact's value is "400".
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Content.**
  - Title "Lahai-Roi Blocks". Sub "Startorch Academy's block puzzle is back, and this time the pieces rotate."
  - Facts:
    - 400: Astrite, the headline reward. Clear Hard on every stage.
    - 4,000: points clears Hard. 3,000 clears Easy.
    - 14: Union Level unlocks it.
    - 0: attempt limits or star ratings. If the board jams, go again.

  | id | chip | heading | kind |
  |---|---|---|---|
  | how | How it plays | How a stage plays | list: the 4 steps; note: rotation is new this run, and Kuro teases more |
  | tips | Tips | Tips for Hard | rows: the 4 tips, tagged Scoring or Board care |
  | rewards | Rewards | Rewards | rows: Astrite and the 4 materials, each with its use; note: counts aren't published |
  | unknowns | To confirm | Still to confirm | rows: the one-time reset, the rotation in Game8's guide |

  Sources: Game8's guide and Kuro's 3.8 notice, checked Nov 13, 2026, with a link to the event's row, `/events#lahai-roi-blocks-turnabout`.
- [ ] **Step 4:** Page renders `GuidePage`. Run the test. Expected: PASS.
- [ ] **Step 5:** Browser: the page renders with the tick row and no console errors. `npm run verify`. Expected: PASS. Commit `feat(guides): Lahai-Roi Blocks on the guide layout`.

### Task 4: Unwritten Dreams (Solaris endings)

**Files:** Create `app/solaris-endings/guide.ts`. Modify `app/solaris-endings/page.tsx`. Delete `app/solaris-endings/solaris.css`. Test `tests/guides.test.ts`.

- [ ] **Step 1: Failing test:** `checkGuide` is `[]`. Chips are How it works, Endings, Run 1, Run 2, Great Rover, Rewards, Mistakes, To confirm. Endings has 12 rows. Run 2's tags are Mar 16, Mar 18, May 23, Jul 6, Dec 1, Dec 2 in that order. The quest is `second-coming-solaris-unwritten-dreams` with period `event`. The first fact's value is "1,200".
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Content.**
  - Title "Unwritten Dreams". Sub "Second Coming of Solaris: what each ending needs, and the two runs that collect them all. No story spoilers."
  - Facts:
    - 1,200: Astrite from the event in total.
    - 12: endings. One run can't reach them all, so plan on two.
    - Dec 2: is the school year's last day. Save there, then view an ending, reload and view the next.
    - 14: Union Level, plus the event quest, unlocks it.

  | id | chip | heading | kind |
  |---|---|---|---|
  | how | How it works | How a run works | rows: stats and people, the lock point |
  | endings | Endings | The 12 endings | rows: 12, tagged Stat, Default, Companion, Special, 2nd run or Hidden |
  | run1 | Run 1 | Run 1: one companion | list: 4 |
  | run2 | Run 2 | Run 2: the Joint Route | list: 6, tagged with the school-calendar date |
  | rover | Great Rover | The Great Rover plan | rows: Cashier Duty, holding 2,000,000 |
  | rewards | Rewards | Rewards | rows: what each headline item takes; note: the mode stays, the rewards end with the event |
  | mistakes | Mistakes | Mistakes that lock endings | rows: 6 |
  | unknowns | To confirm | Still to confirm | rows: Toward Tomorrow's fine print, the reward splits and the "four Abby endings" rumour |

  Sources: Game8 and GameWith's ending guides, checked Nov 13, 2026 against Kuro's event preview, with a link to `/events#second-coming-solaris-unwritten-dreams`.
- [ ] **Step 4:** Page renders `GuidePage`. Run the test. Expected: PASS.
- [ ] **Step 5:** Browser check as in Task 3. `npm run verify`. Expected: PASS. Commit `feat(guides): Unwritten Dreams on the guide layout`.

### Task 5: Calamity Effigy

**Files:** Create `app/calamity-effigy/guide.ts`. Modify `app/calamity-effigy/page.tsx`. Delete `app/calamity-effigy/effigy.css`. Test `tests/guides.test.ts`.

- [ ] **Step 1: Failing test:** `checkGuide` is `[]`. Chips are Unlock, The boss, Mechanism, Stages, Who to bring, Tips. The stage group totals 120 and the trophy group 25. There is no quest.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Content.**
  - Title "Calamity Effigy". Sub "Tactical Hologram: Sparring's third boss, a rematch with Muyu's transformed form. It resists Aero and punishes slow fights."
  - Facts:
    - 120: Astrite for first clears, 20 a stage.
    - 27: Union Level unlocks it, after the Four Chime Shaftpost.
    - +100%: damage from Electro Flare, its biggest weakness.
    - 5 min: a try. At 4 minutes damage doubles both ways and healing stops.

  | id | chip | heading | kind |
  |---|---|---|---|
  | unlock | Unlock | How to unlock it | list: Union Level 27, the Four Chime Shaftpost |
  | boss | The boss | Know the boss | rows: Aero resistance, Electro Flare, any status; intro: not the Xuanfang Hold world boss; note: the 65% heal and Phase 2 |
  | mechanism | Mechanism | Stages V and VI | rows: Forged Might, Way of the Forged Empyrean; note: from the in-game text, confirmed by Game8 |
  | stages | Stages | Stages and rewards | rewards: "First clears", stages I to VI (level as the unit, coins, tuners and the Echo item in the rest, "The mechanism starts here" on V); "Trophies", Inhuman 5 and The Fall of the Immortal One 20; note: credits, the icon and the matching totals |
  | teams | Who to bring | Who to bring | rows: Electro Flare, any Negative Status, not an Aero carry; note: Stage VI clears so far |
  | tips | Tips | Tips | rows: 4 |

  Sources: Kuro's 3.8 posts (Nov 10, 2026), Game8 and the wiki, checked Nov 13, 2026, when the three launch gaps were settled; links to Version 3.8 and Teams.
- [ ] **Step 4:** Page renders `GuidePage`. Run the test. Expected: PASS.
- [ ] **Step 5:** Browser: no tick row, no console errors. `npm run verify`. Expected: PASS. Commit `feat(guides): Calamity Effigy on the guide layout`.

### Task 6: Whimpering Wastes

**Files:** Create `app/whimpering-wastes/guide.ts`. Modify `app/whimpering-wastes/page.tsx`. Delete `app/whimpering-wastes/whiwa.css`. Test `tests/guides.test.ts`.

**Interfaces:** Consumes `buildTeamsModel().wastes` (`lib/teams.ts`): `resetEnd`, `resetLine`, `teamsLine`, `tokens`, `stageEffect`, `harder`, `halves`.

- [ ] **Step 1: Failing test:** `checkGuide` is `[]`. Chips are This cycle, How it works, Rewards, Tokens, Teams. The reward groups total 800 and 800. The team groups follow `wastes.halves`, one row per team, faces from its members. The second fact's value is `formatServerDay` of `wastes.resetEnd`. There is no quest.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Content.**
  - Title "Whimpering Wastes". Sub "A score-attack endgame on the waters of Rinascita. The last six stages reset every 28 days with new Golden Tokens."
  - Facts:
    - 800: Astrite every 28-day cycle, plus 800 once from Forbidden Waters.
    - Dec 21 (from `resetEnd`): This cycle ends at 04:00 server time.
    - 30: Union Level unlocks it.
    - 12: stages. You clear the first 6 once; the last 6 reset every cycle.

  | id | chip | heading | kind |
  |---|---|---|---|
  | cycle | This cycle | This cycle | rows: the two halves, with their starting energy and enemies; intro: `resetLine` |
  | how | How it works | How it works | rows: the three areas, tagged One-time or Every 28 days; note: scoring on clear speed, and tokens |
  | rewards | Rewards | Rewards | rewards: "Every cycle" (Chasm 625, Torrents 175), "Once" (Forbidden Waters 800); note: milestones also pay materials |
  | tokens | Tokens | Golden Tokens | rows: each token, then the stage effect; note: `harder.text` |
  | teams | Teams | Best teams | teams: one group per half, each team's name, badge as the tag and `how` as `why`; intro: `teamsLine`; note: links to Teams and the Matrix guide |

  Sources: farmed and checked Nov 24, 2026, the morning after the reset; where guides disagree on a number, it's left out.
- [ ] **Step 4:** Page renders `GuidePage`. Run the test. Expected: PASS.
- [ ] **Step 5:** Browser: faces load for every team, no console errors. `npm run verify` and `npm run build`. Expected: both pass. Commit `feat(guides): Whimpering Wastes on the guide layout`.

---

## Calls made while writing this plan

1. **No leak-note section kind yet.** The Matrix's leak (the Phase IV board) was confirmed against the live phase on Nov 29, so no guide has a leak to show. The kind gets built with the first guide that needs one. Cost if wrong: about 30 lines later.
2. **Rules and plain rows are one kind (`rows`).** They differ only in where the note sits, and every section can have an intro and a note. Cost if wrong: none.
3. **The Matrix keeps a Bonuses section** the board lacked (the live page's cycle bonuses). Its "Current phase" section moves into the header row, the facts and a "Phases" row under How it works. Cost if wrong: one chip more than the board.
4. **Calamity Effigy and Whimpering Wastes have no tick row.** Neither is a quest-log event. Cost if wrong: none.
5. **The Effigy's empty "Still to confirm" goes.** Its sources line says the three gaps were settled. Cost if wrong: none.
6. **No event art and no "Updated" stamp on guides.** The approved header has neither, as on Events. Cost if wrong: the guides read plainer.
7. **Guide content lives next to its page** (`app/<guide>/guide.ts`), as typed data the tests check. Cost if wrong: none.
