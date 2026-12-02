# Option A plan 6: Characters and the Resonator pages

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Characters becomes a grid of faces under tier headings with element chips (the Tier list folds into it), and every Resonator gets a page with the build at a glance under the art, then Build, Teams, Chain, Farming and Pull behind sticky chips; both split into a sticky left half and a scrolling right half from 1024px.

**Architecture:** Pure logic in `lib/characters-page.ts` and `lib/resonator-page.ts`, with unit tests. Server builders (`lib/characters-props.ts`, `lib/resonator-props.ts`, `lib/banner-runs.ts`) read the data and hand plain props to two client components in `components/characters/`. The Resonator page reuses plan 5's chips (`useScrollSpy`, `.gd-chip`) and face tiles (`FaceTile`). Each page owns one CSS file holding its phone and desktop arrangements.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-30-new-direction-design.md`, "Round 3, part 8". Markup and values: `docs/superpowers/prototype/phone.dc.html` lines 541–760 (Characters and Resonator markup), 105–110 (`.ch-chip`, `.gd-face`, `.rs-art`), 1416 (`roster()`), 2018–2091 (chips, rows, glance, banner line). Desktop: `docs/superpowers/prototype/desktop.dc.html` lines 354–470 and 128–133 (hover).

## Global Constraints

- Already built, not in this plan: hero memory (plan 1, `lib/hero.ts` `readPick`), the desktop top bar and its pill hover (plan 1), Home's split (plan 1). Yuanwu's icon was rebuilt from his render on Nov 30 (`89c826d`), so faces need no override.
- Copy: short, plain, sentence case, the prototype's voice. No em dashes, no middle dots, no "→", no caps eyebrows. Strings from `data/characters/*.json` pass through `plain()` (Task 4), and a test walks every page's props for "—", "·" and "→".
- Server time (UTC+8) for every date and time, through `lib/dates.ts`.
- Faces are `public/images/chars/<slug>.webp`, cropped by CSS to the square from 36,52 to 336,352 of the 500px icon (the `.gd-face img` percentages). Art is `fullRender(slug)` from `lib/renders.ts`. No new image files, no downloads, no new packages.
- Class prefixes: `cr-` for Characters, `rp-` for the Resonator page. Never `.rs` or `.ch-`: `body.rs` is the site's root class and `ch-` rules live in the global `resonance*.css`. Where a global rule wins, scope with `body.rs` as `guide-select.css` does.
- Both pages draw their own header under the bar: add `.cr, .rp` to the `main:not(:has(...))` list in `app/select.css` and give `main:has(.cr)` and `main:has(.rp)` `container-type: inline-size` for the full-bleed width.
- Reduced motion turns off the art's entrance, chip and badge transitions, the face zoom and smooth scrolling.
- One layout, two arrangements: under 1024px it stacks like the phone board; from 1024px the left half is `position: sticky; top: var(--bar-h); height: calc(100vh - var(--bar-h))` and the right half scrolls with the page. Only these two pages; the rest is plan 7.
- Checking in the browser: `preview_start` name "dev". The pane runs hidden, so finish animations (`document.getAnimations().forEach(a => { try { a.finish(); } catch {} })`) and dispatch scroll events by hand before reading positions.
- Never stage `.superpowers/`. Commits use the remote's noreply identity (copy it from `git log -1 origin/feat/option-a`) and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No PR, no push to main.

## Review Focus

1. **The phase flip.** Phase 1 ends Thu Dec 3, 09:59 and Phase 2 opens at 10:00. The Now and Next badges, the header badge and the banner line must change at those minutes on a page built days earlier. Task 1 tests `bannerState` at 09:58, 09:59 and 10:00; Task 4 tests `bannerLine` either side.
2. **Thin records.** Anna and Lucielle have no build, teams, sequences or farming; Electro Rover and Qingxiao have no farming. Each page shows its "until launch" lines, no empty headings, no glance. Task 4 tests the props for all four.
3. **Copy leaking from the data.** 57 of 63 records hold em dashes and Suoming's farming holds an arrow. Task 4 walks every Resonator's props for "—", "·" and "→".
4. **Old links.** `/tier-list`, the pre-farm links to `/characters/<slug>#farming`, and shared `#resonance-chain`, `#pull-verdict` and `#plain-words` links all still land. Task 3 checks the redirect in both configs (`npm run check`); Task 5 tests the ids and aliases.
5. **The element filter.** A tier with no face of the chosen element loses its heading, the counts read "1 Resonator" or "N Resonators", and the hero's tier stamp lands on a heading that exists. Task 1 tests `filterGroups`, `countLine` and `tierId` against every tier in the data.

---

### Task 1: The roster model and shared banner runs

**Files:**
- Create: `lib/characters-page.ts` (client-safe), `lib/characters-props.ts` (server), `lib/banner-runs.ts` (server)
- Modify: `app/banners/page.tsx` (imports `knownRuns`, `phaseNumberOf` and `RERUN_DATA` from `lib/banner-runs.ts` instead of defining them)
- Test: `tests/characters-page.test.ts`

**Interfaces:**
- Produces, in `lib/characters-page.ts`:
  - `PhaseWindow { startsAt: string; endsAt: string; number: number | null }`
  - `BannerState = "now" | "next" | null` and `bannerState(runs: readonly PhaseWindow[], phases: readonly PhaseWindow[], now: number): BannerState`: "now" when a run holds `now` (start <= now < end); "next" when a run starts when the first phase still to start does; else null.
  - `RosterFace { slug: string; name: string; element: string; color: string; rarity: number; tier: string | null; face: string; runs: PhaseWindow[] }`
  - `TierGroup { id: string; tier: string; label: string; faces: RosterFace[] }`
  - `ELEMENTS = ["Spectro", "Aero", "Glacio", "Havoc", "Fusion", "Electro"] as const` (the prototype's chip order)
  - `tierId(tier: string | null): string`, `tierLabel(label: string): string`, `filterGroups(groups: readonly TierGroup[], element: string): TierGroup[]`, `countLine(n: number): string`, `faceLabel(f: RosterFace, state: BannerState): string`, `shortName(slug: string, name: string): string`
- Produces, in `lib/characters-props.ts`: `RosterProps { groups: TierGroup[]; chips: { key: string; label: string; n: number; color: string | null }[]; phases: PhaseWindow[]; sub: string; note: string; buildNow: number }` and `rosterProps(): RosterProps`.
- Produces, in `lib/banner-runs.ts`: `RERUN_DATA: RerunData`, `liveVersions(): string[]` (the live version, plus the next once its banners are in, as Banners does today), `phaseNumberOf(b: Pick<Banner, "version" | "phase">): number | null`, `knownRuns(): Run[]`, and `castRuns(): { phases: PhaseWindow[]; runs: Record<string, PhaseWindow[]> }` (from `buildHero(liveVersions())`, keyed by slug).

- [ ] **Step 1: Failing tests** in `tests/characters-page.test.ts`:
  - `bannerState` with the 3.8 phases (`2026-11-12T09:41:00+08:00` to `2026-12-03T09:59:00+08:00`, numbered 45; `2026-12-03T10:00:00+08:00` to `2026-12-21T11:59:00+08:00`, numbered 46), Lily running in 45 and Xuanling in 46:
    - at `2026-12-03T09:58:00+08:00`: Lily "now", Xuanling "next"
    - at `2026-12-03T09:59:00+08:00`: Lily null, Xuanling "next"
    - at `2026-12-03T10:00:00+08:00`: Lily null, Xuanling "now"
    - at `2026-12-21T11:59:00+08:00`: both null. A Resonator with no runs: null.
  - `tierId`: "SS" gives "tier-ss", "S+" "tier-s-plus", "S" "tier-s", "C" "tier-c", null "tier-new". Every tier in `data/tier-list.json` gives an id that `rosterProps().groups` holds.
  - `tierLabel("Niche / Outclassed")` is "Niche or outclassed"; "Top-tier" and "Meta-defining" stay as they are.
  - `countLine(1)` is "1 Resonator", `countLine(15)` is "15 Resonators".
  - `rosterProps()`:
    - seven groups in order, `[tier, label, faces]`: SS "Meta-defining" 15 (first `denia`), S+ "Top-tier" 11, S "Excellent" 11, A "Strong" 14, B "Situational" 6, C "Niche or outclassed" 4, then "4.0" "Not ranked yet" with `anna` and `lucielle`. 63 faces in all, each once, in `data/tier-list.json` order within a tier.
    - chips: All 63, Spectro 11, Aero 11, Glacio 9, Havoc 9, Fusion 12, Electro 11.
    - `sub` is "Ranked for 3.8 and checked Nov 19. Tap a face for the build."
    - `note` is the tier list's own note, then "Within a tier, the order is the ranking." and "Community rankings by game mode are on [Prydwen](<sourceUrl>)."
    - the `yangyang-xuanling` face is named "Xuanling".
  - `filterGroups(groups, "Glacio")` keeps only Glacio faces, drops every group left empty, and leaves the input untouched; `"all"` returns every group.
  - `faceLabel` reads "Lily, Spectro, 5★, SS tier, on the banner now" for a running Lily and "Anna, Fusion, 5★, not ranked yet" for Anna with no state.
- [ ] **Step 2:** Run `npx vitest run tests/characters-page.test.ts`. Expected: FAIL, the modules don't exist.
- [ ] **Step 3: Implement.** `bannerState` builds on `runningPhase` and `comingPhase` from `lib/banners-page.ts`. The unranked group's `tier` is the shared `game_version` of its Resonators, else "New". `shortName` is "Xuanling" for `yangyang-xuanling` and the record's name otherwise. Move `knownRuns`, `numberOf` (as `phaseNumberOf`) and the reruns import out of `app/banners/page.tsx` unchanged.
- [ ] **Step 4:** Run `npx vitest run tests/characters-page.test.ts tests/banners-page.test.ts tests/reruns.test.ts`. Expected: PASS.
- [ ] **Step 5:** `npm run verify`. Expected: PASS. Commit `feat(characters): roster model, tier groups and banner state`.

### Task 2: The Characters page

**Files:**
- Create: `components/characters/CharactersPage.tsx` (client), `app/characters/roster-select.css`
- Modify: `app/characters/page.tsx` (rewrite), `lib/nav.ts` (`hasBand`), `app/select.css` (the `main` list)
- Delete: `components/CharactersHub.tsx`, `app/characters/hub.css` (grep first: nothing else imports them)
- Test: `tests/nav.test.ts`

**Interfaces:**
- Consumes: `rosterProps()`, `filterGroups`, `bannerState`, `faceLabel`, `countLine`, `tierId` (Task 1); `useNow` from `components/useNow.ts`.
- Produces: the `#tiers` grid and one zero-height `#tier-<id>` anchor before each tier heading, which Task 3's links target.

- [ ] **Step 1: Failing test** in `tests/nav.test.ts`: `hasBand("/characters")` is true; `hasBand("/characters/hsin")` is true (Task 5 needs it); `hasBand("/charactersx")` is false.
- [ ] **Step 2:** Run `npx vitest run tests/nav.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `hasBand`: the list gains "/characters", and any path under `/characters/` counts.
  - Metadata: title "Characters and tier list", description `Every Wuthering Waves Resonator by tier for ${version}, with builds, teams, sequences, farming and pull advice on each page.`, canonical `/characters`.
  - Header on `var(--el)`, black text, `padding: 84px 16px 20px`: h1 "Characters" (display face, 44px, line-height 1), the `sub` (17px, 700, margin-top 12px), then the element chips as `aria-pressed` buttons in a `role="group"` labelled "Show element" (the prototype's `.ch-chip`: 5px 10px padding, 2px black border, pill, 900 13px; an 11px dot in the element colour; the count at 700 and 0.72 opacity; the pressed chip black with white text). The page opens on All on every visit (component state, not saved).
  - The grid `#tiers`: 4 columns, `gap: 14px 8px`, `padding: 0 16px`. Each tier heading is an h2 spanning the row, `position: sticky; top: var(--bar-h)`, black, 2px white bottom rule, `padding: 22px 16px 10px; margin: 0 -16px`: the tier (display, 26px), the label (900 15px), the count line (700 13px, grey). A zero-height `#tier-<id>` span with `scroll-margin-top: var(--bar-h)` sits before it.
  - A face is a link to `/characters/<slug>` with `aria-label={faceLabel(...)}`: the square (radius 14px, 4px bottom bar in the element colour, `--grey-11` behind, the face crop), a "Now" (white on black ring) or "Next" (black) badge at 5px 5px (11px, 900), and under it the name (900 13px, one line, ellipsis) with a grey "4★" for 4-stars. `:active` scales to 0.95.
  - Badges come from `bannerState` with `useNow(60_000)`, seeded by `buildNow`.
  - The footer note under a 1.5px grey rule (13px, grey), its Prydwen link through `RichText`.
- [ ] **Step 4:** Run `npx vitest run tests/nav.test.ts`, then `npm run verify`. Expected: PASS.
- [ ] **Step 5: Check in the browser** at 390 x 844 on `/characters`: seven headings with counts; Lily, Sigrika and Qiuyuan badged "Now" and Xuanling, Suisui and Hiyuki "Next" (before Dec 3, 10:00); the SS heading sticks under the bar while its faces scroll; Glacio leaves only tiers with Glacio faces; All brings every tier back. Screenshot it.
- [ ] **Step 6:** Commit `feat(characters): faces by tier with element chips`.

### Task 3: The Tier list folds into Characters

**Files:**
- Delete: `app/tier-list/` (page and CSS), `components/TierExplorer.tsx`
- Modify: `next.config.js` and `vercel.json` (redirect), `lib/nav.ts` (the Tier list item), `app/sitemap.ts`, `app/teams/page.tsx`, `components/home/HomeFeed.tsx`, `components/home/Hero.tsx`
- Test: `tests/menu.test.ts`, `tests/nav.test.ts`

**Interfaces:**
- Consumes: `tierId` (Task 1); the `#tiers` and `#tier-<id>` anchors (Task 2).

- [ ] **Step 1: Failing tests:** in `tests/menu.test.ts`, `menuSearch(items, "tier").top?.href` is "/characters#tiers". In `tests/nav.test.ts`, no `NAV_ITEMS` entry has the href "/tier-list", and the old `pageName("/tier-list", "3.8")` assertion now expects null.
- [ ] **Step 2:** Run `npx vitest run tests/menu.test.ts tests/nav.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The redirect `{ source: "/tier-list", destination: "/characters#tiers", permanent: true }` in `next.config.js` (with a one-line comment, like `/pull-planner`'s) and the same in `vercel.json`.
  - The nav item becomes `{ href: "/characters#tiers", label: "Tier list", hint: "Every Resonator by tier, on Characters" }`, so menu search still finds it.
  - The sitemap drops "/tier-list". The Teams page's "tier list" link and Home's "Tier list" guide card point at `/characters#tiers`. The hero's tier stamp points at `/characters#${tierId(char.tier)}`.
  - Delete the route and `TierExplorer` once grep shows nothing else imports them. `lib/tiers.ts` and `lib/tier-rank.ts` stay: other code reads them.
- [ ] **Step 4:** `npm run verify` (its `check` step compares the two redirect lists) and `npm run build`. Expected: PASS, 97 static pages (98 less `/tier-list`).
- [ ] **Step 5:** Commit `feat(characters): fold the Tier list into Characters`.

### Task 4: The Resonator model

**Files:**
- Create: `lib/resonator-page.ts` (client-safe), `lib/resonator-props.ts` (server)
- Test: `tests/resonator-page.test.ts`

**Interfaces:**
- Consumes: `PhaseWindow`, `bannerState`, `shortName`, `tierId` (Task 1); `castRuns`, `knownRuns`, `RERUN_DATA`, `liveVersions` (Task 1); `lastRuns`, `phaseLabel` (`lib/reruns.ts`); `V4_PHASES` (`lib/v4-banners.ts`); `leakNext` (`lib/banners-page.ts`); `facesFor` (`lib/faces.ts`); `fullRender` (`lib/renders.ts`); `echoGuideHref` (`lib/echo-guide.ts`); `buildTierModel` (`lib/tiers.ts`).
- Produces, in `lib/resonator-page.ts`:
  - `plain(s: string): string`, `andList(items: readonly string[]): string`, `levelFirst(fastPath: string): string | null`, `erGlance(er: string): { v: string; sub: string }`
  - `GlanceLine { k: string; v: string; sub: string }` and `glance(build: CharacterRecordLoose["build"]): GlanceLine[]` (a type-only import from `lib/characters.ts`, so the module stays client-safe)
  - `headSize(name: string): { phone: number; desk: number }`, `teamName(name: string): string`
  - `PullInfo { name: string; rarity: number; runs: PhaseWindow[]; phases: PhaseWindow[]; last: { phase: number; label: string; pickOne?: string } | null; pickOne: { startsAt: string; endsAt: string; pool: string[] } | null; leak: { phase: string; isNew: boolean } | null }`
  - `bannerLine(p: PullInfo, now: number): string` and `pullBadge(p: PullInfo, now: number): string | null`
- Produces, in `lib/resonator-props.ts`: `ResonatorProps` and `resonatorProps(slug: string): ResonatorProps | null`. `ResonatorProps` holds `slug, name, element, color, meta, tier: { text: string; href: string }, art: { src: string; srcSet: string; w: number; h: number } | null, face: string, size: { phone: number; desk: number }, thin: string | null, glance: GlanceLine[], weapons: { name: string; rarity: number; signature: boolean; note: string }[], echoes: { name: string; pieces: string; line: string; href: string | null }[], echoNote: string | null, layout: string | null, mains: { piece: string; stat: string }[], subs: string[], er: string | null, teams: { name: string; faces: string[] }[], faces: Record<string, Face>, chain: { note: string; stops: { stop: string; tag: string; why: string }[] } | null, farming: { head: string; sub: string; items: { name: string; qty: string; where: string }[] }[], pull: { label: string; text: string; info: PullInfo }, sources: string, buildNow: number`. Every string is already through `plain()`.

- [ ] **Step 1: Failing tests** in `tests/resonator-page.test.ts`:
  - `plain("3.8 selector — Havoc carry")` is "3.8 selector, Havoc carry"; `plain("NW beacon → SE lakeshore")` is "NW beacon to SE lakeshore"; a middle dot becomes a comma.
  - `levelFirst`: Chisa's fast path gives "Liberation", Hsin's "Forte Circuit", Lily's "Forte, then Liberation, then Intro, then Basic ATK, then Skill", Camellya's null. Exactly six records give a value (Chisa, Hsin, Iuno, Lily, Lynae, Suoming).
  - `erGlance`: "120%" gives `{ v: "120%", sub: "" }`; "150% (plus 1800+ ATK)" gives `{ v: "150%", sub: "Plus 1800+ ATK" }`; "128–138% (per Prydwen). Aim low." gives `{ v: "128–138%", sub: "Per Prydwen. Aim low." }`; "not published; top substat priority" gives `{ v: "Not published", sub: "Top substat priority" }`; "No fixed target in current guides. Run a moderate amount." gives `{ v: "No fixed target in current guides", sub: "Run a moderate amount." }`.
  - `resonatorProps("hsin").glance`: Weapon "Blooming Jadehaven" / "Signature, or Lethean Elegy"; Echoes "Heart of Sworn Vigil" / "5-piece, 4-3-3-1-1 costs"; Main stats "Crit DMG, Electro DMG Bonus, ATK%" / "For the 4-cost, 3-cost and 1-cost Echoes"; Level first "Forte Circuit" / "". Camellya's fourth line is Energy Regen "No fixed target in current guides".
  - `resonatorProps("hsin")`: 3 weapons, 2 Echo sets (the placeholder third is left out), 4 substats, teams "Premium" and "Alternative" with three faces each, chain stops S0, S2, S3, S6, farming heads "Ascension" ("Level 1 to 90") and "Forte" ("Every skill to max"), `meta` "Electro, Rectifier, 5★ main DPS", `tier` `{ text: "SS tier", href: "/characters#tier-ss" }`.
  - `resonatorProps("anna")`: `thin` is "Kuro hasn’t released Anna yet, so there’s no build to show. Builds, teams and farming come after launch."; glance, weapons, teams and farming empty; chain null; `art` null; `tier.text` "Not ranked yet". Lucielle the same. Electro Rover and Qingxiao: farming empty, the rest full. The Rovers' `art` is null (their render is a shared pair).
  - `headSize("Lily")` is `{ phone: 60, desk: 76 }`; `headSize("Cartethyia")` is `{ phone: 39, desk: 51 }`.
  - `bannerLine` with the Task 1 phases, at `2026-12-01T12:00:00+08:00` unless named:
    - running in 45: "On the banner now, until Thu Dec 3, 09:59."; running in 46: "On the banner from Thu Dec 3, 10:00."
    - `leak: { phase: "4.0 Phase 1", isNew: true }`: "New in 4.0 Phase 1, going by a repeated leak. Kuro hasn’t announced the order."
    - `leak: { phase: "4.0 Phase 2", isNew: false }` and `last: { phase: 39, label: "3.5 Phase 1" }`: "A rerun is leaked for 4.0 Phase 2. Last ran in 3.5 Phase 1."
    - a live `pickOne` with Phoebe, Brant, Camellya and Roccia: "On the pick-one banner now, with Phoebe, Brant, Camellya and Roccia to choose from."
    - `last: { phase: 39, label: "3.5 Phase 1" }`: "Last ran in 3.5 Phase 1, 6 phases ago."; with `pickOne: "3.5"` on the last run: "Last ran on the 3.5 pick-one banner, 6 phases ago."; `last.phase` 44: "…, 1 phase ago."
    - a 4★ with nothing else: "A 4★, so a rate-up on some phases and a random drop on the rest."; a standard 5★ with nothing: "".
  - `pullBadge`: "On the banner now", "On the banner next" or null, by `bannerState`.
  - Every slug from `characterSlugs()`: `resonatorProps` is not null, no string anywhere in it holds "—", "·" or "→", and every team face resolves in `faces`.
- [ ] **Step 2:** Run `npx vitest run tests/resonator-page.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `plain`: `\s*—\s*` to ", ", `\s*→\s*` to " to ", `\s*·\s*` to ", ", then collapse doubled spaces and commas.
  - `levelFirst`: a sentence matching `Level (her |his |their )?(.+?) first.` gives the capitalised middle; else `Skill priority: (.+?).` gives its list; else null.
  - `erGlance`: cut at the first " (", "; " or ". ". After " (", the sub is the bracket's inside followed by whatever comes after the ")". Capitalise both parts; drop a trailing "." from `v`.
  - `glance` follows the prototype's `rsGlance` rules (phone board lines 2046–2052): Weapon, Echoes ("5-pc" reads "5-piece", plus "<layout> costs"), Main stats ("For the … Echoes" through `andList`), then Level first when `levelFirst` finds one, else Energy Regen through `erGlance`. A record with no weapons gives no glance.
  - `headSize`: the phone size is `min(60, floor(330 / (longest word × 0.84)))` and the desktop size `min(76, round(phone × 1.3))`, measured on `shortName`.
  - `teamName`: the text before the first ":", else the whole name.
  - `bannerLine` checks in this order: a run not yet ended (now, else from), a new 4.0 leak, a rerun leak (plus "Last ran …" when known), a live pick-one banner, the last run ("N phases ago" counted from the phase `livePhaseIndex` picks, left off at 0), a 4★, else "". Weekday and clock from `formatServerWeekday` and `formatServerClock`.
  - `resonatorProps`: weapons are the first 3 ranked; Echo sets the first 2 whose usage isn't "placeholder", each `line` reading `<Usage>.` plus ` Main Echo: <name>.` when set, `href` from `echoGuideHref`; substats the first 4; teams the first 2; `er` reads `Energy Regen: <target>` ending in one period; `meta` is `<element>, <weapon>, <rarity>★ <role, first letter lower>`, or `…, role not announced yet` for "Unannounced"; the tier from `buildTierModel()` (not the stale `tier_badge`); `art` is `fullRender` unless its largest file is shared with another slug. `PullInfo` comes from `castRuns`, `lastRuns(RERUN_DATA, knownRuns())`, the resonator pick-one banners whose pool names this Resonator (matched with `getCharacterByName`), and `V4_PHASES` only while `leakNext(nextVersion, nextVersionPending)` is set. `sources` reads `Data current as of version <game_version>. Sources: ` and the record's https sources, one link per host (label: the host without "www."), joined by `andList`.
- [ ] **Step 4:** Run `npx vitest run tests/resonator-page.test.ts`. Expected: PASS.
- [ ] **Step 5:** `npm run verify`. Expected: PASS. Commit `feat(characters): Resonator model, glance and banner line`.

### Task 5: The Resonator page

**Files:**
- Create: `components/characters/ResonatorPage.tsx` (client), `app/characters/[slug]/resonator-select.css`
- Modify: `app/characters/[slug]/page.tsx` (rewrite; it also imports `../../guide-select.css`), `components/guide/FaceTile.tsx` (`current`)
- Delete: `app/characters/[slug]/detail.css`, `components/ObsidianSequences.tsx`, `components/PlainWordsBox.tsx`, `components/CharMorph.tsx` and its CSS (grep first; keep anything another page imports)
- Test: `tests/resonator-page.test.ts`

**Interfaces:**
- Consumes: `resonatorProps`, `bannerLine`, `pullBadge` (Task 4); `useScrollSpy` and the `.gd-chips-bar`, `.gd-chip` and `.gd-face` styles (plan 5); `RichText`.
- Produces: `RP_SECTIONS: { id: string; chip: string; title: string; aliases: string[] }[]` exported from `lib/resonator-page.ts`; `FaceTile({ face, current }: { face: Face; current?: boolean })`.

- [ ] **Step 1: Failing test:** `RP_SECTIONS` is, as `[id, chip, title, aliases]`: `build` "Build" "Build" `["plain-words"]`; `teams` "Teams" "Best teams" `[]`; `chain` "Chain" "Sequences" `["resonance-chain"]`; `farming` "Farming" "Farming" `[]`; `pull` "Pull" "Should you pull?" `["pull-verdict"]`. `farming` is one of the ids, since `prefarmHref` links to `#farming` (`data/prefarm.json` is empty between versions, so don't loop over it).
- [ ] **Step 2:** Run `npx vitest run tests/resonator-page.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Metadata keeps the old titles' facts without dashes: `${name} build: best weapons, Echoes and teams`, or `${name}: ${element} ${weapon}, unreleased` for Anna and Lucielle; descriptions likewise; canonical `/characters/<slug>`. `generateStaticParams` and `dynamicParams = false` stay; an unknown slug calls `notFound()`.
  - The page renders `<style>{`:root{--band:${color}}`}</style>` so the phone band takes the element colour before JavaScript, and unmounts it on leaving.
  - Header on the element colour, black text. A 340px box, `overflow: hidden`: the art at `right: -132px; top: 30px; height: 690px` (`sizes="(min-width: 1024px) 480px, 380px"`), or with no art the face crop in a 176px square at `right: 16px; top: 80px` (3px black border, radius 28px). The art enters over 560ms from 36px right and transparent, after 120ms. Bottom-left at 16px and 14px: the badge pill (black, 900 13px) when `pullBadge` gives one, the h1 at `size.phone` px (line-height 0.95, a ring of 8 text-shadows at 2.5px and 2px in the element colour), then the tier pill (black, a link to `tier.href`) and the meta pill (white, black border).
  - Under it the glance `dl` (2.5px black top rule; rows `92px 1fr`, 2px black rules between; dt 900 14px; value 900 16px; sub 700 13px, two lines at most) or the `thin` note (700 15px).
  - The chips bar (`.gd-chips-bar`, the five `RP_SECTIONS` chips through `useScrollSpy`), then the sections, each h2 preceded by its alias spans:
    - Build: "Weapons, best first" (numbered rows: name 900 16px, a "5★" outline pill, a "Signature" pill in the element colour, the note 14px); "Echo sets" (name, linked when `href`, with the pieces pill, then the line; `echoNote` after); "Main stats" with "Cost layout <layout>" in the element colour (`72px 1fr` rows); "Substats, best first" (numbered pills); the `er` note with a 4px left rule in the element colour. Thin: "No build until launch."
    - Best teams: each team's name (h3, 17px) and three `FaceTile`s, the page's own Resonator marked `current` (`aria-current="page"`). None: "No teams until launch."
    - Sequences: the note (left rule in the element colour), then each stop (`48px 1fr`: the stop in the display face at 22px; the tag 900 15px; the why 14px). None: "No sequence advice until launch."
    - Farming: each head with its sub in the element colour, then rows of name and where (left) and quantity (display face, right). None: "The farming list isn’t written yet."
    - Should you pull?: the label (display 21px, element colour), the verdict text, the banner line (left white rule) when not empty, and an "Open Banners" link to `/banners` (white pill, 900 15px).
  - The footer: `sources` through `RichText`, under a 1.5px grey rule.
  - The badge and banner line use `useNow(60_000)` seeded by `buildNow`.
- [ ] **Step 4:** Run `npx vitest run tests/resonator-page.test.ts`, then `npm run verify` and `npm run build`. Expected: PASS, 97 pages.
- [ ] **Step 5: Check in the browser** at 390 x 844: `/characters/hsin` (art, four glance lines, chips light as you scroll, Suoming's tile opens his page and the back pill reads "Hsin"); `/characters/anna` (face square, the thin note, the four "until launch" lines); `/characters/aero-rover` (face square, full build); `/characters/camellya#farming` and `#resonance-chain` land under the chips. Screenshot Hsin and Anna.
- [ ] **Step 6:** Commit `feat(characters): a page per Resonator with the build at a glance`.

### Task 6: Desktop, split screen

**Files:**
- Modify: `app/characters/roster-select.css`, `app/characters/[slug]/resonator-select.css`, `components/characters/CharactersPage.tsx` (the tier index), `components/characters/ResonatorPage.tsx` (the left-half back pill)

**Interfaces:**
- Consumes: the markup of Tasks 2 and 5; `useTrail` and `BackPill` from `components/shell/`.

- [ ] **Step 1: Implement Characters from 1024px** (desktop board lines 354–407): two equal columns under the bar. Left, sticky, `padding: 40px 40px 32px`, on `var(--el)`: the h1 at 84px, the sub at 18px (max-width 480px), the chips (14px, `6px 12px`), and at the bottom (`margin-top: auto`) a `nav` labelled "Jump to a tier" with a 2.5px black top rule, one link per visible tier to `#tier-<id>` (`68px 1fr auto`: tier at 26px, label 900 16px, count 700 14px; 2px black rules between). The tier index is hidden under 1024px. Right: 6 faces per row, `gap: 16px 10px`, `padding: 0 28px`; tier headings stick at `top: var(--bar-h)` with `padding: 22px 28px 10px` and the tier at 28px.
- [ ] **Step 2: Implement the Resonator page from 1024px** (lines 409–470): left half sticky on the element colour, `overflow: clip`: the art at `right: -150px; top: 20px; height: 860px`, or the face at 250px (`right: 56px; top: 236px`, radius 34px); the back pill at `left: 32px; top: 24px` (it shows only here: the phone bar has its own); the name block at `left: 32px; top: 92px` with the h1 at `size.desk` px and 14px pills; the glance in a black card at `left: 32px; bottom: 32px`, 384px wide, radius 20px, `padding: 4px 18px`, its dt in the element colour and subs grey. The thin note sits in the same card. Right half: the chips bar sticky at the bar with `padding: 12px 32px`, sections at `30px 32px 0` with 24px headings, and Echo sets beside Main stats in two columns (`gap: 24px`).
- [ ] **Step 3: Hover** (only `@media (hover: hover)`): a face's image scales to 1.07 over 260ms; a tier index row turns black with white text over 160ms. Nothing else moves. Reduced motion turns both off.
- [ ] **Step 4:** `npm run verify` and `npm run build`. Expected: PASS.
- [ ] **Step 5: Check in the browser** at 1280 x 800: on `/characters` the left half holds while the faces scroll and a tier link scrolls its heading under the bar; on `/characters/hsin` the art and glance hold while the sections scroll and the chips stick at the top of the right half; at 1023px both stack like the phone. Screenshot both at 1280.
- [ ] **Step 6:** Commit `feat(characters): split screen from 1024px`.
