# Option A, plan 1: Shell and Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the site's navigation and home page with Option A: a dock (phone) or top bar
(desktop), a full-screen pause menu with search, a colour wipe between pages and a back pill on
every page, plus the character-select Home and the data it reads.

**Architecture:** Pure logic lives in small `lib/` modules (news, hero, quests, nav, trail,
menu) with Vitest tests. Server pages read `data/*.json` through `lib/data.ts` and pass plain
props; client components in `components/shell/` and `components/home/` own swipe, storage and
motion. Two new stylesheets carry the tokens and layouts. The site stays a static export.

**Tech Stack:** Next.js 16.4.6 (App Router, `output: "export"`), React 19.3.1, TypeScript
5.9.3, Vitest 4.1.12, `next/font/google`.

**Spec:** `docs/superpowers/specs/2026-11-30-new-direction-design.md`, parts "Round 3" to
"part 8". Roadmap: `docs/superpowers/plans/2026-11-30-option-a-roadmap.md`. Visual reference:
`docs/superpowers/prototype/phone.dc.html` and `desktop.dc.html` (copy CSS values, sizes and
copy text from these; their `/_blob/...` images stand for `public/images/renders/` and
`public/images/chars/`).

## Global Constraints

- Work on `feat/option-a`. Never commit to `main`. No PR until Tom says so.
- Display type: Dela Gothic One. Body type: Zen Kaku Gothic New, weights 400, 500, 700, 900.
- Element colours: Spectro `#ffd23d`, Aero `#4fe3ad`, Glacio `#8fd4ff`, Havoc `#ff7eb3`,
  Fusion `#ff9a5c`, Electro `#c9a8ff`. Ink `#000000`, paper `#ffffff`.
- "The character section keeps her element colour. Everything below is black with white
  outlines. Her colour becomes the page accent."
- Never: art dimmed under text, boxed digit countdowns, stat-tile rows, all-caps eyebrow labels,
  wrapping rows of tab pills, navy with a neon accent, glow, glassmorphism, popovers over
  content, heavy shadows, padded cards, cursor glow, stepped pixel corners, corner brackets.
- Text never uses ` · `, ` — ` or `→` as separators. Sentence case everywhere.
- Days count in server time, UTC+8 (`SERVER_TIME_ZONE` in `lib/dates.ts`). Every timestamp in
  data carries an offset. Live or ended comes from dates, never from a `status` field.
- Client components import `lib/dates.ts`, never `lib/data.ts`. Nav entries live only in
  `lib/nav.ts`. (Both are ARCHITECTURE.md rules.)
- Reduced motion: nothing animates. Pages and the menu swap at once.
- The search box text is 16px.
- Storage keys: `localStorage` `wuwa-today-hero` and `wuwa-today-quests-<version>`;
  `sessionStorage` `wuwa-today-trail` and `wuwa-today-home-y`. Every read survives a missing,
  malformed or blocked store and falls back to the default.
- Images come only from `public/`. No new downloads.
- Before writing Next.js code, read the matching guide in `node_modules/next/dist/docs/`
  (AGENTS.md).
- Every task ends with `npm run verify` and `npm run build` passing.

Changes from the spec's build notes (my calls, flagged for Tom):

- The colour wipe is a curtain element animated with the Web Animations API, not the View
  Transitions API. The wipe must hold the new page's name on screen while the route loads, and
  a view transition can't keep an element between the old page and the new one. Fallback and
  reduced motion behave as the spec says.
- The hero memory saves the banner id (`"3.8-phase-1"`) as its phase, not a phase number. The
  numbered phase history arrives with Banners (plan 3); the behaviour is the same.
- An event's guide link is its existing `href`, which `checkEvents` already checks. No new
  `guide` field.

## Review Focus

1. Saved data that is stale or broken: a hero pick from an older phase, ticks that aren't a JSON
   array, storage that throws in a private window. Expected: defaults, no crash. Tests in Task 5
   and Task 6.
2. Built before a boundary, visited after: the static build ran Dec 2, Phase 2 opened Dec 3 at
   10:00. Expected: the hero, quest log and claim total follow the visitor's clock. Tests in
   Task 5 and Task 6 pass `now` later than the build.
3. Phone widths: 320px (labels collapse under 380px), Tom's 669px (dock stops at 440px and
   centres) and the 1024px switch to split screen. Checked in Task 8 and Task 13.
4. No JavaScript, or reduced motion: every dock slot is a real link and Menu falls back to the
   footer's page index. Checked in Task 10.
5. A hero character with no render, no `pull_verdict.short` or no team: the face square shows,
   the Pull line and Best with hide. Test in Task 5.

---

### Task 1: Branch and baseline

**Files:**
- Copy: `docs/superpowers/` from `design/tide-chart` (spec, Muse prompt, plans, prototype)

- [ ] **Step 1: Check the prerequisites**

Run: `gh pr view 5 --json state -q .state; gh pr view 6 --json state -q .state`
Expected: `MERGED` twice. PR #5 holds the Vitest harness and `scripts/data-rules.mjs`; PR #6
moves Phase 2 to Dec 3, 10:00. If either is still open, stop and tell Tom.

- [ ] **Step 2: Cut the branch and bring the docs**

```bash
git fetch origin
git switch -c feat/option-a origin/main
git checkout design/tide-chart -- docs/superpowers
```

- [ ] **Step 3: Baseline**

Run: `npm ci && npm run verify && npm run build`
Expected: data check, typecheck, lint and tests pass; build exports.

- [ ] **Step 4: Commit**

```bash
git add docs/superpowers
git commit -m "docs: bring the Option A spec, plans and prototype onto the build branch"
```

---

### Task 2: News data and its check

**Files:**
- Create: `data/news.json`, `lib/news.ts`, `tests/news.test.ts`
- Modify: `scripts/data-rules.mjs`, `scripts/check-data.mjs`, `tests/data-rules.test.ts`,
  `lib/data.ts`

**Interfaces:**
- Produces (client-safe, no `lib/data.ts` import):

```ts
// lib/news.ts
export type NewsKind = "notice" | "leak" | "code" | "reveal";
export type NewsTag = "Official" | "Datamined" | "In-game lore" | "Repeated leak" | "Single leak" | "Speculation";
export interface NewsItem {
  id: string; kind: NewsKind; tag: NewsTag; publishedAt: string; timeKnown: boolean;
  headline: string; body: string; spoiler: boolean; sources: { name: string; url: string }[];
  characters?: string[]; link?: string; code?: string; rewards?: string;
  expiresAt?: string | null; correction?: string;
}
export const NEWS_TAGS: Record<NewsTag, { bars: 1 | 2 | 4 | 5; look: "filled" | "outlined" | "grey" | "dashed" }>;
export function newestFirst(items: readonly NewsItem[]): NewsItem[];
export function agoLabel(item: Pick<NewsItem, "publishedAt" | "timeKnown">, now: number): string;
```

```js
// scripts/data-rules.mjs
export function checkNews(file, r) // file = { _meta, items }
```

- `lib/data.ts` gains `export const news: NewsItem[]` (from `data/news.json`, newest first).

- [ ] **Step 1: Write the failing tests**

`tests/data-rules.test.ts`, `describe("checkNews")`, built from one valid item and mutations
of it. Each case asserts `r.errors` has exactly one entry containing the quoted words:

| Case | Error contains |
|---|---|
| valid item | no errors |
| no `headline` | `headline` |
| `kind: "rumour"` | `unknown kind` |
| `tag: "Hearsay"` | `unknown tag` |
| `publishedAt: "2026-11-27T12:00:00"` | `needs a UTC offset` |
| source url `ftp://x.y` | `http` |
| 61-character headline | `61 characters` |
| 321-character body | `321 characters` |
| two items with one `id` | `duplicate id` |
| `kind: "notice"` with `tag: "Single leak"` | `must be Official` |
| `kind: "code"` without `code` | `code` |
| `sources: []` | `source` |

`tests/news.test.ts`, with `now = Date.parse("2026-11-30T21:00:00+08:00")`:

```ts
expect(agoLabel({ publishedAt: "2026-11-30T12:00:00+08:00", timeKnown: false }, now)).toBe("Today");
expect(agoLabel({ publishedAt: "2026-11-29T12:00:00+08:00", timeKnown: false }, now)).toBe("Yesterday");
expect(agoLabel({ publishedAt: "2026-11-27T12:00:00+08:00", timeKnown: false }, now)).toBe("3 days ago");
expect(agoLabel({ publishedAt: "2026-11-30T16:00:00+08:00", timeKnown: true }, now)).toBe("5h ago");
// server days, not 24-hour spans:
const late = Date.parse("2026-12-01T00:30:00+08:00");
expect(agoLabel({ publishedAt: "2026-11-30T23:00:00+08:00", timeKnown: false }, late)).toBe("Yesterday");
expect(agoLabel({ publishedAt: "2026-11-30T23:00:00+08:00", timeKnown: true }, late)).toBe("1h ago");
// newestFirst sorts by publishedAt, ties keep file order
expect(newestFirst(items).map((i) => i.id)).toEqual([...]);
// NEWS_TAGS matches the spec
expect(NEWS_TAGS["Repeated leak"]).toEqual({ bars: 4, look: "outlined" });
```

Also one test that loads the real `data/news.json` through `collect()` (the existing pattern in
`tests/data-rules.test.ts`) and expects no `news.json` errors.

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/news.test.ts tests/data-rules.test.ts`
Expected: FAIL, `checkNews` and `lib/news` not found.

- [ ] **Step 3: Implement `checkNews` and `lib/news.ts`, seed the data**

- `checkNews` follows `checkEvents`' style (`r.err("news.json <id>", ...)`), reuses `isDate`,
  `notDate` and `isHttpUrl`. Limits: headline 60, body 320. Code items need `code`, `rewards`
  and an `expiresAt` key (a date or `null`). Notices, codes and reveals must be `Official`.
- Call it from `collect()` in `scripts/check-data.mjs`: `checkNews(readJson("data/news.json"), r)`.
- `NEWS_TAGS`: Official, Datamined and In-game lore `{5, filled}`; Repeated leak `{4, outlined}`;
  Single leak `{2, grey}`; Speculation `{1, dashed}`.
- `agoLabel`: under a day old and `timeKnown` shows hours (`"5h ago"`, `"1h ago"`, under an hour
  `"Just now"`); otherwise compare server days (`formatServerDay`-style day keys in UTC+8):
  same day `Today`, one day `Yesterday`, then `N days ago`.
- `data/news.json`: `{ "_meta": { "updatedAt": "<now>+08:00" }, "items": [...] }` with the 12
  items from the prototype's `news()` (phone.dc.html, around line 1319), in Muse's field format
  (`docs/superpowers/specs/2026-11-30-muse-news-prompt.md`): `timeKnown: false`, `publishedAt`
  at 12:00 server time on the item's date, the prototype's sources and links.

- [ ] **Step 4: Run them and see them pass**

Run: `npx vitest run tests/news.test.ts tests/data-rules.test.ts && npm run check`
Expected: PASS, and the data check prints no news errors.

- [ ] **Step 5: Commit**

```bash
git add data/news.json lib/news.ts lib/data.ts scripts tests
git commit -m "feat(news): news.json with a check rule, tags and time labels"
```

---

### Task 3: Quest fields on events, short pull verdicts

**Files:**
- Modify: `data/events.json`, `lib/data.ts` (`GameEvent`), `lib/character-schema.ts`
  (`pull_verdict.short?: string`), `scripts/data-rules.mjs` (`checkEvents`, `checkCharacters`),
  `scripts/check-data.mjs`, `tests/data-rules.test.ts`
- Modify: `data/characters/{lily,sigrika,qiuyuan,yangyang-xuanling,suisui,hiyuki}.json`

**Interfaces:**
- Produces: `GameEvent` gains `astrite?: number | null` and
  `quest?: { reward: string; more: string; todo: string }`. Quest-log events are exactly the
  events with `quest`.
- Produces: character `pull_verdict.short?: string`.

- [ ] **Step 1: Write the failing tests** in `tests/data-rules.test.ts`

| Case | Result |
|---|---|
| event with `quest` and `astrite: 400` | no errors |
| event with `quest` and no `astrite` key | error contains `needs astrite` |
| `astrite: 12.5` or `astrite: -1` | error contains `whole number` |
| `quest.reward` 17 characters | error contains `reward` and `16` |
| `quest.more` 25 characters | error contains `more` and `24` |
| `quest.todo` empty or 141 characters | error contains `todo` |
| `pull_verdict.short` 56 characters | error contains `55 at most` |
| 5★ on a live banner without `short` | warning (not error) contains `short verdict` |

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/data-rules.test.ts`
Expected: FAIL on the new cases.

- [ ] **Step 3: Implement the rules and fill the data**

- `checkCharacters` takes `ctx.liveBannerIds` (banner ids whose `endsAt` is after now, worked
  out in `collect()`) for the warning.
- Ten events get `quest` and `astrite`. Values, from the prototype's `quests()` (phone.dc.html,
  line 1233):

| id | astrite | reward | more |
|---|---|---|---|
| `lahai-roi-blocks-turnabout` | 400 | 400 Astrite | plus materials |
| `bountiful-crescendo-3-8` | null | 2× drops | on leveling materials |
| `ascendant-aces-3-8` | null | 20 Astrite | per trial |
| `gifts-of-bygone-dreams` | null | Free Tides | for daily logins |
| `second-coming-solaris-unwritten-dreams` | 1200 | 1,200 Astrite | across the event |
| `endstate-matrix-adversity-vanguard` | 400 | 400 Astrite | this phase |
| `dreamfield-odyssey` | 300 | 300 Astrite | and a title |
| `whither-the-wind` | 300 | 300 Astrite | for daily logins |
| `lollo-campaign-groundwork` | 400 | 400 Astrite | and 5 Lustrous Tides |
| `chord-cleansing-3-8` | null | 2× Echo drops | and Echo materials |

- `todo` is the event's `desc` in the prototype's `questInfo()` (phone.dc.html line 1248).

- `pull_verdict.short` for the six hero characters, from the prototype:
  - lily: `If you run Unison or Echo Skill teams, or need a healer`
  - sigrika: `If you own Qiuyuan or pull him this phase`
  - qiuyuan: `Only if you own an Echo Skill carry like Sigrika`
  - yangyang-xuanling: `If you want a top-tier Havoc DPS`
  - suisui: `If you run status carries like Hsin or Hiyuki`
  - hiyuki: `If you want a top-tier Glacio DPS`

- [ ] **Step 4: Run them and see them pass**

Run: `npx vitest run tests/data-rules.test.ts && npm run check`
Expected: PASS, no errors, no short-verdict warnings.

- [ ] **Step 5: Commit**

```bash
git add data lib scripts tests
git commit -m "feat(data): quest fields on events and short pull verdicts for the banner cast"
```

---

### Task 4: Tokens, fonts and element colours

**Files:**
- Create: `app/select.css`, `tests/elements.test.ts`
- Modify: `app/layout.tsx` (fonts, stylesheet, `themeColor`), `lib/elements.ts`

**Interfaces:**
- Produces CSS custom properties on `:root`: `--ink`, `--paper`, `--el` (current character
  colour, default Spectro), `--font-display`, `--font-body`, `--bar-h: 64px`.
- Produces font variables `--font-dela` and `--font-zen` on `<html>`.

- [ ] **Step 1: Write the failing test**

```ts
expect(elementColor("Spectro")).toBe("#ffd23d");
expect(elementColor("Havoc")).toBe("#ff7eb3");
expect(elementColor("Electro")).toBe("#c9a8ff");
expect(elementColor("Rover")).toBe(ELEMENT_FALLBACK);
```

- [ ] **Step 2: Run it and see it fail**

Run: `npx vitest run tests/elements.test.ts`
Expected: FAIL, Spectro is `#f0d46a`.

- [ ] **Step 3: Implement**

- `ELEMENT_COLORS` takes the six Global Constraints values.
- Layout loads `Dela_Gothic_One` (weight 400) and `Zen_Kaku_Gothic_New` (400, 500, 700, 900)
  from `next/font/google` with `display: "swap"`, alongside the existing three fonts (old pages
  still use them until plan 7). `themeColor` becomes `#000000`.
- `app/select.css`, imported last: the tokens above, `body { background: var(--ink); color:
  var(--paper); font-family: var(--font-body); }`, a `.sr-only` helper, and the greys the
  prototype uses (copy them from phone.dc.html's `<style>`).

- [ ] **Step 4: Run it and see it pass, then build**

Run: `npx vitest run tests/elements.test.ts && npm run verify && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/select.css app/layout.tsx lib/elements.ts tests/elements.test.ts
git commit -m "feat(theme): Option A fonts, tokens and element colours"
```

---

### Task 5: Hero cast and memory

**Files:**
- Create: `lib/hero.ts` (client-safe), `lib/hero-data.ts` (server), `tests/hero.test.ts`
- Modify: `data/renders.json` (a `hero` block for the six), `lib/renders.ts` (type),
  `scripts/data-rules.mjs` (`checkRenders` checks `hero` numbers), `tests/data-rules.test.ts`

**Interfaces:**
- Produces:

```ts
// lib/hero.ts
export const HERO_KEY = "wuwa-today-hero";
export interface HeroPhase { id: string; label: string; startsAt: string; endsAt: string }
export interface HeroArt { src: string; srcSet: string; x: number; y: number; w: number; tx: number; ty: number; tw: number }
export interface HeroChar {
  name: string;            // short display name: "Xuanling"
  slug: string;            // "yangyang-xuanling"
  meta: string;            // "Yangyang: Xuanling, Havoc, Sword"
  element: string; color: string; phaseId: string; isNew: boolean;
  tier: string | null; pullShort: string | null;
  mates: { slug: string; name: string }[];   // at most 2
  art: HeroArt | null; face: string;          // face = "/images/chars/<slug>.webp"
}
export function livePhaseIndex(phases: readonly HeroPhase[], now: number): number;
export function defaultPick(cast: readonly HeroChar[], phases: readonly HeroPhase[], now: number): number;
export function readPick(raw: string | null, cast: readonly HeroChar[], phases: readonly HeroPhase[], now: number): number;
export function serializePick(name: string, phaseId: string): string;

// lib/hero-data.ts
export function toHeroChar(bannerChar: GameCharacter, phaseId: string, record: CharacterRecordLoose | undefined, render: FullRender | null): HeroChar;
export function buildHero(): { phases: HeroPhase[]; cast: HeroChar[] };
```

- `buildHero` takes the current version's banners (`bannerMeta.version`, banner ids starting
  with `"<version>-"`) in start order, and each one's 5★ characters in banner order.
- `renders.json` entries gain `"hero": { "x", "y", "w", "tx", "ty", "tw" }`, numbers in px at
  the 390px design width, copied from the prototype's hero list (phone.dc.html line 1694 to
  1699: `x`, `y`, `w`, `tx`, `ty`, `tiw`). Without a `hero` block, `toHeroChar` uses
  `w = 620`, `x = round(195 - focusX * 620)`, `y = 50`, `tw = 160`, `tx = -60`, `ty = 0`.

- [ ] **Step 1: Write the failing tests**

```ts
const at = (s: string) => Date.parse(s);
const { phases, cast } = buildHero();
expect(cast.map((c) => c.name)).toEqual(["Lily", "Sigrika", "Qiuyuan", "Xuanling", "Suisui", "Hiyuki"]);
expect(cast[0].mates.map((m) => m.slug)).toEqual(["hsin", "suoming"]);
expect(cast[0].tier).toBe("SS");
expect(cast[3]).toMatchObject({ slug: "yangyang-xuanling", color: "#ff7eb3", phaseId: "3.8-phase-2" });

expect(defaultPick(cast, phases, at("2026-11-30T21:00:00+08:00"))).toBe(0);
expect(defaultPick(cast, phases, at("2026-12-03T09:58:00+08:00"))).toBe(0);
expect(defaultPick(cast, phases, at("2026-12-03T10:00:00+08:00"))).toBe(3);
expect(defaultPick(cast, phases, at("2026-12-04T12:00:00+08:00"))).toBe(3);

const saved = serializePick("Hiyuki", "3.8-phase-1");
expect(readPick(saved, cast, phases, at("2026-11-30T21:00:00+08:00"))).toBe(5);
expect(readPick(saved, cast, phases, at("2026-12-04T12:00:00+08:00"))).toBe(3);   // older phase: ignored
expect(readPick("not json", cast, phases, at("2026-11-30T21:00:00+08:00"))).toBe(0);
expect(readPick('{"name":"Nobody","phase":"3.8-phase-1"}', cast, phases, at("2026-11-30T21:00:00+08:00"))).toBe(0);
expect(readPick(null, cast, phases, at("2026-11-30T21:00:00+08:00"))).toBe(0);

// Review focus 5: missing render, verdict and team
const bare = toHeroChar({ name: "Test", element: "Aero", rarity: 5, isNew: true, status: "new", weaponType: "Sword" } as GameCharacter, "3.8-phase-1", undefined, null);
expect(bare).toMatchObject({ art: null, pullShort: null, tier: null, mates: [], face: "/images/chars/test.webp" });
```

Plus a `checkRenders` case: `hero.w: "660"` gives an error containing `hero`.

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/hero.test.ts`
Expected: FAIL, modules not found.

- [ ] **Step 3: Implement** `lib/hero.ts`, `lib/hero-data.ts`, the render type, the rule and
  the six `hero` blocks.

`livePhaseIndex`: the phase whose window holds `now`; before the first, 0; after the last, the
last; in a gap between two phases, the later one.

- [ ] **Step 4: Run them and see them pass**

Run: `npx vitest run tests/hero.test.ts tests/data-rules.test.ts && npm run check`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/hero.ts lib/hero-data.ts lib/renders.ts data/renders.json scripts tests
git commit -m "feat(home): hero cast from the banners, with a remembered pick per phase"
```

---

### Task 6: Quest log logic

**Files:**
- Create: `lib/quests.ts` (client-safe), `tests/quests.test.ts`
- Modify: `lib/data.ts` (`questEvents()`)

**Interfaces:**
- Produces:

```ts
// lib/quests.ts
export interface QuestEvent {
  id: string; name: string; startsAt: string; endsAt: string | null; astrite: number | null;
  reward: string; more: string; todo: string; href?: string; hrefLabel?: string;
}
export const questKey: (version: string) => string;          // "wuwa-today-quests-3.8"
export function parseTicks(raw: string | null): Set<string>; // JSON array of event ids
export function serializeTicks(ticks: ReadonlySet<string>): string; // sorted JSON array
export function questLog(events: readonly QuestEvent[], now: number): { live: QuestEvent[]; upcoming: QuestEvent[]; ended: QuestEvent[] };
export function stillToClaim(live: readonly QuestEvent[], ticks: ReadonlySet<string>): number;
export function unlocking(upcoming: readonly QuestEvent[]): { astrite: number; from: string | null };

// lib/data.ts
export function questEvents(): QuestEvent[]; // events with `quest`, in file order
```

- [ ] **Step 1: Write the failing tests**

```ts
const q = questEvents();
const nov30 = questLog(q, Date.parse("2026-11-30T21:00:00+08:00"));
expect(nov30.live.map((e) => e.id)).toEqual(expect.arrayContaining(["lahai-roi-blocks-turnabout", "second-coming-solaris-unwritten-dreams", "endstate-matrix-adversity-vanguard"]));
expect(nov30.upcoming.map((e) => e.id)).toEqual(expect.arrayContaining(["dreamfield-odyssey", "lollo-campaign-groundwork", "whither-the-wind", "chord-cleansing-3-8"]));
expect(stillToClaim(nov30.live, new Set())).toBe(2000);
expect(stillToClaim(nov30.live, new Set(["lahai-roi-blocks-turnabout"]))).toBe(1600);
expect(unlocking(nov30.upcoming)).toEqual({ astrite: 1000, from: "2026-12-03T10:00:00+08:00" });

// Review focus 2: visited after a boundary the build didn't see
const dec3 = questLog(q, Date.parse("2026-12-03T05:00:00+08:00"));
expect(dec3.ended.map((e) => e.id)).toContain("lahai-roi-blocks-turnabout");
expect(stillToClaim(dec3.live, new Set())).toBe(1600);

// Review focus 1: broken storage
expect(parseTicks('["a","b"]')).toEqual(new Set(["a", "b"]));
expect(parseTicks('[1,"a"]')).toEqual(new Set(["a"]));
expect(parseTicks('{"a":1}')).toEqual(new Set());
expect(parseTicks("oops")).toEqual(new Set());
expect(parseTicks(null)).toEqual(new Set());
expect(questKey("3.8")).toBe("wuwa-today-quests-3.8");
```

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/quests.test.ts`
Expected: FAIL, modules not found.

- [ ] **Step 3: Implement** `lib/quests.ts` and `questEvents()`. An event with `endsAt: null`
  is live once started and never ends.

- [ ] **Step 4: Run them and see them pass**

Run: `npx vitest run tests/quests.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/quests.ts lib/data.ts tests/quests.test.ts
git commit -m "feat(home): quest log grouping, ticks and the still-to-claim total"
```

---

### Task 7: Nav model, back trail and a plain News page

**Files:**
- Modify: `lib/nav.ts`
- Create: `lib/trail.ts`, `tests/nav.test.ts`, `tests/trail.test.ts`, `app/news/page.tsx`

**Interfaces:**
- Produces:

```ts
// lib/nav.ts
export type DockIcon = "home" | "banners" | "events" | "news" | "characters";
export interface NavItem { href: string; label: string; short?: string; group: NavGroup; hint: string; dock?: DockIcon }
export const DOCK: NavItem[];                                  // Home, Banners, Events, News, Characters
export function dockSlot(pathname: string): string;            // a DOCK href, or "menu"
export function navLabel(item: NavItem, version: string): string; // fills "%v"

// lib/trail.ts
export const TRAIL_KEY = "wuwa-today-trail";
export interface TrailEntry { href: string; label: string; scrollY: number }
export function parseTrail(raw: string | null): TrailEntry[];
export function onNavigate(trail: readonly TrailEntry[], from: TrailEntry, to: string): TrailEntry[];
export function backFor(trail: readonly TrailEntry[]): TrailEntry; // last entry, or Home at 0
export function popTrail(trail: readonly TrailEntry[]): TrailEntry[];
```

- NAV_ITEMS changes: `/` is `Home`; `/version` is `"Version %v"`; `/outfits` is `Outfits`; a
  News entry `{ href: "/news", label: "News", group: "Live", hint: "Official notices, leaks,
  codes and reveals", dock: "news" }`; `dock` set on Home, Banners, Events, News, Characters.

- [ ] **Step 1: Write the failing tests**

```ts
expect(DOCK.map((d) => d.label)).toEqual(["Home", "Banners", "Events", "News", "Characters"]);
expect(dockSlot("/")).toBe("/");
expect(dockSlot("/news")).toBe("/news");
expect(dockSlot("/characters/hsin")).toBe("/characters");
expect(dockSlot("/leaks")).toBe("menu");
expect(dockSlot("/endstate-matrix")).toBe("menu");
expect(navLabel(NAV_ITEMS.find((i) => i.href === "/version")!, "3.8")).toBe("Version 3.8");

// The spec's walk: Events, into the Matrix guide, into Hsin from a team row
let t = onNavigate([], { href: "/events", label: "Events", scrollY: 900 }, "/endstate-matrix");
t = onNavigate(t, { href: "/endstate-matrix", label: "Endstate Matrix", scrollY: 1400 }, "/characters/hsin");
expect(backFor(t)).toEqual({ href: "/endstate-matrix", label: "Endstate Matrix", scrollY: 1400 });
expect(backFor(popTrail(t)).label).toBe("Events");
expect(onNavigate(t, { href: "/characters/hsin", label: "Hsin", scrollY: 0 }, "/banners")).toEqual([]); // dock tab clears
expect(backFor([])).toEqual({ href: "/", label: "Home", scrollY: 0 });            // arrived from outside
expect(parseTrail("nope")).toEqual([]);
expect(onNavigate(Array(10).fill({ href: "/a", label: "A", scrollY: 0 }), { href: "/b", label: "B", scrollY: 0 }, "/c")).toHaveLength(10); // capped
```

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/nav.test.ts tests/trail.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement** the nav changes, `lib/trail.ts`, and `app/news/page.tsx`: a server
  page titled "News" that lists `news` newest first (headline, tag word, `agoLabel` at
  `BUILD_NOW`). Task 12 swaps the rows for the real ones; plan 2 builds the full page.

- [ ] **Step 4: Run them and see them pass**

Run: `npm run verify && npm run build`
Expected: PASS, including the existing links test with `/news` now in NAV_ITEMS.

- [ ] **Step 5: Commit**

```bash
git add lib/nav.ts lib/trail.ts app/news tests
git commit -m "feat(nav): dock pages, News, version label and the back trail"
```

---

### Task 8: Dock, top bar and back pill

**Files:**
- Create: `components/shell/Dock.tsx`, `components/shell/DockIcons.tsx`,
  `components/shell/TopBar.tsx`, `components/shell/BackPill.tsx`, `components/shell/useTrail.ts`
- Modify: `app/select.css`

**Interfaces:**
- Consumes: `DOCK`, `dockSlot`, `NAV_ITEMS`, `navLabel` (Task 7); `TRAIL_KEY`, `onNavigate`,
  `backFor`, `popTrail`, `parseTrail` (Task 7); `nextDailyReset` (`lib/dates.ts`).
- Produces: `<Dock onMenu={() => void} menuOpen={boolean} />`,
  `<TopBar onMenu onSearch version />`, `useTrail(): { back: TrailEntry; goBack(): void }`.

- [ ] **Step 1: Build the phone dock** (under 1024px)

Fixed to the bottom, a white pill, slots share the width, `max-width: 440px` and centred,
bottom padding `env(safe-area-inset-bottom)`. Each slot is a `<Link>` with an icon and a word;
the current slot (`dockSlot(pathname)`) is black with white text and `aria-current="page"`.
Under 380px, slots you're not on show the icon only and keep the word in `.sr-only`. Menu is
`<a href="#site-index" aria-haspopup="dialog">` that calls `onMenu` when JS runs. Tapping the
current slot scrolls to the top (smooth unless reduced motion). Sizes and icons: the
prototype's dock and `ICON` map (phone.dc.html line 1776).

- [ ] **Step 2: Build the phone top bar and back pill**

64px bar with the WuWa Today pill (links to `/`) on dock pages and the back pill everywhere else
(`backFor(trail).label`, tapping walks back one step and restores `scrollY`). The bar slides
away on scroll down and back on scroll up, as the prototype's `barY` does.

- [ ] **Step 3: Build the desktop top bar** (1024px and up)

The same items as a 64px black bar: logo pill (W on `--el`), a white pill holding the five pages
and Menu, a search pill "Search pages and Resonators" with a "Ctrl K" chip ("⌘K" on Mac), and
the daily reset chip. Hover is `box-shadow: inset 0 0 0 2px #000000` on pills only. Copy the
desktop board's header markup and `desk.css` hover rules.

- [ ] **Step 4: Check it in the browser**

Run the dev server (`.claude/launch.json`), then at 320, 390, 669 and 1280 wide check:
the current slot is black; at 320 only the current slot has a word; at 669 the dock is 440px
and centred; at 1280 the top bar replaces the dock; Tab reaches every slot with a visible focus
ring. Screenshot each width.

- [ ] **Step 5: Verify and commit**

Run: `npm run verify && npm run build`

```bash
git add components/shell app/select.css
git commit -m "feat(shell): dock on phones, top bar on desktop, back pill on inner pages"
```

---

### Task 9: Pause menu with search

**Files:**
- Create: `lib/menu.ts`, `tests/menu.test.ts`, `components/shell/PauseMenu.tsx`
- Modify: `lib/search.ts` only if the ordering test fails, `app/select.css`

**Interfaces:**
- Consumes: `NAV_ITEMS`, `NAV_GROUPS`, `navLabel`; `searchGrouped`, `SearchItem`,
  `SearchGroup` (`lib/search.ts`); `/search-index.json`.
- Produces:

```ts
// lib/menu.ts
export function menuGroups(version: string): { group: NavGroup; items: { href: string; label: string }[] }[];
export function menuSearch(items: readonly SearchItem[], query: string): { groups: SearchGroup[]; top: SearchItem | null; empty: string | null };
// components/shell/PauseMenu.tsx
<PauseMenu open={boolean} withSearch={boolean} onClose={() => void} version={string} art={HeroArt | null} returnFocusTo={RefObject<HTMLElement>} />
```

- [ ] **Step 1: Write the failing tests**, with `items` = NAV_ITEMS as pages plus
  `app/search-index.json`:

```ts
expect(menuSearch(items, "astrite").top?.href).toBe("/save-for-40");
expect(menuSearch(items, "lil").top?.label).toBe("Lily");
expect(menuSearch(items, "tier").top?.href).toBe("/tier-list");
expect(menuSearch(items, "zzz").empty).toBe('Nothing called "zzz". Try one word, like tier or Lily.');
expect(menuGroups("3.8").map((g) => g.group)).toEqual(["Live", "Characters & builds", "Plan", "Learn"]);
expect(menuGroups("3.8")[0].items.map((i) => i.label)).toContain("Version 3.8");
```

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/menu.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement `lib/menu.ts`**

Order per the spec: names that start with the word, then words inside names, then
descriptions. If `searchGrouped` already ranks that way, wrap it; if a case fails, fix
`scoreItem` and keep `tests/search.test.ts` passing. If "astrite" misses because Save for 4.0's
index entry lacks the word, add it to that entry's description at its source.

- [ ] **Step 4: Build `PauseMenu`**

A `role="dialog" aria-modal="true" aria-label="Menu"` that fills the screen in `--el`, the
current hero's art fading in on the right (desktop: art 760px wide at the prototype's
`deskArtX/Y` spot), the four groups as big slanted words, the current page on a black slab
(tapping it just closes), the search box (16px) on top, the daily reset bottom left, and the
close button where the Menu slot sits. Enter opens the top match. Esc closes. Ctrl K or ⌘K
opens it with the search focused. Focus starts on Close (or the search box when opened by
search), Tab stays inside, closing returns focus to Menu. Reduced motion: no animation. Copy
sizes from the prototype's menu and the desktop board's menu overlay.

- [ ] **Step 5: Run the tests, verify, commit**

Run: `npx vitest run tests/menu.test.ts tests/search.test.ts && npm run verify && npm run build`

```bash
git add lib/menu.ts lib/search.ts components/shell/PauseMenu.tsx app/select.css tests
git commit -m "feat(shell): pause menu with grouped pages and search"
```

---

### Task 10: The shell in the layout, and the colour wipe

**Files:**
- Create: `components/shell/Shell.tsx`, `components/shell/Wipe.tsx`
- Modify: `app/layout.tsx`, `lib/nav.ts` (drop `MOBILE_PRIMARY`, `DESKTOP_PRIMARY`,
  `SEARCH_EVENT` once unused)
- Delete (after `grep` shows no other importers): `components/ResonanceNav.tsx`,
  `components/MoreSheet.tsx`, `components/CommandPalette.tsx`, `components/SearchButton.tsx`,
  `components/ThemeSwitch.tsx`, `components/ScrollTop.tsx`, `lib/theme-mode.ts`

**Interfaces:**
- Consumes: `buildHero()` (Task 5), `readPick`, `HERO_KEY` (Task 5), the Task 8 and Task 9
  components.
- Produces: `<Shell version={string} hero={{ phases: HeroPhase[]; cast: HeroChar[] }}>` in the
  layout. It sets `--el` on `<html>` from the saved pick, owns the menu state, records the
  trail on each route change, and moves focus to `main h1` (`tabIndex={-1}`) after a page
  change.

- [ ] **Step 1: Swap the layout**

Replace `ResonanceNav`, `ScrollTop`, `ThemeSwitch` and the theme boot script with `<Shell>`.
Keep the footer's page index and give it `id="site-index"` (the Menu link's no-JS target).

- [ ] **Step 2: Home keeps its place**

Leaving `/` saves `scrollY` in `sessionStorage` `wuwa-today-home-y`; arriving at `/` from the
dock restores it.

- [ ] **Step 3: Build the wipe**

A document-level click listener catches plain left clicks on same-site links (no modifier
keys, no `target`, not a hash on the same page). With reduced motion, or no
`Element.prototype.animate`, it does nothing and the link navigates normally. Otherwise:
a fixed curtain in `--el` grows as a circle from the click point (`clip-path: circle()` to the
viewport's diagonal, 320ms) showing the new page's name in Dela Gothic One, then
`router.push(href)`; when the pathname changes, the curtain lifts (`translateY(-100%)`, 380ms)
and hides. If the route takes over 4 seconds, it lifts anyway. About 0.7 seconds in all.

- [ ] **Step 4: Check it in the browser**

Every page in NAV_ITEMS loads with the dock and its old content. Tapping between dock pages
wipes; with reduced motion emulated it swaps at once; with JavaScript off, dock links still
navigate and Menu jumps to the footer index. No console errors.

- [ ] **Step 5: Verify and commit**

Run: `npm run verify && npm run build`

```bash
git add -A components lib app
git commit -m "feat(shell): new shell on every page with the colour wipe; old nav removed"
```

---

### Task 11: Home hero

**Files:**
- Create: `components/home/Hero.tsx`, `app/home-select.css`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `buildHero()`, `readPick`, `serializePick`, `defaultPick`, `livePhaseIndex`,
  `HERO_KEY` (Task 5).
- Produces: `<Hero phases={HeroPhase[]} cast={HeroChar[]} buildNow={number} />`, and a custom
  event `wuwa-today:hero` (`detail: { index: number }`) that `Shell` listens to for `--el`.

- [ ] **Step 1: Render the hero from the server**

The section sits on the character's colour with `container-type: inline-size`. Art is placed
from `HeroArt` at the 390px design width (`left: calc(var(--hx) * 100cqw / 390)`, the same for
`top` and `width`); a character with `art: null` shows the face in a square instead. Behind
her, the giant outlined name marquee. Then the New or Rerun tag (slanted), the tier stamp
(links to `/characters`), "Pull?" with `pullShort` (hidden when null), "Best with" and two
faces (to `/teams`, hidden with no mates), the time left in words, and the strip of six
thumbnails cropped with `tx`, `ty`, `tw`. Values, sizes and copy: the prototype's hero.

- [ ] **Step 2: Make it move**

Tap a thumbnail or swipe (wraps around) to switch: colour, art, name and timer change
together. Art and outlined name shift with drag, mouse position or tilt; on touch screens a
"Tilt" pill asks for motion permission (iOS needs the tap). Entrance: the prototype's circle
wipe, rise, name slam and idle float. Reduced motion: none of it.

- [ ] **Step 3: Remember the pick**

The server renders `defaultPick(cast, phases, buildNow)`. After mount, read
`localStorage[HERO_KEY]` with `readPick(..., Date.now())` and switch without animation. Every
switch saves `serializePick(name, phases[livePhaseIndex(phases, Date.now())].id)` and fires
`wuwa-today:hero`. Storage that throws is ignored.

- [ ] **Step 4: Check it in the browser**

At 390 and 669: swipe through all six and back; reload and the last pick returns; change the
saved pick's `phase` to `"3.8-phase-0"` in devtools and reload, and it opens on the live
phase's first character; reduced motion shows no animation. Screenshot.

- [ ] **Step 5: Verify and commit**

Run: `npm run verify && npm run build`

```bash
git add components/home/Hero.tsx app/home-select.css app/page.tsx
git commit -m "feat(home): character select hero with swipe, tilt and a remembered pick"
```

---

### Task 12: Home feed: ticker, news, quest log, code, guides

**Files:**
- Create: `components/news/NewsRow.tsx`, `components/news/EvidenceTag.tsx`,
  `components/home/QuestLog.tsx`, `components/home/HomeFeed.tsx`
- Modify: `app/page.tsx`, `app/news/page.tsx`, `app/home-select.css`, `components/HomeCodes.tsx`
- Delete (after `grep` shows no importers): `components/home/Am*.tsx`, `app/home.css`

**Interfaces:**
- Consumes: `news`, `newestFirst`, `agoLabel`, `NEWS_TAGS` (Task 2); `questEvents`,
  `questKey`, `parseTicks`, `serializeTicks`, `questLog`, `stillToClaim`, `unlocking` (Task 6);
  `useNow` (`components/useNow.ts`); `codesLiveAt` (`lib/status.ts`).
- Produces: `<NewsRow item={NewsItem} buildNow={number} />` and `<EvidenceTag tag={NewsTag} />`
  (plan 2 and plan 3 reuse both); `<QuestLog events={QuestEvent[]} version={string} buildNow={number} />`
  (plan 4 reuses its tick store).

- [ ] **Step 1: Ticker and news**

The black band under the hero (the prototype's `b-marq` marquee), filled from live data. Then
News: the five newest items, each a `NewsRow` (bold headline, `EvidenceTag` slanted with
`bars` of 5 drawn by `look`, `agoLabel`). Tapping opens it in place: body, sources, the item's
`link`. A spoiler's body sits under the striped "Story spoiler / Tap to reveal" cover and the
row shows a small "Spoiler" mark. Open and close are the only motion. "See all news" links to
`/news`. Times render at `buildNow` on the server and update once `useNow()` returns.
`app/news/page.tsx` switches to `NewsRow`.

- [ ] **Step 2: Quest log**

Live quests as a checklist: tick box, name, `reward` in `--el`, `more`. Done count, a progress
bar with one segment per quest, "Still to claim" with `stillToClaim` Astrite, and the
"plus 20 per Ascendant Aces trial" note. Upcoming quests below as locked rows with the unlock
day and the `unlocking` total. Ticks load after mount from `questKey(version)` and save on
change. "See all events" links to `/events`. Recompute `questLog` with `useNow()`.

- [ ] **Step 3: Code and guides**

The newest live code with Copy (restyled `HomeCodes`), then the guide tiles from the prototype
(two columns on desktop), each linking to its page.

- [ ] **Step 4: Check it in the browser**

Tick two quests and reload: still ticked, total down by their Astrite. Open a spoiler, open a
row. No hydration warnings in the console.

- [ ] **Step 5: Verify and commit**

Run: `npm run verify && npm run build`

```bash
git add -A components app
git commit -m "feat(home): news feed, quest log, code and guides under the hero"
```

---

### Task 13: Desktop split, final checks, preview

**Files:**
- Modify: `app/select.css`, `app/home-select.css`

- [ ] **Step 1: Split screen from 1024px**

Home becomes two halves under the top bar. Left: the hero, `position: sticky; top: var(--bar-h);
height: calc(100dvh - var(--bar-h))`, arrows top right with "1 of 6", the info stack bottom left
(width 372px), the name at 104px (84px over six letters), art shifted right by 240px at the
640px design width. Right: the feed scrolls with the page. Values: `desktop.dc.html` and
`desk-methods.js` logic (`dx = x + 240`, `dsize`).

- [ ] **Step 2: Full check in the browser**

At 320, 390, 669, 1024 and 1280: no sideways scroll, nothing overlaps the dock or bar, the
split starts at 1024. Keyboard: Tab through the top bar, Ctrl K opens search, Esc closes, focus
returns to Menu. Reduced motion: nothing moves. Console: no errors or hydration warnings.
Screenshot each width.

- [ ] **Step 3: Verify**

Run: `npm run verify && npm run build`
Expected: all pass.

- [ ] **Step 4: Commit and push for a preview**

```bash
git add app/select.css app/home-select.css
git commit -m "feat(home): desktop split screen"
git push -u origin feat/option-a
```

Then send Tom the Vercel preview link for `feat/option-a` and the screenshots. No PR.
