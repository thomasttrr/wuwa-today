# Option A plan 4: the Events page

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `/events` with the prototype's Events page: Home's quest log at full size, grouped by the day each event ends, under a six-week strip, with rows that open in place, whole-event ticks shared with Home, an ended fold, and the "no end date" and Banners notes.

**Architecture:** Pure logic in `lib/events-page.ts` (version window, strip, groups, countdowns, lines, link target) and `lib/quests.ts` (ticks), with unit tests. One tick store (`components/useQuestTicks.ts`) for Home's quest log, the Banners calculator and Events. The server page builds plain props from `data/`; the client tree lives in `components/events/`. CSS in a new `app/events/events-select.css`, styled like `app/news-select.css`, reusing the News row classes in `app/select.css`.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-30-new-direction-design.md`, "Round 3, part 6: events". Markup and logic reference: `docs/superpowers/prototype/phone.dc.html` lines 760–852 (markup), 1233–1260 (reward lines and notes), 1944–1990 (strip, groups, rows, claim note).

## Global Constraints

- The rows are the quest events from `data/events.json` through `questEvents()`: the same 10 as Home's quest log. Shop bundles, banners and permanent modes are not rows.
- Server time (UTC+8) for every date, time and grouping. A heading is the server day an event ends (or unlocks), for a reader in any time zone.
- Ticks live in `localStorage` under `questKey(version)` (`wuwa-today-quests-3.8`), one per event, shared by Home, Banners and Events. Any stored value reads safely. A tick on one page shows on the others without a reload.
- Every visit opens with all rows shut and the ended list folded. Only a `/events#<id>` link opens a row.
- The countdown pill turns white only for endings under three days. Unlocks stay grey.
- The header and the reward text use the Home character's colour (`var(--el)`).
- Copy: sentence case, no caps eyebrows, no "→" in link text, no middle-dot meta strings. Images only from `public/`; no downloads.
- Reduced motion turns off the row open animation and the strip's fill transition.
- Never stage `.superpowers/`. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No PR, no push to main.

## Review Focus

1. **Server-day edges.** Ends at 03:59 and 23:59 server time on Dec 3 share the "Ends Thu Dec 3" heading for a reader in any time zone; 00:00 on Dec 4 starts a new one. Test `eventGroups` at those three times.
2. **The version window's edges.** Before 3.8's first day, on its last day, after 4.0 launches, and with no `nextVersion`: the week stays 1–6, fills stay 0–100, and the line reads "4.0 in 1 day", "4.0 is out" or the version's own end. Test `weekStrip` at each.
3. **Ticks from elsewhere.** Garbage in storage, ids of events no longer in the data, and a tick made on Home in this tab or another: totals never count stale ids and every page agrees. Test `toggleTick` with garbage and stale ids.
4. **Links into the page.** `/events#<id>` for a live, locked or ended event (ended opens the fold), the old `#ev-card-<id>` form, a badly encoded id, and an unknown id (nothing opens, no crash). Test `eventHashTarget`.
5. **Nothing left.** Before any event starts or after all end: no empty headings, the fold still works, and the note reads "Nothing left to claim this version." Test `eventGroups` with no live or upcoming events and `eventsClaimNote` with nothing upcoming.

---

### Task 1: Event data and rules

**Files:**
- Modify: `data/events.json`, `lib/data.ts` (`GameEvent.quest`), `lib/quests.ts` (`QuestEvent`), `scripts/data-rules.mjs` (`checkEvents`)
- Test: `tests/data-rules.test.ts`

**Interfaces:**
- Produces: `QuestEvent` and `GameEvent.quest` gain `rewards: string` (the full reward line), `note?: string` (a warning in the opened row) and `trials?: boolean` (the opened row names the running phase's trial cast). `questEvents()` already spreads `quest`, so the fields flow through.

- [ ] **Step 1: Failing tests** in `tests/data-rules.test.ts`, with the file's existing `checkEvents` helpers: a quest event without `quest.rewards` reports "quest.rewards is missing"; an `hrefLabel` containing "→" reports "hrefLabel has an arrow"; `quest.trials: "yes"` reports "quest.trials must be true or left out".
- [ ] **Step 2:** Run `npx vitest run tests/data-rules.test.ts`. Expected: FAIL on the three new tests.
- [ ] **Step 3: Rules.** `QUEST_LIMITS` gains `["rewards", 200]`. `quest.note`, when present, is a non-empty string of at most 200 characters. `quest.trials` is `true` or absent. `hrefLabel` may not contain "→". Run the tests. Expected: PASS.
- [ ] **Step 4: Data.** Each quest event's `quest.rewards`, from the prototype's `questInfo`:

  | id | `quest.rewards` |
  |---|---|
  | lahai-roi-blocks-turnabout | 400 Astrite, a Premium Resonance Potion, a Premium Energy Core, a Premium Sealed Tube and a Forgery Advanced Supply (Lahai-Roi). |
  | bountiful-crescendo-3-8 | Twice the usual leveling materials per run. |
  | ascendant-aces-3-8 | 20 Astrite per trial, plus Resonance Potions, Energy Cores and Shell Credits. |
  | gifts-of-bygone-dreams | Lustrous Tides and Radiant Tides. |
  | second-coming-solaris-unwritten-dreams | 1,200 Astrite, the Graduation Season sigil, the Between Classes avatar, a selfie pose and expression, the School Headlines photo frame, and Tuners. |
  | endstate-matrix-adversity-vanguard | 400 Astrite this phase, plus materials, medals and Encrypted Data toward the cycle rewards. |
  | dreamfield-odyssey | 300 Astrite, the Beyond the Dreamfield title, a Premium Sealed Tube and a Premium Tuner. |
  | lollo-campaign-groundwork | 400 Astrite, 5 Lustrous Tides, a Premium Resonance Potion, a Premium Tuner, Crystal Solvent and Shell Credits. |
  | whither-the-wind | 300 Astrite, 5 Modifiers, 100 Premium Tuners, 10 Premium Sealed Tubes and 20,000 Shell Credits. |
  | chord-cleansing-3-8 | Twice the usual Echoes and Echo materials. |

  - Solaris `note`: "The mode stays after 3.8. Its rewards don’t."
  - Endstate Matrix `note`: "Spend your Encrypted Data before Tue Dec 22. It’s wiped when the cycle ends."
  - Ascendant Aces: `trials: true`.
  - `hrefLabel`s: "Solaris endings", "Lahai-Roi Blocks guide", "Endstate Matrix guide".
  - Tactical Hologram: Sparring: `href: "/calamity-effigy"`, `hrefLabel: "Calamity Effigy guide"`, description "A permanent challenge against the Calamity Effigy. Its rewards aren’t confirmed yet."
- [ ] **Step 5:** `npm run check` and `npm run typecheck`. Expected: both pass.
- [ ] **Step 6:** Commit `feat(events): full reward lines, notes and guide labels`.

### Task 2: One tick store for Home, Banners and Events

**Files:**
- Create: `components/useQuestTicks.ts`
- Modify: `lib/quests.ts`, `components/home/QuestLog.tsx`, `components/banners/AffordCalc.tsx`
- Test: `tests/quests.test.ts` (add to it, or create it)

**Interfaces:**
- Produces:
  - `QUESTS_EVENT = "wuwa-today:quests"`: the same-tab change signal. `storage` covers other tabs.
  - `toggleTick(raw: string | null, id: string): string`: parse with `parseTicks`, flip `id`, return `serializeTicks`.
  - `useQuestTicks(version: string): { ticks: ReadonlySet<string>; toggle: (id: string) => void }`. `useSyncExternalStore` over the raw stored string; the server snapshot is `null`, so the static HTML shows nothing ticked. `toggle` starts from the latest stored value, writes `toggleTick(...)` and dispatches `QUESTS_EVENT`. When storage throws, ticks live in a module-level fallback until reload, as Home's did.

- [ ] **Step 1: Failing tests:** `toggleTick(null, "a")` is `'["a"]'`; `toggleTick('["a","b"]', "a")` is `'["b"]'`; `toggleTick("not json", "a")` is `'["a"]'`; `toggleTick('[1,"b"]', "a")` is `'["a","b"]'`; a stale id (`'["gone"]'`, toggle "a") is kept in storage but `stillToClaim` over the live events ignores it.
- [ ] **Step 2:** Run `npx vitest run tests/quests.test.ts`. Expected: FAIL, `toggleTick` not exported.
- [ ] **Step 3:** Implement `toggleTick` and `QUESTS_EVENT`. Run. Expected: PASS.
- [ ] **Step 4: The hook and its users.** QuestLog drops its `useState`/`useEffect` load (it keeps `touched`). AffordCalc reads `ticks` from the hook, and its own tick subscription goes.
- [ ] **Step 5: Browser check:** tick on Home, then client-navigate to Banners: the "Add the N Astrite" number has dropped. Reload keeps the tick. `localStorage["wuwa-today-quests-3.8"] = "garbage"` shows nothing ticked.
- [ ] **Step 6:** `npm run verify`, then commit `refactor(quests): one tick store for every page`.

### Task 3: Events page logic

**Files:**
- Create: `lib/events-page.ts`
- Modify: `lib/dates.ts` (gains `serverDaysTo`, moved from `lib/banners-page.ts`, which imports it from there; and `formatServerClock`), `lib/quests.ts` (export `perRunNote`)
- Test: `tests/events-page.test.ts`

**Interfaces:**
- Consumes: `QuestEvent`, `unlocking`, `perRunNote` (`lib/quests.ts`); `relSpan`, `formatServerWeekday` (`lib/dates.ts`); `GameEvent` as a type only (`lib/data.ts`).
- Produces:
  - `serverDaysTo(to: number, from: number): number` and `formatServerClock(iso: string): string` ("03:59") in `lib/dates.ts`.
  - `VersionWindow = { version: string; next: string | null; startsAt: number; endsAt: number }`.
  - `versionWindow(version: string, phases: { startsAt: string; endsAt: string }[], next: { version: string; launchAt?: string | null } | null): VersionWindow`. Start: the server-day start of the earliest phase. End: `next.launchAt` when given, else the server-day start after the last phase ends.
  - `weekStrip(w: VersionWindow, now: number): { weekLine: string; leftLine: string; label: string; weeks: { flex: number; fill: number; label: string; current: boolean }[] }`. Week k runs from `start + 7k days` to `min(end, that + 7 days)`. There are `ceil(span / 7 days)` weeks. The current week is clamped to the range. Labels give month and day on the first week and on the first week of a new month, otherwise the day.
  - `EventGroup = { kind: "ends" | "unlocks"; label: string; at: number | null; events: QuestEvent[] }`.
  - `eventGroups(live: QuestEvent[], upcoming: QuestEvent[]): EventGroup[]`. Inputs come sorted from `questLog`; ties keep that order. `at` is the group's first time. A live event with no end goes last, under "No end date", with `at` null.
  - `groupPill(g: EventGroup, now: number): { text: string; urgent: boolean }`
  - `rowTime(e: QuestEvent, mode: "live" | "locked" | "ended"): string` and `runsLine(e: QuestEvent): string`
  - `TrialCast = { startsAt: string; endsAt: string; names: string[] }` and `trialsNote(casts: TrialCast[], now: number): string | null`
  - `eventsClaimNote(live: QuestEvent[], upcoming: QuestEvent[], ticks: ReadonlySet<string>): string`
  - `foldLabel(count: number, open: boolean): string`
  - `eventHashTarget(hash: string, events: readonly QuestEvent[]): string | null`
  - `NoEndNote = { name: string; description: string; href: string | null; hrefLabel: string | null }` and `noEndNotes(events: Pick<GameEvent, "name" | "description" | "startsAt" | "endsAt" | "href" | "hrefLabel">[], w: VersionWindow): NoEndNote[]`: events with no end date that started inside the window.

- [ ] **Step 1: Failing tests.** W = the 3.8 phases with next 4.0 at `2026-12-22T00:00:00+08:00`.
  - `versionWindow`: start Nov 12 00:00+08, end Dec 22 00:00+08. With `next` null, the end is still Dec 22 00:00+08 (the day after Dec 21 11:59).
  - `weekStrip(W, Nov 30 12:00+08)`: "Week 3 of 6", "4.0 in 22 days". Labels "Nov 12", "19", "26", "Dec 3", "10", "17". Fills 100, 100, 64, 0, 0, 0. Flex 7, 7, 7, 7, 7, 5. Only week 3 is current. Label "Version 3.8, week 3 of 6. Version 4.0 in 22 days."
  - At Dec 21 12:00+08: "Week 6 of 6", "4.0 in 1 day". At Dec 22 00:00+08: "4.0 is out" and every fill 100. At Nov 11 12:00+08: "Week 1 of 6" and every fill 0. With `next` null at Dec 1 12:00+08: "3.8 ends in 21 days".
  - `eventGroups`: ends at Dec 3 03:59+08 and Dec 3 23:59+08 share "Ends Thu Dec 3"; Dec 4 00:00+08 makes "Ends Fri Dec 4". Upcoming groups follow as "Unlocks Thu Dec 3". A no-end live event comes last as "No end date". No events: `[]`.
  - `groupPill` at Dec 1 12:00+08: an end at Dec 3 03:59 → "1d 15h left", urgent. An end at Dec 21 03:59 → "in 20 days", not urgent. An unlock at Dec 3 10:00 → "in 1d 22h", not urgent. `at` null → "", not urgent.
  - `rowTime`: live gives the end clock "03:59"; locked gives the start clock "10:00"; ended gives "".
  - `runsLine`: "Runs Thu Nov 19, 04:00 to Thu Dec 3, 03:59." With no end: "Runs from Thu Nov 12, 10:00, with no end date."
  - `trialsNote` with the two 3.8 casts. At Nov 20: "This phase’s trials: Lily, Sigrika, Qiuyuan, Youhu, Aalto and Yangyang. They switch to the Phase 2 cast on Thu Dec 3, with new rewards." At Dec 5, in the gap at Dec 3 09:59:30, and after the last phase: "This phase’s trials: Xuanling, Suisui, Hiyuki, Danjin, Baizhi and Yuanwu." No casts: null.
  - `eventsClaimNote`: Aces live and not ticked, 700 Astrite upcoming from Dec 3 → "Plus 20 per Ascendant Aces trial. 700 more Astrite unlocks from Thu Dec 3." Aces ticked, nothing upcoming → "Nothing left to claim this version."
  - `foldLabel(2, false)` "Show 2 that ended"; `foldLabel(1, false)` "Show 1 that ended"; `foldLabel(2, true)` "Hide what ended".
  - `eventHashTarget`: "#lahai" → "lahai"; "#ev-card-lahai" → "lahai"; "#ev-card-nope" → null; "#%E0%A4%A" → null; "" → null.
  - `noEndNotes`: Tactical Hologram (starts Nov 12 10:00, no end) is in; Past Dreams (starts Sep 30, no end) is out; an event with an end is out.
- [ ] **Step 2:** Run `npx vitest run tests/events-page.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement.** A server day is the UTC date of the time plus 8 hours. Cast names keep the part after ": " ("Yangyang: Xuanling" → "Xuanling"). "Phase N" counts casts from 1. Day counts use `serverDaysTo`, singular for 1.
- [ ] **Step 4:** Run `npx vitest run tests/events-page.test.ts tests/banners-page.test.ts`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(events): page logic`.

### Task 4: The page

**Files:**
- Rewrite: `app/events/page.tsx`
- Create: `components/events/EventsPage.tsx`, `components/events/EventRow.tsx`, `app/events/events-select.css`
- Delete: `components/EventsBoard.tsx`, `app/events/events.css`, and any component only EventsBoard imports (grep each first)
- Modify: `lib/nav.ts` (`BAND_PAGES` gains `"/events"`), `app/select.css` (`body.rs main:not(:has(.home, .nw, .bn, .ev))`), the `scripts/data-rules.mjs` comment that names EventsBoard
- Test: `tests/nav.test.ts`

**Interfaces:**
- Consumes: Tasks 1–3; `questEvents()`, `events`, `banners`, `bannerMeta`, `nextVersion`, `BUILD_NOW` from `lib/data`; `useQuestTicks`; `useNow`.
- Produces: `EventsPage` props `{ quests: QuestEvent[]; win: VersionWindow; casts: TrialCast[]; notes: NoEndNote[]; version: string; buildNow: number }`.

- [ ] **Step 1: Failing test:** `hasBand("/events")` is true. Run it; expected FAIL. Add `/events` to `BAND_PAGES`; expected PASS.
- [ ] **Step 2: Server page.** Keep the title; the description becomes "What to play in Wuthering Waves this version, grouped by the day each event ends, with the Astrite still to claim." The casts are the current version's phases from `banners.json`, 5★ then 4★ in file order.
- [ ] **Step 3: `EventsPage`** (`<div className="ev">`):
  - The header in `var(--el)`: h1 "Events", the week line and left line, the strip (`role="img"` with the strip label), and the claim box (`claimBox` label and total, `eventsClaimNote`). A polite live region reads the claim out after the first tick only, as on Home.
  - One `<section>` per group, with a sticky `h2`: label on the left, pill on the right (`.ev-pill.urgent` is white).
  - With nothing live or upcoming, "Nothing to play right now." in place of the groups.
  - Then the ended fold button (`aria-expanded`, `foldLabel`), "New in 3.8, no end date" from `notes`, "The pick-one banners and the bonus Radiant Tides for pulling on them are on Banners." with an "Open Banners" link, and "Times are server time (UTC+8). Your ticks save on this device and match Home’s quest log."
- [ ] **Step 4: `EventRow`:** a grid of 58px and the rest.
  - Live rows: a tick (`role="checkbox"`, `aria-checked`, `aria-label` the event name, 30px box). Locked rows: the lock (`role="img"`, "Locked"). Ended rows: a grey box, ticked or not, `aria-hidden`.
  - The `.nf-row` button (`aria-expanded`, `aria-controls`): the name (struck through when ticked), the reward in `var(--el)` (grey when ticked or ended; ended rows read "Ticked off" or "Not ticked off"), `rowTime`, and the chevron.
  - The panel (`.nf-wrap[data-open]`): `todo`; "Rewards:" and `rewards`; the note, or `trialsNote` for a trials event, behind a 4px left rule; then `runsLine` and the underlined guide link (`hrefLabel`) when there's an `href`.
  - The wrapper has `id={e.id}` and a `scroll-margin-top` that clears the bar and the sticky heading.
- [ ] **Step 5: Links into the page,** as on News: on mount and on `hashchange`, `eventHashTarget` names a row; open it (and the fold when it has ended), scroll it into view instantly, and focus its `.nf-row`.
- [ ] **Step 6: CSS** in `app/events/events-select.css`, after the `.nw` rules in `app/news-select.css`: full-bleed `.ev`, `main:has(.ev) { container-type: inline-size; }`, `.ev-head > * { max-width: 608px; margin-inline: auto; }`, headings sticky at `top: var(--bar-h)`. Sizes from the prototype: h1 64px Dela Gothic; strip 12px tall with a 2px ink border; claim total 26px; heading 20px; pill 13px/900; name 16px/900; reward 15px Dela Gothic; time 13px/900 in #a3a3a3.
- [ ] **Step 7: Delete** EventsBoard and `events.css` once grep shows no other importer, and any component that only EventsBoard used.
- [ ] **Step 8: Browser checks** at 390×844 and 320×640 (hidden pane: instant scroll; finish animations):
  - headings and rows match the data for today;
  - a row opens and shuts;
  - a tick on Events shows on Home after client navigation, and back;
  - `/events#endstate-matrix-adversity-vanguard` and `/events#ev-card-lahai-roi-blocks-turnabout` open their row below the sticky heading;
  - no sideways scroll at 320px, no console errors.
- [ ] **Step 9:** `npm run verify` and `npm run build`, then commit `feat(events): the Events page`.

### Task 5: Search points at the new page

**Files:**
- Modify: `lib/search-index.ts` (`buildEventSearchItems`)
- Test: `tests/search.test.ts`

- [ ] **Step 1: Failing test** at Nov 25:
  - a live quest event with no `href` → `/events#<id>`;
  - a live quest event with an `href` → that `href`;
  - an ended quest event → absent;
  - a live non-quest event with an `href` → that `href`;
  - a live non-quest event with no `href` → absent (it has no row).
  - `resolves()` accepts `/events#<id>` only for quest event ids; the `ev-card-` allowance goes.
- [ ] **Step 2:** Run `npx vitest run tests/search.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Run. Expected: PASS.
- [ ] **Step 4:** `npm run verify`, then commit `feat(search): event results open their row on Events`.
