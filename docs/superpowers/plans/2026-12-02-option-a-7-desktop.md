# Option A plan 7: slate palette and desktop split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the site to the slate palette, and give Banners, Events, News and the five guides the desktop split screen that Characters has.

**Architecture:** The palette is a token swap (`app/select.css`, `lib/elements.ts`) plus Banners' hard-coded greys. The split is one kit, written once: `split-` classes in `app/select.css`, a `SplitIndex` component, and a desktop reading line for `useScrollSpy`. Each page then adds `split` to its root, `split-head` to its header, puts a `SplitIndex` at the foot of the header, and wraps everything after the header in `split-body`. Under 1024px the kit does nothing.

**Tech Stack:** Next.js 16.4.6 static export, React 19, TypeScript, Vitest (node environment), hand-written CSS.

**Spec:** `docs/superpowers/specs/2026-12-02-option-a-7-desktop-design.md` (approved by Tom, Dec 2). Parent: `docs/superpowers/specs/2026-11-30-new-direction-design.md`.

## Global Constraints

- Copy rules: no em dashes, middle dots or arrows in visible copy; sentence case; no caps eyebrows.
- Images only from `public/`. No new image files, no downloads, no new npm packages.
- Server time (UTC+8) for every date and time.
- Reduced motion turns off every new transition and smooth scroll.
- Hand-formatted at about 140 columns. Never run prettier. Files may be CRLF: scripts must normalise EOL.
- `body.rs .<root> a { color: inherit; text-decoration: none }` outranks plain link classes: page link and hover rules need `body.rs .<root> …` in front.
- The Resonator page shares `gd-chips-bar`, `gd-chips`, `gd-chip`, `gd-alias` and `gd-faces` from `app/guide-select.css`, and `useScrollSpy`. Its look and behaviour must not change: every new desktop rule in `guide-select.css` is scoped under `.gd`.
- Characters and the Resonator page keep their own CSS; `.cr-index` is not moved onto `SplitIndex`.
- Under 1024px nothing changes except colour.
- Checks: `npm run verify` (check, typecheck, lint, test) and `npm run build` (97 pages) stay green. Stop the dev server before a build.
- Browser checks: `preview_start` name "dev". Sizes 1280×800, 1280×600, 1024×768, 1023×800, 375×812 and 669×951. The pane is hidden: finish animations with `document.getAnimations().forEach(a => { try { a.finish(); } catch {} })`, scroll with `behavior: 'instant'`, and take a screenshot before hovering by coordinate.
- Git: commit on `feat/option-a`. Never stage `.superpowers/`. Every commit uses the remote's noreply identity and ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`:
  ```bash
  N="$(git log -1 --format=%an origin/feat/option-a)"; E="$(git log -1 --format=%ae origin/feat/option-a)"
  GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit -q -F - <<'MSG'
  …
  MSG
  [ "$(git log -1 --format=%ae)" = "$E" ] && [ "$(git log -1 --format=%ce)" = "$E" ] && echo "identity ok"
  ```
  No push to main, no PR, without Tom.

## Review Focus

1. **The Resonator page is unchanged** at 1280 and 375: its chips stick under the bar, the lit chip follows the scroll, and a chip tap lands the heading where it did. Pinned by Task 2's default-line test and Task 3's `.gd` scoping test.
2. **Short desktop windows** (1280×600, 1024×640): every left half's index can be reached by scrolling inside the half, and the Banners art never adds a sideways scrollbar. Pinned by Task 2's sticky-head test and Task 6's art-clip test.
3. **Phones don't change and don't pay for desktop pieces:** at 375 and 1023 each page looks as before, and Banners doesn't download the desktop art. Pinned by Task 2's "index hidden below 1024" test and Task 6's lazy, hidden art (checked in the browser's network list).
4. **Links into the pages still land under the bar on desktop:** `/events#<event-id>`, `/banners#afford`, `/news#<id>`, guide sections and old alias ids. Pinned by the scroll-margin tests in Tasks 3, 4 and 6.
5. **Group ids on Events follow the server day,** so an event ending at 07:30 on Dec 3 server time (23:30 Dec 2 UTC) lands in the Dec 3 group's id. Pinned by Task 4's `groupId` test.

---

### Task 1: The slate palette

**Files:**
- Create: `tests/css-rules.ts` (shared test helpers), `tests/palette.test.ts`
- Modify: `app/select.css:1-28` (comment and tokens), `lib/elements.ts:5-12`, `app/layout.tsx:64`, `app/manifest.ts:18-19`, `app/banners/banners-select.css` (15 grey literals), `tests/characters-css.test.ts` (import the helpers), `tests/elements.test.ts`, `tests/guide.test.ts:137`, `tests/hero.test.ts` (colour fixtures that come from `ELEMENT_COLORS`)

**Interfaces:**
- Produces: `tests/css-rules.ts` exports `Rule`, `rules(file: string): Rule[]`, `specificity(sel: string): [number, number, number]`, `beats(a: number[], b: number[]): number`, `find(rs: Rule[], sel: string, media?: string): Rule[]` and `DESK = "(min-width: 1024px)"`, moved unchanged out of `tests/characters-css.test.ts`. Tasks 2 to 6 use them.
- Produces: the token and colour values in the spec's tables, which every later task reads through `var(--…)` and `elementColor()`.

- [ ] **Step 1: Move the CSS helpers.** Cut `Rule`, `rules`, `specificity`, `beats`, `find` and `DESK` from `tests/characters-css.test.ts` into `tests/css-rules.ts` and import them back. Run `npx vitest run tests/characters-css.test.ts`. Expected: PASS, same test count as before.

- [ ] **Step 2: Write the failing tests** in `tests/palette.test.ts`:

```ts
const TOKENS = {
  "--ink": "#0e1319", "--paper": "#eef1f4", "--el": "#efc84d",
  "--grey-90": "#e2e7eb", "--grey-83": "#d1d5d9", "--grey-64": "#a0a4a8", "--grey-54": "#878a8f",
  "--grey-42": "#686b70", "--grey-35": "#575a5f", "--grey-34": "#54575c", "--grey-23": "#363b40",
  "--grey-20": "#2f3439", "--grey-18": "#2a2f34", "--grey-15": "#22272c", "--grey-13": "#1e2328", "--grey-11": "#181d22",
};
it("sets the slate tokens", () => {
  const root = find(rules("app/select.css"), ":root")[0].body;
  for (const [k, v] of Object.entries(TOKENS)) expect(root).toMatch(new RegExp(`${k}:\\s*${v};`));
});
it("reads every element colour against the ink at 6.5:1 or more", () => {
  // contrast(a, b) is WCAG relative-luminance contrast, written in this file.
  for (const c of Object.values(ELEMENT_COLORS)) expect(contrast(c, "#0e1319")).toBeGreaterThanOrEqual(6.5);
});
it("gives Banners the grey tokens, not their old values", () => {
  expect(readFileSync("app/banners/banners-select.css", "utf8")).not.toMatch(/#(333|e6e6e6|2e2e2e|5a5a5a|262626)\b/i);
});
it("colours the browser chrome with the ink", () => {
  expect(manifest()).toMatchObject({ background_color: "#0e1319", theme_color: "#0e1319" });
  expect(readFileSync("app/layout.tsx", "utf8")).toContain('themeColor: "#0e1319"');
});
```

In `tests/elements.test.ts` the six expectations become Spectro `#efc84d`, Aero `#47d0a3`, Glacio `#7ec5f1`, Havoc `#ec73a0`, Fusion `#f58d56`, Electro `#bb9bf2`.

- [ ] **Step 3: Run them.** `npx vitest run tests/palette.test.ts tests/elements.test.ts`. Expected: FAIL on every token, the six colours, the Banners greys and the chrome colour.

- [ ] **Step 4: Swap the values.** Tokens and `ELEMENT_COLORS` exactly as the spec's tables; `ELEMENT_FALLBACK` stays. `themeColor` and both manifest colours become `#0e1319`. In `banners-select.css`, `#333` becomes `var(--grey-20)`, `#e6e6e6` `var(--grey-90)`, `#2e2e2e` `var(--grey-18)`, `#5a5a5a` `var(--grey-35)`, `#262626` `var(--grey-15)`. The `#000` mask gradients in `select.css` stay. Rewrite the token comment ("Ink is pure black, paper pure white") to name the slate ink and soft white.

- [ ] **Step 5: Fix fixtures that came from the old colours.** Run `npx vitest run`. Expected: only tests asserting an old element hex fail (`tests/guide.test.ts:137`, `tests/hero.test.ts` cast colours). Change those to the new values; change nothing else.

- [ ] **Step 6: Run everything.** `npm run verify`. Expected: PASS.

- [ ] **Step 7: Look at it.** With the dev server at 1280×800 and 375×812: Home, /banners, /characters, /characters/lily, /teams. Expected: slate ground everywhere the new look draws, no leftover pure-black panels, text readable on every colour band, and /teams readable with the softer element colours.

- [ ] **Step 8: Commit** `feat(palette): slate ground and softer element colours` with the files above.

### Task 2: The split kit

**Files:**
- Create: `lib/split-index.ts`, `components/shell/SplitIndex.tsx`, `tests/split-css.test.ts`
- Modify: `app/select.css` (a new "Split screen" section after the shell), `lib/guide.ts` (`spyLine`), `components/guide/useScrollSpy.ts`, `tests/guide.test.ts`

**Interfaces:**
- Consumes: `tests/css-rules.ts` (Task 1).
- Produces:
  - `lib/split-index.ts`: `export interface IndexRow { id: string; label: string; count?: number | null }`.
  - `components/shell/SplitIndex.tsx` (client): `SplitIndex({ label, rows, current, onJump, onPick }: { label: string; rows: readonly IndexRow[]; current: string | null; onJump?: (id: string, e: React.MouseEvent<HTMLAnchorElement>) => void; onPick?: (id: string) => void })`. Root `<nav className="split-index" aria-label={label}>`. Without `onPick`, each row is `<a href={`#${id}`} data-no-wipe="" className="split-row nf-focus" aria-current={current === id ? "location" : undefined} onClick={onJump && ((e) => onJump(id, e))}>`. With `onPick`, each row is `<button type="button" className="split-row nf-focus" aria-pressed={current === id} onClick={() => onPick(id)}>`. Inside a row: `<span>{label}</span>`, then `<small>{count}</small>` only when `count` is a number.
  - Classes: `split` (page root), `split-head` (the header), `split-body` (everything after the header), `split-index`, `split-row`.
  - `lib/guide.ts`: `export const SPY_LINE = 40;` and `export function spyLine({ chipsBottom, barH, deskBar }: { chipsBottom: number; barH: number; deskBar: boolean }): number`, which is `(deskBar ? barH : chipsBottom) + SPY_LINE`.
  - `useScrollSpy(ids: readonly string[], opts?: { deskBar?: boolean })`: the line is `spyLine({ chipsBottom, barH, deskBar: !!opts?.deskBar && matchMedia("(min-width: 1024px)").matches })`, where `barH` is `--bar-h` read from the root's computed style (64 if unreadable). With no `opts`, it behaves exactly as today.

- [ ] **Step 1: Write the failing tests.** In `tests/guide.test.ts`:

```ts
it("reads under the chips by default, and under the bar on desktop pages", () => {
  expect(spyLine({ chipsBottom: 120, barH: 64, deskBar: false })).toBe(160);
  expect(spyLine({ chipsBottom: 600, barH: 64, deskBar: true })).toBe(104);
});
```

In `tests/split-css.test.ts` (all reading `app/select.css`):

```ts
it("splits into two equal halves from 1024px, over each page's own root rule", () => {
  const b = find(rs, "main .split", DESK)[0].body;
  expect(b).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) minmax\(0, 1fr\)/);
  expect(b).toMatch(/padding-bottom:\s*0/);
  // Page sheets (.bn, .ev, .nw, .gd at 0,1,0) may load after select.css; this must still win.
  expect(beats(specificity("main .split"), specificity(".bn"))).toBeGreaterThan(0);
});
it("holds the left half under the bar and lets it scroll inside itself", () => {
  const b = find(rs, ".split > .split-head", DESK)[0].body;
  for (const d of [/position:\s*sticky/, /top:\s*var\(--bar-h\)/, /height:\s*calc\(100vh - var\(--bar-h\)\)/, /overflow-y:\s*auto/]) expect(b).toMatch(d);
});
it("shows the index on desktop only", () => {
  expect(rs.find((r) => r.media === "" && r.selectors.includes(".split-index"))!.body).toMatch(/display:\s*none/);
  expect(find(rs, ".split-index", DESK)[0].body).toMatch(/margin-top:\s*auto/);
});
it("fills hovered and current rows in ink, over any page's link reset", () => {
  for (const [sel, media] of [
    ["body.rs .split .split-row:hover", "(hover: hover)"],
    ['body.rs .split .split-row[aria-current="location"]', ""],
    ['body.rs .split .split-row[aria-pressed="true"]', ""],
  ] as const) {
    const r = find(rs, sel, media)[0];
    expect(r.body).toMatch(/background:\s*var\(--ink\)/);
    expect(r.body).toMatch(/color:\s*var\(--paper\)/);
    expect(beats(specificity(sel), specificity("body.rs .bn a"))).toBeGreaterThan(0);
  }
});
it("stops the row fill under reduced motion", () =>
  expect(find(rs, ".split-row", "prefers-reduced-motion")[0].body).toMatch(/transition:\s*none/));
```

- [ ] **Step 2: Run them.** `npx vitest run tests/guide.test.ts tests/split-css.test.ts`. Expected: FAIL (`spyLine` not exported; no split rules).

- [ ] **Step 3: Write `spyLine`, the hook option, `IndexRow` and `SplitIndex`** as the Interfaces block says. In `useScrollSpy`, the existing `LINE` becomes `SPY_LINE` from `lib/guide.ts`; the effect re-reads the media query on each spy call, so a resize across 1024px switches lines.

- [ ] **Step 4: Write the "Split screen" CSS** in `app/select.css`, using `.cr`'s values (`app/characters/roster-select.css:160-198`):
  - Base: `.split-index { display: none; }`.
  - `@media (min-width: 1024px)`: `main .split` is the two-column grid with `align-items: start; padding-bottom: 0` (`main` in front so it outranks `.bn { padding-bottom: 48px }` and the like, whichever sheet loads last). `.split > .split-head` is the sticky flex column with `box-sizing: border-box; padding: 40px 40px 32px`. `.split > .split-head > * { max-width: none; margin-inline: 0; }` undoes each page's 608px header column. `body.rs .split > .split-head h1 { font-size: min(84px, calc((50cqw - 80px) / 6.9)); }`. `.split > .split-body { padding-bottom: 48px; }`. `.split-index { display: block; margin-top: auto; padding-top: 24px; }`, and its first row sits under `border-top: 2.5px solid var(--ink)` on the nav. `.split-row`: grid `minmax(0, 1fr) auto`, `column-gap: 12px`, `align-items: baseline`, `margin: 0 -12px`, `padding: 11px 12px`, `transition: background-color 160ms ease, color 160ms ease`; button rows also reset `width: calc(100% + 24px)`, `border: 0`, `background: none`, `color: inherit`, `text-align: left`, `cursor: pointer`. `.split-row + .split-row { border-top: 2px solid var(--ink); }`. Row `span` 16px/900, `small` 14px/700.
  - The current and pressed fills, the `(hover: hover)` fill, and the reduced-motion rule, as the tests name them.

- [ ] **Step 5: Run the tests.** `npx vitest run tests/guide.test.ts tests/split-css.test.ts tests/characters-css.test.ts`. Expected: PASS.

- [ ] **Step 6: Run everything.** `npm run verify`. Expected: PASS. No page uses the kit yet, so nothing changes on screen.

- [ ] **Step 7: Commit** `feat(desk): the split kit, an index and a desktop reading line`.

### Task 3: Guides on the split

**Files:**
- Modify: `components/guide/GuidePage.tsx`, `app/guide-select.css:275-279` (the desktop block), `tests/split-css.test.ts`

**Interfaces:**
- Consumes: `SplitIndex`, `IndexRow`, `useScrollSpy(ids, { deskBar: true })` and the `split-` classes (Task 2).

- [ ] **Step 1: Write the failing tests** in `tests/split-css.test.ts`, reading `app/guide-select.css`:

```ts
it("scopes every desktop guide rule under .gd, so the Resonator page keeps its chips", () => {
  for (const r of rules(GUIDE).filter((r) => r.media.includes(DESK)))
    for (const s of r.selectors) expect(s).toMatch(/^(body\.rs )?\.gd(?![\w-])/);
});
it("hides the guide chip bar on desktop, where the index takes over", () =>
  expect(find(rules(GUIDE), ".gd .gd-chips-bar", DESK)[0].body).toMatch(/display:\s*none/));
it("lands guide headings and old ids under the bar on desktop", () => {
  for (const sel of ["body.rs .gd .gd-sec h2", ".gd .gd-alias"])
    expect(find(rules(GUIDE), sel, DESK)[0].body).toMatch(/scroll-margin-top:\s*calc\(var\(--bar-h\) \+ 16px\)/);
});
```

- [ ] **Step 2: Run them.** `npx vitest run tests/split-css.test.ts`. Expected: FAIL. The scoping test fails on today's `.gd-head { padding-top: 44px; }`.

- [ ] **Step 3: Put the guide on the split.** In `GuidePage.tsx`: `<article className="gd split">`, `<header className="gd-head split-head">`; `useScrollSpy(ids, { deskBar: true })`. The header ends with `<SplitIndex label="On this page" rows={guide.sections.map((s) => ({ id: s.id, label: s.title }))} current={at} onJump={go} />`. The chip bar, `GuideSections` and the footer go inside `<div className="split-body">`, in today's order.

- [ ] **Step 4: Rewrite the desktop block** in `guide-select.css`, every selector under `.gd`: keep `.gd { margin-top: -1.75rem; }`; drop `.gd-head { padding-top: 44px; }` (the kit pads the head); `.gd .gd-chips-bar { display: none; }`; `body.rs .gd.split > .split-head h1 { font-size: min(64px, calc((50cqw - 80px) / 6.9)); }` (guide titles are two words); `.gd .gd-sec, .gd .gd-foot { max-width: 720px; margin-inline: 0; padding-inline: 28px; }`; the two scroll margins from the test.

- [ ] **Step 5: Run the tests.** `npx vitest run tests/split-css.test.ts tests/guide.test.ts tests/guides.test.ts`. Expected: PASS.

- [ ] **Step 6: Check in the browser.**
  - /endstate-matrix at 1280×800: title, sub, tick row, facts and index on the left. Clicking "Bosses" lands the heading 16px under the bar and lights its row. Scrolling lights each row in turn. Hovering a row fills it in ink.
  - At 1280×600: the left half scrolls to its index.
  - At 1023×800 and 375×812: unchanged (chip bar sticks, lit chip follows).
  - /characters/lily at 1280×800 and 375×812: chips stick and light exactly as before.
  - Spot-check the other four guides at 1280×800.

- [ ] **Step 7: Run `npm run verify`, then commit** `feat(guides): split screen on desktop`.

### Task 4: Events on the split

**Files:**
- Modify: `lib/events-page.ts`, `components/events/EventsPage.tsx`, `app/events/events-select.css:236-240`, `tests/events-page.test.ts`, `tests/split-css.test.ts`

**Interfaces:**
- Consumes: Task 2's kit.
- Produces: `groupId(g: EventGroup): string` and `eventIndex(groups: readonly EventGroup[], perm: { version: string; count: number }): IndexRow[]` in `lib/events-page.ts`.

- [ ] **Step 1: Write the failing tests** in `tests/events-page.test.ts`:

```ts
const g = (kind: EventGroup["kind"], at: string | null, label: string, n = 1): EventGroup =>
  ({ kind, label, at: at === null ? null : Date.parse(at), events: Array.from({ length: n }, () => ({}) as QuestEvent) });
it("names each group by its kind and server day", () => {
  expect(groupId(g("ends", "2026-12-03T09:59:00+08:00", "Ends Thu Dec 3"))).toBe("ev-ends-2026-12-03");
  expect(groupId(g("unlocks", "2026-12-02T23:30:00Z", "Unlocks Thu Dec 3"))).toBe("ev-unlocks-2026-12-03");
  expect(groupId(g("ends", null, "No end date"))).toBe("ev-ends-none");
});
it("lists each group with its count, then the no-end-date notes", () => {
  const groups = [g("ends", "2026-12-03T09:59:00+08:00", "Ends Thu Dec 3", 2), g("unlocks", "2026-12-07T10:00:00+08:00", "Unlocks Mon Dec 7")];
  expect(eventIndex(groups, { version: "3.8", count: 3 })).toEqual([
    { id: "ev-ends-2026-12-03", label: "Ends Thu Dec 3", count: 2 },
    { id: "ev-unlocks-2026-12-07", label: "Unlocks Mon Dec 7", count: 1 },
    { id: "ev-perm", label: "New in 3.8, no end date", count: 3 },
  ]);
  expect(eventIndex(groups, { version: "3.8", count: 0 }).map((r) => r.id)).not.toContain("ev-perm");
});
```

In `tests/split-css.test.ts`, reading `app/events/events-select.css`: `.ev .ev-list > section` in DESK has `scroll-margin-top: var(--bar-h)`, and today's `scroll-margin-top: calc(var(--bar-h) + 58px)` row rule still exists.

- [ ] **Step 2: Run them.** `npx vitest run tests/events-page.test.ts tests/split-css.test.ts`. Expected: FAIL (`groupId` and `eventIndex` not exported; no section margin).

- [ ] **Step 3: Write `groupId` and `eventIndex`.** The server day is the UTC+8 calendar date of `g.at`, as `YYYY-MM-DD`. `ev-perm` is the id the no-end-date `<h2>` already has.

- [ ] **Step 4: Put Events on the split.** In `EventsPage.tsx`: `<div className="ev split">` and `<header className="ev-head split-head">`. The header ends with `<SplitIndex label="Jump to a day" rows={eventIndex(groups, { version, count: notes.length })} current={at} onJump={go} />`, where `{ at, go } = useScrollSpy(ids, { deskBar: true })` and `ids` is the index rows' ids. Each group's `<section>` gets `id={groupId(g)}`. `ev-list`, the fold, `ev-perm` and `ev-foot` go inside `<div className="split-body">`.

- [ ] **Step 5: Desktop CSS** in `events-select.css`, under `.ev`: drop `.ev-head { padding-top: 44px; }`; `.ev .ev-list, .ev .ev-perm, .ev .ev-foot { max-width: 720px; margin-inline: 0; }` with a 28px left edge; `.ev .ev-list > section { scroll-margin-top: var(--bar-h); }`. Ruling: a group whose heading sticks lands at the bar itself, so the heading sits where it sticks, not 16px lower. Ledger it.

- [ ] **Step 6: Run the tests.** `npx vitest run tests/events-page.test.ts tests/split-css.test.ts`. Expected: PASS.

- [ ] **Step 7: Check in the browser.**
  - /events at 1280×800: week strip, Still to claim and the day index on the left. Ticking a row still updates Still to claim. An index row jumps to its group with the heading at the bar. `/events#<an event id>` from search opens its row under the sticky heading.
  - At 1280×600: the index is reachable.
  - At 375×812 and 1023×800: unchanged.

- [ ] **Step 8: Run `npm run verify`, then commit** `feat(events): split screen on desktop`.

### Task 5: News on the split

**Files:**
- Modify: `lib/news.ts`, `components/news/NewsPage.tsx`, `app/news-select.css:118-122`, `tests/news.test.ts`, `tests/split-css.test.ts`

**Interfaces:**
- Consumes: Task 2's kit (`SplitIndex` with `onPick`).
- Produces: `newsTabCount(items: readonly NewsItem[], tab: NewsTab, now: number): number` in `lib/news.ts`: the number of item rows `newsRows(items, tab, null, now)` gives.

- [ ] **Step 1: Write the failing tests.**
  - In `tests/news.test.ts`, with the file's existing item fixtures: `newsTabCount(items, "all", now)` equals the sum of the four kinds' counts, and for each kind it equals `newsRows(items, kind, null, now).filter((r) => r.type === "item").length`.
  - In `tests/split-css.test.ts`, reading `app/news-select.css`: `.nw .nw-tabs` in DESK has `display: none`.

- [ ] **Step 2: Run them.** `npx vitest run tests/news.test.ts tests/split-css.test.ts`. Expected: FAIL.

- [ ] **Step 3: Write `newsTabCount`.**

- [ ] **Step 4: Put News on the split.** In `NewsPage.tsx`: `<div className="nw split">` and `<header className="nw-head split-head">`. The header ends with `<SplitIndex label="Show" rows={NEWS_TABS.map((t) => ({ id: t.tab, label: t.label, count: newsTabCount(items, t.tab, now) }))} current={tab} onPick={(id) => setTab(id as NewsTab)} />`. `nw-list` and the empty state or foot go inside `<div className="split-body">`. The phone's tab buttons stay as they are.

- [ ] **Step 5: Desktop CSS** in `news-select.css`, under `.nw`: drop `.nw-head { padding-top: 44px; }`; `.nw .nw-tabs { display: none; }`; `.nw .nw-list, .nw .nw-foot, .nw .nw-empty { max-width: 720px; margin-inline: 0; }` with a 28px left edge. Day headings already stick at `var(--bar-h)`.

- [ ] **Step 6: Run the tests.** `npx vitest run tests/news.test.ts tests/split-css.test.ts`. Expected: PASS.

- [ ] **Step 7: Check in the browser.**
  - /news at 1280×800: the summary line and the five kinds with counts on the left. Picking Leaks filters the feed and fills its row; the counts match the rows shown. A row still opens in place. `/news#<id>` lands the item under its day heading. The last-visit line shows.
  - At 375×812 and 1023×800: the tabs are back and unchanged.

- [ ] **Step 8: Run `npm run verify`, then commit** `feat(news): split screen on desktop`.

### Task 6: Banners on the split, with art

**Files:**
- Modify: `lib/banners-page.ts`, `components/banners/BannersPage.tsx`, `components/banners/PhasePanel.tsx` (title from `panelTitle`), `components/banners/RerunList.tsx` (list from `waitingAll`), `app/banners/banners-select.css:416-420`, `tests/banners-page.test.ts`, `tests/split-css.test.ts`

**Interfaces:**
- Consumes: Task 2's kit; `HeroChar`, `HeroArt` (`lib/hero.ts`); `waitingRows` (`lib/reruns.ts`); `v4Leaks`, `V4_PHASES` (`lib/v4-banners.ts`).
- Produces, in `lib/banners-page.ts`:
  - `featuredChar(tab: number, tabs: readonly BannerTab[], cast: readonly HeroChar[], pick: HeroChar | null): HeroChar | null`: null for a missing or leak tab; the pick when `pick.phaseId` is the tab's id; else the tab's first cast member; else null. `headerColor` becomes `featuredChar(...)?.color ?? fusion`, with the same results as today.
  - `panelTitle(tab: BannerTab, rowsTitle: string | null): string`: `Version ${tab.name}` on the leak tab, else `rowsTitle ?? tab.name`. `PhasePanel` uses it.
  - `waitingAll(phases: readonly HeroPhase[], rows: readonly { number: number | null }[], reruns: { data: RerunData; runs: Run[] }, withLeaks: boolean, now: number)`: RerunList's `all`, moved unchanged (`rows[livePhaseIndex(phases, now)]`, then `waitingRows(…, withLeaks ? v4Leaks() : {})`). `RerunList` uses it.
  - `bannerIndex({ title, fives, waiting }: { title: string; fives: number | null; waiting: number }): IndexRow[]`.

- [ ] **Step 1: Write the failing tests** in `tests/banners-page.test.ts`, inside the existing `describe("headerColor")` block so they share its `cast` (Lily and Sigrika on Phase 1, Xuanling on Phase 2) and `tabs` (tab 2 is the leak tab):

```ts
it("features the Home pick on its own phase, else the phase's first 5★", () => {
  expect(featuredChar(0, tabs, cast, cast[1])).toBe(cast[1]);
  expect(featuredChar(1, tabs, cast, cast[1])).toBe(cast[2]);
  expect(featuredChar(0, tabs, cast, null)).toBe(cast[0]);
  expect(featuredChar(2, tabs, cast, cast[1])).toBeNull();
});
it("colours the header with the featured Resonator", () => {
  for (const [i, pick] of [[0, cast[1]], [1, cast[1]], [0, null]] as const)
    expect(headerColor(i, tabs, cast, pick, "#fusion")).toBe(featuredChar(i, tabs, cast, pick)!.color);
});
it("titles the panel by version and phase, or the leaked version", () => {
  expect(panelTitle(tabs[1], "Version 3.8, Phase 2")).toBe("Version 3.8, Phase 2");
  expect(panelTitle(tabs[2], null)).toBe(`Version ${tabs[2].name}`);
});
it("indexes the panel, Who to pull, the calculator and the reruns", () => {
  expect(bannerIndex({ title: "Version 3.8, Phase 2", fives: 3, waiting: 28 })).toEqual([
    { id: "bn-panel", label: "Version 3.8, Phase 2", count: 3 },
    { id: "who", label: "Who to pull" },
    { id: "afford", label: "Can you afford it?" },
    { id: "reruns", label: "Waiting for a rerun", count: 28 },
  ]);
  // RerunList renders nothing when nobody is waiting, so the index leaves it out.
  expect(bannerIndex({ title: "Version 4.0", fives: null, waiting: 0 }).map((r) => r.id)).toEqual(["bn-panel", "who", "afford"]);
});
```

In `tests/split-css.test.ts`, reading `app/banners/banners-select.css`: `.bn-art` with no media has `display: none`; `.bn .bn-art` in DESK has `overflow: hidden` and `inset: 0`; `#bn-panel` in DESK has `scroll-margin-top: calc(var(--bar-h) + 16px)`.

- [ ] **Step 2: Run them.** `npx vitest run tests/banners-page.test.ts tests/split-css.test.ts`. Expected: FAIL (`featuredChar`, `panelTitle`, `bannerIndex` not exported; no art rules). The existing `headerColor` tests still pass.

- [ ] **Step 3: Write the four functions,** and switch `headerColor`, `PhasePanel` and `RerunList` to them. Run `npx vitest run tests/banners-page.test.ts`. Expected: PASS, including every existing test.

- [ ] **Step 4: Put Banners on the split.** In `BannersPage.tsx`:
  - `<div className="bn split">` and `<header className="bn-head split-head">`.
  - The header starts with the art, keyed and slide-classed like the panel (`${t.id}-${view.swap}`). The featured Resonator is `featuredChar(tab, tabs, cast, pick)`; on the leak tab it's `leakArt[V4_PHASES[0].five[0].name]`. Its full render is `<span className="bn-art" aria-hidden="true"><img className="bn-art-img" src srcSet sizes="480px" alt="" loading="lazy" decoding="async" draggable={false} /></span>`. With no render but a face, use the face in `<span className="bn-sq"><img …/></span>`, cropped as `.rp-sq img`. With neither, render no art.
  - The header ends with `<SplitIndex label="On this page" rows={bannerIndex({ title: panelTitle(t, rowsTitle), fives, waiting })} current={at} onJump={go} />`. `fives` is the tab's cast count (null on the leak tab), `waiting` is `waitingAll(...).length`, and `{ at, go } = useScrollSpy(ids, { deskBar: true })` over the index ids.
  - `#bn-panel`, Who to pull, Can you afford it and Waiting for a rerun go inside `<div className="split-body">`. Swipe and arrow keys on the panel stay as they are.

- [ ] **Step 5: Desktop CSS** in `banners-select.css`:
  - Base: `.bn-art, .bn-sq { display: none; }`.
  - In the desktop block: drop `.bn-head { padding-top: 44px; }`.
  - `.bn .bn-art { display: block; position: absolute; inset: 0; overflow: hidden; pointer-events: none; }`.
  - `.bn-art-img` takes `img.rp-art`'s desktop values (`right: -150px; top: 20px; height: 860px; width: auto; max-width: none`). Adjust only if the figure covers the title.
  - `.bn .bn-sq` takes `.rp-sq`'s desktop values (`right: 56px; top: 236px; 250px` square, `border-radius: 34px`, `border: 3px solid var(--ink)`, `background: var(--grey-11)`).
  - The header's other children sit above the art (`position: relative; z-index: 1`), and `.bn .split-index` gets `background: var(--bn)`, so index rows sit on solid colour.
  - `.bn .bn-panel > *, .bn .bn-sec { max-width: 720px; margin-inline: 0; }` with a 28px left edge.
  - `#bn-panel { scroll-margin-top: calc(var(--bar-h) + 16px); }`.
  - The slide animation already stops under reduced motion.

- [ ] **Step 6: Run the tests.** `npx vitest run tests/banners-page.test.ts tests/split-css.test.ts`. Expected: PASS.

- [ ] **Step 7: Check in the browser.**
  - /banners at 1280×800: the live phase's featured art is cut at the half's right edge, with the title, rail and index readable over it.
  - The Phase 2 tab: colour, art and index title change together. The 4.0 tab: the leaked face square and "Version 4.0".
  - Save a Home pick on the live phase's second 5★, then reload: that Resonator's colour and art.
  - Index rows jump, and the lit row follows the scroll. `/banners#afford` from another page lands under the bar.
  - At 1280×600: no sideways scrollbar in the left half, and the index is reachable.
  - At 375×812 and 1023×800: unchanged, and the network list shows no request for the `bn-art-img` render.

- [ ] **Step 8: Run `npm run verify` and `npm run build`** (dev server stopped). Expected: PASS, 97 pages.

- [ ] **Step 9: Commit** `feat(banners): split screen on desktop, with the featured art`.
