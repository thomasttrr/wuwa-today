# Option A plan 3: the Banners page

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `/banners` with the prototype's Banners page (phase rail, phase panels, the 4.0 leak tab, Who to pull, Can you afford it, Waiting for a rerun) and fold `/pull-planner` into it.

**Architecture:** Pure logic in `lib/` (rerun maths, phase states, the calculator's words, saved inputs) with unit tests. The server page builds plain props from `data/` and hands them to one client component tree in `components/banners/`. CSS in a new `app/banners/banners-select.css`, styled like `app/news-select.css`.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-30-new-direction-design.md`, "Round 3, part 5: banners". Markup and logic reference: `docs/superpowers/prototype/phone.dc.html` lines 854–1045 (markup), 1559–1610 (tabs, keys, swipe), 1810–1945 (data and maths), 84–100 (motion CSS).

## Global Constraints

- Phases come from `data/banners.json`. Pull rules come from `data/convene-rules.json` through `lib/pulls.ts` (`RULES`, `planPulls`, `pullsFor`); no second copy of the numbers.
- Phase numbering: every limited phase since 1.0, two per version; 3.8 Phase 1 is 45. Number = 2 × (version's index in the list) + phase (1 or 2).
- Phases waiting = current phase number − last phase. "Back after N phases" = return phase − last phase − 1. A pick-one banner counts as a run. Lucy and Rebecca are left out.
- The 4.0 tab reads one structured leak source, shared with the Leaks page's tag colours and strengths, so a tag changes in one place.
- Worst case only: 80 to hard pity (less pity), +80 unless guaranteed, +160 per extra copy, +80 for the signature weapon. "Covered, with N pulls to spare" / "Covered, exactly" / "Short by N pulls" plus the Astrite.
- Calculator inputs saved in `localStorage`; every read survives garbage.
- Default account: F2P. 4.0 countdown in days only. Reduced motion turns off the phase slide, the switch knob and the bar animations.
- Copy: sentence case, no caps eyebrows, no "→" in link text, no middle-dot meta strings. Images only from `public/`; no downloads.
- Never stage `.superpowers/`. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No PR, no push to main.

## Review Focus

1. **Phase boundaries.** At the instant Phase 1 ends (Dec 3 09:59) and in the gap before Phase 2 starts (10:00), the rail, the opening tab, "On a banner now" and every "phases waiting" number must agree on one current phase. Test `currentPhaseNumber` and `openingPhase` at both edges.
2. **Saved calculator garbage.** Old `/pull-planner` saves (copies 4–7, weaponCopies 2–5, weaponPity 40) and junk JSON must load without a crash and show a sensible state (copies clamp to 3, weapon on, weapon pity ignored).
3. **A swipe that ends on a row.** It changes phase and must not also open the character page. A vertical scroll must never change phase.
4. **After 4.0 is announced.** When `banners.json` holds 4.0 phases and `nextVersion` is gone, the leak tab must disappear, not show twice. Test the tab builder with no `nextVersion`.
5. **The old URL.** `/pull-planner` (and `/pull-planner#calculator` from search) must land on Banners at the calculator in dev and on Vercel; `scripts/data-rules.mjs` already fails the build if the two redirect lists differ.

---

### Task 1: Rerun data and maths

**Files:**
- Create: `data/reruns.json`, `lib/reruns.ts`
- Modify: `scripts/data-rules.mjs` (a `checkReruns` rule)
- Test: `tests/reruns.test.ts`, `tests/data-rules.test.ts`

**Interfaces:**
- Produces:
  - `RerunData = { versions: string[]; excluded: string[]; last: { name: string; element: string; weapon: string; phase: number; pickOne?: string }[] }`
  - `phaseNumber(version: string, phase: 1 | 2, versions: readonly string[]): number | null`
  - `phaseLabel(n: number, versions: readonly string[]): string` → `"3.5 Phase 1"`
  - `lastRuns(data: RerunData, runs: { name: string; phase: number; pickOne?: string }[]): Map<string, { phase: number; pickOne?: string }>` (latest run per name; later runs from `banners.json` and selectors beat the file)
  - `backAfter(returnPhase: number, last: number): number`
  - `waitingRows(data, runs, now: number /* phase number */, leaks: Record<string, string>): WaitRow[]` where `WaitRow = { name; element; weapon; color; n: number; sub: string; leak: string | null; pct: number }`, sorted most phases first, then name

- [ ] **Step 1: Data.** `data/reruns.json` with `_meta` (note, `checked: "2026-12-01"`, sources wuwatracker.com/timeline and game8.co), `versions` 1.0 to 3.8 then 4.0 (the prototype's `VER` plus "4.0"), `excluded: ["Lucy", "Rebecca"]`, and `last`: the prototype's 28 `WAIT` rows (the six with a fifth field get `"pickOne": "3.5"`) plus Sigrika 33, Qiuyuan 33, Yangyang: Xuanling 39, Suisui 40, Hiyuki 42 (prototype `PREV`).
- [ ] **Step 2: Failing tests** in `tests/reruns.test.ts`:
  - `phaseNumber("3.8", 1, versions)` is 45, `("3.8", 2)` 46, `("4.0", 1)` 47, `("9.9", 1)` null.
  - `phaseLabel(39, versions)` is `"3.5 Phase 1"`.
  - `backAfter(46, 39)` is 6; `backAfter(46, 42)` is 3.
  - With current phase 45 and runs from 3.7 and 3.8 Phase 1: 28 rows; first row Carlotta with n 22; Jiyan's sub is `"Aero, Broadblade. Last on the 3.5 pick-one banner."`; Carlotta's sub ends `"Last ran in 2.6 Phase 1."`; Aemeath's leak is the string passed in; Lucy never appears.
  - With current phase 46: Lily, Sigrika and Qiuyuan join (31 rows); Xuanling, Suisui and Hiyuki are absent (on a banner).
  - `pct` is at least 4 and the top row is 100.
- [ ] **Step 3:** Run `npx vitest run tests/reruns.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 4: Implement `lib/reruns.ts`.** Colour from `elementColor`. A name in `excluded` never yields a row. A character whose latest run is ≥ the current phase is on a banner and gets no row.
- [ ] **Step 5:** Run the test. Expected: PASS.
- [ ] **Step 6: Data rule.** `checkReruns` errors on: a duplicate name in `last`, a `phase` outside 1..2×versions.length, a version list that doesn't put 3.8 Phase 1 at 45. Test in `tests/data-rules.test.ts`: a duplicate name is reported.
- [ ] **Step 7:** `npx vitest run tests/data-rules.test.ts tests/reruns.test.ts`, then commit `feat(banners): rerun history and maths`.

### Task 2: One source for the 4.0 leaks

**Files:**
- Create: `lib/leak-tags.ts`, `lib/v4-banners.ts`
- Modify: `app/leaks/page.tsx` (import the tag table instead of defining it)
- Test: `tests/v4-banners.test.ts`

**Interfaces:**
- Produces:
  - `LeakTag` (the six tags), `LEAK_TAG_COLORS`, `LEAK_TAG_STRENGTH` (moved verbatim from the Leaks page).
  - `V4_PHASES: V4Phase[]` with `V4Phase = { label: string; tag: LeakTag; sub?: string; five: { name: string; element: string; weapon: string; isNew: boolean; note?: string }[]; four: string[] }` and `V4_WEAPONS = { tag: LeakTag; sub: string; rows: [name, meta][] }`, copied from the prototype's 4.0 rows.
  - `v4LeakFor(name: string): string | null` → `"4.0 Phase 1"` for Aemeath and Mornye, `"4.0 Phase 2"` for Qingxiao and Denia, else null.

- [ ] **Step 1: Failing test:** `v4LeakFor("Mornye")` is `"4.0 Phase 1"`, `v4LeakFor("Lily")` null; every `V4_PHASES` tag is a key of `LEAK_TAG_STRENGTH`; `LEAK_TAG_STRENGTH["Repeated leak"]` is 4.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Write the two files; the Leaks page imports `LeakTag`, colours and strengths from `lib/leak-tags.ts` and its local copies go.
- [ ] **Step 4:** Run the test and `npm run typecheck`. Expected: PASS, no errors.
- [ ] **Step 5:** Commit `refactor(leaks): one tag table, structured 4.0 lineup`.

### Task 3: Page logic

**Files:**
- Create: `lib/banners-page.ts`, `data/pull-plans.json`
- Test: `tests/banners-page.test.ts`

**Interfaces:**
- Consumes: `HeroPhase`, `HeroChar`, `livePhaseIndex`, `longSpan`, `heroWhen` from `lib/hero.ts`; `relSpan` from `lib/dates.ts`; `PullInput`, `normalizeInput`, `planPulls`, `RULES` from `lib/pulls.ts`.
- Produces:
  - `BannerTab = { id: string; name: string; state: "live" | "soon" | "past"; leak: boolean; top: string; left: string; fill: number }`
  - `bannerTabs(phases: HeroPhase[], next: { version: string; launchAt: string } | null, now: number): BannerTab[]` — one tab per phase, named "Phase 1"/"Phase 2", plus a leak tab named by the next version when `next` exists and no phase belongs to it.
  - `openingPhase(pickPhase: number | null, phases: HeroPhase[], now: number): number` = max(pick's phase, live phase).
  - `headerColor(tab: number, tabs: BannerTab[], cast: HeroChar[], pick: HeroChar | null, fusion: string): string`
  - `AFFORD_KEY = "wuwa-today:pulls"` (the old planner's key, so saved numbers carry over); `Afford = { input: PullInput; addEvents: boolean }`; `parseAfford(raw: string | null): Afford`; `serializeAfford(a: Afford): string`
  - `affordText(a: Afford, eventAstrite: number): { title: string; sub: string | null; note: string }`
  - `AccountPlan = { id: "new" | "f2p" | "low" | "vet"; label: string; picks: string[]; pick: string; who: string; why: string; alt: string }`; `PULL_PLANS: { version: string; accounts: AccountPlan[] }` from the JSON.

- [ ] **Step 1: Data.** `data/pull-plans.json`: `version: "3.8"`, the prototype's four `ACCTS` with `picks` as slugs (`lily`; `lily`; `sigrika`, `qiuyuan`; `yangyang-xuanling`).
- [ ] **Step 2: Failing tests:**
  - Tabs at Nov 20 (Phase 1 live): states live, soon, soon; Phase 1 `top` "Live now", `left` ends "left"; Phase 2 `top` "From Dec 3"; the leak tab's `left` is "in 32 days" and its `leak` is true.
  - Tabs at Dec 3 09:59:30 and 10:00:30 server time: Phase 1 is past at the second, Phase 2 live.
  - `bannerTabs(phases, null, now)` has no leak tab.
  - `openingPhase(0, phases, Nov 20)` is 0; `openingPhase(1, …, Nov 20)` is 1; `openingPhase(0, …, Dec 5)` is 1; `openingPhase(null, …, Dec 5)` is 1.
  - `parseAfford("garbage")` gives zeros, copies 1, everything off; `parseAfford('{"copies":6,"weaponCopies":3,"weaponPity":40,"astrite":"9000"}')` gives copies 3, weapon on (weaponCopies 1), weaponPity 0, astrite 9000; `serializeAfford` then `parseAfford` round-trips `addEvents`.
  - `affordText` with nothing: title "Short by 160 pulls", sub "25,600 Astrite", note "Worst case for one copy: 160 pulls. You have 0."
  - pity 79, guaranteed, 160 Astrite: "Covered, exactly". Astrite 32,000, guaranteed, pity 0: "Covered, with 120 pulls to spare". Two copies with the weapon, not guaranteed: note says "Worst case for 2 copies and the signature weapon: 400 pulls."
  - Event Astrite counts only when `addEvents` is on.
- [ ] **Step 3:** Run `npx vitest run tests/banners-page.test.ts`. Expected: FAIL.
- [ ] **Step 4: Implement.** Copies clamp to 1..3. The weapon is `weaponCopies: 1`, `weaponPity: 0`. Numbers in text use `toLocaleString("en-US")`. "You have" counts Astrite ÷ 160 plus Radiant Tides, plus Forging Tides only when the weapon is on.
- [ ] **Step 5:** Run the test. Expected: PASS.
- [ ] **Step 6:** Commit `feat(banners): page logic and pull plans`.

### Task 4: The page, header, rail and phase panels

**Files:**
- Rewrite: `app/banners/page.tsx`
- Create: `components/banners/BannersPage.tsx`, `components/banners/PhasePanel.tsx`, `app/banners/banners-select.css`
- Delete: `app/banners/banners.css` (no other importer)
- Modify: `lib/nav.ts` (`BAND_PAGES` gains `"/banners"`), `app/select.css` (`body.rs main:not(:has(.home, .nw, .bn))`)
- Test: `tests/nav.test.ts` (`hasBand("/banners")` is true)

**Interfaces:**
- Consumes: Tasks 1–3; `buildHero()`; `selectors` and `nextVersion` from `lib/data`; `HERO_KEY`, `readPick`.
- Produces: `BannersPage` props `{ phases: HeroPhase[]; cast: HeroChar[]; rows: PhaseRows[]; selector: { name: string; endsAt: string; pool: { name: string; pickIf: string }[] } | null; next: { version: string; launchAt: string } | null; reruns: WaitRow-ready props; plans; quests: QuestEvent[]; version: string; buildNow: number }` where `PhaseRows` per phase holds 5★ rows (`HeroChar` plus `back: number | null`), the 4★ names and the weapons (name, rarity, weapon type, who it's for).

- [ ] **Step 1: Failing test** in `tests/nav.test.ts`: `hasBand("/banners")`. Run it, see it fail, add `/banners` to `BAND_PAGES`, see it pass.
- [ ] **Step 2: Server page.** Metadata kept. Rows built from `banners.json` for the version's phases; 4★ line "4★ rate-ups: Youhu, Aalto and Yangyang"; weapons "5★ Pistols, for Lily". The selector box uses `selectors[0]` when its kind is resonator and it's not over.
- [ ] **Step 3: Client.** Header in `--bn` (from `headerColor`) with the h1, the three progress bars and the `role="tablist"`: roving `tabIndex`, ArrowLeft/Right, Home, End, focus moves to the new tab. Panel `role="tabpanel"`, `touch-action: pan-y`, pointer swipe (more than 60px across and 1.5× the vertical move); a row click within 450ms of a swipe is cancelled. A phase change remounts the panel with `bn-sw-r` / `bn-sw-l` (420ms slide, off under reduced motion). The opening tab reads `HERO_KEY` after mount; the static HTML opens on the live phase.
- [ ] **Step 4: Panel.** Title "Version 3.8, Phase 1", pill (Live / Next / Ended / Not announced), the timer box (`longSpan`, ticking each second only while live or soon; the leak tab shows "N days" and "Tue Dec 22, time not announced"), 5★ rows (56px tile with the hero art's tile framing, New/Rerun skew chip, tier chip, "Pull?" verdict, "Back after N phases"), the 4★ line, weapons, the pick-one box under both 3.8 phases, and on the leak tab the note, letter tiles linking to `/leaks`, tag chips with strength bars and the "Read every 4.0 leak" button.
- [ ] **Step 5: Browser checks** at 390×844, 320×640 and 1280×800: keys move tabs; dispatching a horizontal pointer swipe changes phase and the row underneath doesn't navigate; a saved Home pick of Xuanling opens Phase 2; the colour band shows on phones.
- [ ] **Step 6:** `npm run verify`, then commit `feat(banners): the phase rail and panels`.

### Task 5: Who to pull, Can you afford it, Waiting for a rerun

**Files:**
- Create: `components/banners/WhoToPull.tsx`, `components/banners/AffordCalc.tsx`, `components/banners/RerunList.tsx`
- Modify: `components/banners/BannersPage.tsx`, `app/banners/banners-select.css`

**Interfaces:**
- Consumes: `PULL_PLANS`, `parseAfford`, `serializeAfford`, `affordText`, `AFFORD_KEY` (Task 3); `questLog`, `stillToClaim`, `unlocking`, `parseTicks`, `questKey` (`lib/quests.ts`); `waitingRows` (Task 1).

- [ ] **Step 1: Who to pull** (`id="who"`): the four-way segmented group (`aria-pressed`, default F2P), the card with who, faces (hero tile framing), the pick, a "Phase 1, ends Thu Dec 3" chip, why, and "Or:" alt. `aria-live="polite"` on the card.
- [ ] **Step 2: Can you afford it** (`id="afford"`): four number fields (digits only, capped at 999,999 / 9,999 / 9,999 / 79), the copies group, three `role="switch"` buttons. The events switch shows only when event Astrite (`stillToClaim` of live quests not ticked, plus `unlocking(upcoming).astrite`) is above 0, labelled "Add the N Astrite still to claim from events". The answer box in `--bn`, `aria-live="polite"`. Load after mount, save on every change.
- [ ] **Step 3: Waiting for a rerun** (`id="reruns"`): "On a banner now:" (the live phase's 5★ plus the pick-one line), "Back Thu Dec 3:" (the next phase's reruns with "after N phases") only while a later phase is to come, 8 rows then "Show all N" / "Show fewer" with `aria-expanded`, Repeated leak chip from `v4LeakFor`, bars animating width (off under reduced motion), and the source line.
- [ ] **Step 4: Browser checks:** typing numbers updates the answer; reload keeps them; garbage in `wuwa-today:pulls` gives the empty state; ticking a quest on Home lowers the events switch's number; "Show all 28" then "Show fewer".
- [ ] **Step 5:** `npm run verify`, then commit `feat(banners): who to pull, the calculator and the rerun tracker`.

### Task 6: Fold in the Pull planner

**Files:**
- Modify: `next.config.js`, `vercel.json` (redirect `/pull-planner` → `/banners#afford`), `lib/nav.ts` (drop Pull planner; add `{ href: "/save-for-40", label: "Save for 4.0", group: "Plan", hint: "What to save and what a guarantee costs" }`), `lib/site-pages.ts` (calculator entry → `/banners#afford`, plus "Who to pull" → `/banners#who`), `components/home/HomeFeed.tsx` (tile → `/banners#afford`), `app/version/page.tsx` (two links → `/banners#who`), `app/sitemap.ts` (drop `/pull-planner`), `data/convene-rules.json` `_meta.note` (says /banners)
- Delete: `app/pull-planner/`, and `components/PullCalculator.tsx`, `components/PlannerAccounts.tsx`, `components/PhaseTrack.tsx` when nothing else imports them (check with grep first)
- Test: `tests/nav.test.ts`, `tests/menu.test.ts`, `tests/search.test.ts` as they break

- [ ] **Step 1: Failing test:** no `NAV_ITEMS` href is `/pull-planner`, and the Plan group holds `/save-for-40`. Run it; expected FAIL.
- [ ] **Step 2:** Make the nav change; run; expected PASS.
- [ ] **Step 3:** Redirects in both files, the links, sitemap, deletes. `npm run check` (data rules) must pass the redirect match.
- [ ] **Step 4: Hash landing.** `/banners#afford` and `#who` scroll below the bar (`scroll-margin-top: calc(var(--bar-h) + 16px)`), on load and from search.
- [ ] **Step 5: Browser check** in dev: `/pull-planner` lands on the calculator.
- [ ] **Step 6:** `npm run verify` and `npm run build`, then commit `feat(banners): fold the pull planner into Banners`.
