# Option A plan 2: the News page — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/news` from a plain list into the prototype's News page: colour header with kind tabs, day groups with sticky headings, the last-visit line, empty tabs, `/news#<id>` links, and Home's "N new" pill.

**Architecture:** Every rule that decides what the page shows (rows, headings, the line, the title, empty copy, saved visits) is a pure function in `lib/news.ts`, tested with Vitest. A client component `components/news/NewsPage.tsx` holds the tab, the open rows and the visit snapshot and renders those rows with the existing `NewsRow`. The top bar gets a colour band on News so day headings stick under it.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, Vitest, plain CSS.

**Spec:** `docs/superpowers/specs/2026-11-30-new-direction-design.md`, sections "Round 3, part 2: news" and "Round 3, part 4: the news page". Visual source: `docs/superpowers/prototype/phone.dc.html` lines 323–406 (markup), 82–83 (tab CSS), 1749–1769 (row logic), 2127–2131 (copy).

## Global Constraints

- Server time is UTC+8 all year; every day count and clock time uses it.
- Copy uses curly apostrophes (`’`), sentence case, and these exact strings:
  - Title: `3 new since your last visit.` / `Nothing new since your last visit.` / first visit: `Everything since 3.8 began, newest first.`
  - Line: `Your last visit, Fri Nov 27`
  - Tabs: `All`, `Notices`, `Leaks`, `Codes`, `Reveals`, in a group labelled `Show`
  - Empty Codes: `No new codes since 3.8 began. Kuro’s standing code still works.`; other empty tabs: `Nothing in this tab since 3.8 began.`
  - Foot: `That’s everything since Version 3.8 began on Thu Nov 12. Older news leaves this page when a version ends.`
  - Home pill: `3 new`
- Colours are tokens only: `--el` (character colour), `--ink`, `--paper`, `--grey-*`. Evidence never uses colour.
- `--bar-h` is 64px; the desktop bar starts at 1024px.
- Motion: only open/close, the tab press, and the spoiler wipe. `prefers-reduced-motion` turns them off.
- Visible keyboard focus on every control (`nf-focus` / `sh-focus` patterns).
- No new images or downloads. Never touch `main`. No PR.
- `npm run verify` passes (check, typecheck, lint, test).

## Review Focus

1. A 320px-wide phone: the five tabs fit on one line without clipped words or sideways scroll.
2. `/news#<id>` for an unknown id, a mangled hash, or arriving from Home by client navigation: unknown ids do nothing; known ids switch to All, open the row and scroll it below the sticky heading.
3. `localStorage` missing or throwing (private mode) or holding garbage: the page works as a first visit, nothing throws, Home shows no pill.
4. A build that is days old: day headings and "N days ago" follow the live clock, not the build time.
5. Leaving News by closing the tab or reloading (no client navigation) still saves the visit.

Tests pinning 2, 3 and 4 are in Task 1; 1 and 5 are browser checks in Tasks 4 and 5.

---

### Task 1: News page rules in `lib/news.ts`

**Files:**
- Modify: `lib/news.ts`
- Modify: `scripts/data-rules.mjs` (`checkNews`)
- Test: `tests/news.test.ts`, `tests/data-rules.test.ts`

**Interfaces:**
- Produces (all exported from `lib/news.ts`):
  - `type NewsTab = "all" | NewsKind`
  - `const NEWS_TABS: readonly { tab: NewsTab; label: string }[]` — All, Notices, Leaks, Codes, Reveals in that order
  - `interface NewsSeen { upTo: number; on: number }` — newest `publishedAt` seen (ms) and when (ms)
  - `const NEWS_SEEN_KEY = "wuwa-news-seen"`
  - `parseSeen(raw: string | null): NewsSeen | null`, `serializeSeen(s: NewsSeen): string`
  - `nextSeen(prev: NewsSeen | null, items: readonly NewsItem[], now: number): NewsSeen`
  - `countNew(publishedAt: readonly string[], seen: NewsSeen | null): number`
  - `type NewsPageRow = { type: "day"; key: string; day: string; sub: string } | { type: "line"; key: "line"; label: string } | { type: "item"; key: string; item: NewsItem }`
  - `newsRows(items: readonly NewsItem[], tab: NewsTab, seen: NewsSeen | null, now: number): NewsPageRow[]` — `items` arrive newest first
  - `newsSummary(newCount: number, seen: NewsSeen | null, version: string): string`
  - `newsEmptyText(tab: NewsTab, version: string, hasStandingCode: boolean): string`
  - `newsFootText(version: string, startedAt: string | null): string`
  - `clockLabel(item: Pick<NewsItem, "publishedAt" | "timeKnown">): string | null`
  - `hashTarget(hash: string, items: readonly NewsItem[]): string | null`

- [ ] **Step 1: Write the failing tests** in `tests/news.test.ts` (new `describe` blocks; fixtures built with a small `item(id, kind, publishedAt, extra?)` helper):

  - `NEWS_TABS` labels are `["All","Notices","Leaks","Codes","Reveals"]`.
  - `parseSeen`: round-trips `serializeSeen({upTo: 1, on: 2})`; returns `null` for `null`, `""`, `"{"`, `"[]"`, `'{"upTo":"x","on":2}'`, `'{"upTo":1}'`.
  - `nextSeen(null, items, now)` → `{ upTo: newest publishedAt ms, on: now }`; with `prev.upTo` later than every item it keeps `prev.upTo`; with no items and no prev, `upTo` is `0`.
  - `countNew`: `null` seen → `0`; counts only times strictly after `upTo`.
  - `newsRows` with now = `2026-11-29T20:00:00+08:00`, items at Nov 29 12:00 (leak), Nov 28 12:00 (leak), Nov 28 09:00 (notice), Nov 20 12:00 (reveal), seen `{ upTo: Nov 28 12:00, on: 2026-11-27T21:00:00+08:00 }`:
    - row types are `day, item, line, day, item, item, day, item`;
    - the first day is `{ day: "Today", sub: "Sun Nov 29" }`, the second `{ day: "Yesterday", sub: "Sat Nov 28" }`, the third `{ day: "Fri Nov 20", sub: "9 days ago" }`;
    - the line label is `"Your last visit, Fri Nov 27"`.
  - `newsRows` with `seen: null` has no line; with seen newer than every item has no line; with every item newer than seen has no line.
  - `newsRows(..., "notice", ...)` returns only notice items and their day headings.
  - `newsRows` four days later (now = Dec 3 20:00) labels the Nov 29 heading `{ day: "Sun Nov 29", sub: "4 days ago" }` (Review Focus 4).
  - `newsRows` puts an item dated after `now` under `"Today"`.
  - `newsSummary(3, seen, "3.8")` → `"3 new since your last visit."`; `(0, seen, …)` → `"Nothing new since your last visit."`; `(5, null, "3.8")` → `"Everything since 3.8 began, newest first."`.
  - `newsEmptyText("code", "3.8", true)` → `"No new codes since 3.8 began. Kuro’s standing code still works."`; `("code", "3.8", false)` → `"No new codes since 3.8 began."`; `("leak", "3.8", true)` → `"Nothing in this tab since 3.8 began."`.
  - `newsFootText("3.8", "2026-11-12T10:00:00+08:00")` → `"That’s everything since Version 3.8 began on Thu Nov 12. Older news leaves this page when a version ends."`; with `null` → `"That’s everything since Version 3.8 began. Older news leaves this page when a version ends."`.
  - `clockLabel({ publishedAt: "2026-11-29T14:20:00+08:00", timeKnown: true })` → `"14:20"`; the same instant written as `"2026-11-29T06:20:00Z"` → `"14:20"`; `timeKnown: false` → `null`.
  - `hashTarget("#anna-kit", items)` → `"anna-kit"`; `"anna-kit"` (no `#`) → `"anna-kit"`; `"#nope"`, `""`, `"#"`, `"#%E0%A4%A"` (bad escape) → `null` (Review Focus 2).

  In `tests/data-rules.test.ts`: `checkNews` errors on an id `"Anna Kit"` and on the reserved ids `"main"` and `"site-index"`; `"anna-kit-2"` passes.

- [ ] **Step 2: Run the tests to verify they fail**

  Run: `npx vitest run tests/news.test.ts tests/data-rules.test.ts`
  Expected: FAIL — the new exports are missing (`is not a function` / `undefined`), and the id checks don't error.

- [ ] **Step 3: Implement in `lib/news.ts` and `scripts/data-rules.mjs`**

  - Day maths reuses the file's `serverDay`. A heading is `Today` when `k <= 0`, `Yesterday` when `k === 1`, otherwise the date; `sub` is the date for `k <= 1`, otherwise `` `${k} days ago` ``. Dates come from `formatServerWeekday` in `lib/dates.ts`.
  - `newsRows` follows the prototype (phone.dc.html 1758–1769): filter by tab; `listHasNew` = any filtered item newer than `seen.upTo`; walking the list, the first item at or before `upTo` is preceded by the line (only when `listHasNew`), then a day heading whenever the server day changes. Day keys are `day-<serverDay>`.
  - `clockLabel` shifts by +8h and reads UTC hours/minutes (no `Intl`).
  - `hashTarget` strips one leading `#`, `decodeURIComponent`s inside try/catch, and returns the id only if an item has it.
  - `checkNews`: id must match `/^[a-z0-9]+(-[a-z0-9]+)*$/` (message: `id must be lowercase words joined by hyphens: <id>`) and must not be `main` or `site-index` (message: `id <id> is used by the page itself`).

- [ ] **Step 4: Run the tests to verify they pass**

  Run: `npx vitest run tests/news.test.ts tests/data-rules.test.ts`
  Expected: PASS. Then `npm run check` passes on the real `data/news.json`.

- [ ] **Step 5: Commit**

  ```bash
  git add lib/news.ts scripts/data-rules.mjs tests/news.test.ts tests/data-rules.test.ts
  git commit -m "feat(news): page rules — tabs, day groups, last visit, copy, hash links"
  ```

---

### Task 2: Shared spoilers and the row's new parts

**Files:**
- Create: `lib/reveal-store.ts`
- Create: `components/news/useRevealed.ts`
- Modify: `components/news/NewsRow.tsx`
- Modify: `app/select.css` (`.nf-*` rules)
- Test: `tests/reveal-store.test.ts`

**Interfaces:**
- Consumes: `clockLabel`, `agoLabel`, `newsLinkLabel` from `lib/news.ts`.
- Produces:
  - `createRevealStore(): { has(id: string): boolean; add(id: string): void; subscribe(fn: () => void): () => void }` in `lib/reveal-store.ts`
  - `useRevealed(id: string): [boolean, () => void]` in `components/news/useRevealed.ts`, backed by one module-level store, so a reveal on Home holds on `/news` for the rest of the visit (not saved across reloads).
  - `NewsRow` props become `{ item; buildNow; version?; open?: boolean; onToggle?: () => void; when?: "ago" | "clock" }`. With `open` undefined it keeps its own state (Home). `when="clock"` shows `clockLabel` (or nothing) instead of the age. The row's wrapper gets `id={item.id}`.

- [ ] **Step 1: Write the failing test** `tests/reveal-store.test.ts`:
  - a new store has nothing; `add("a")` makes `has("a")` true and `has("b")` false;
  - a subscriber is called once per `add` of a new id and not for a repeat `add("a")`;
  - after the unsubscribe function runs, `add("c")` doesn't call it.

- [ ] **Step 2: Run it to verify it fails**

  Run: `npx vitest run tests/reveal-store.test.ts`
  Expected: FAIL — cannot find module `lib/reveal-store`.

- [ ] **Step 3: Implement** `lib/reveal-store.ts`, then `useRevealed` with `useSyncExternalStore` (server snapshot `false`), then the `NewsRow` changes:
  - spoiler cover uses `useRevealed(item.id)` instead of local state (focus move on reveal stays);
  - meta line: `Updated` mark (`<span className="nf-updated">Updated</span>`) when `item.correction` is set, after the spoiler mark;
  - the fix line reads `<b>Update:</b> {correction}`; `.nf-fix` becomes 4px white left border, `padding: 2px 0 2px 12px`, 14px/700, `--paper` text (prototype line 380);
  - foot gains a `Link to this` anchor, `href={"/news#" + item.id}`, after the more link;
  - `when="clock"`: `<time className="nf-ago">14:20</time>` when `clockLabel` returns text, nothing otherwise.
  - Foot link styles (`.nf-list .nf-foot a`) also apply inside `.nw-list`.

- [ ] **Step 4: Run tests and check Home in the browser**

  Run: `npx vitest run tests/reveal-store.test.ts` → PASS; `npm run typecheck` → no errors.
  Browser (dev server, 390px): Home's rows open and close as before; a spoiler row's cover still wipes away and focus lands on the text; the row with a correction (`anna-kit`) shows `Updated` and the `Update:` line.

- [ ] **Step 5: Commit**

  ```bash
  git add lib/reveal-store.ts components/news/useRevealed.ts components/news/NewsRow.tsx app/select.css tests/reveal-store.test.ts
  git commit -m "feat(news): shared spoiler reveals, Updated mark, item links"
  ```

---

### Task 3: The colour band under the phone top bar

**Files:**
- Modify: `lib/nav.ts`
- Modify: `components/shell/TopBar.tsx`
- Modify: `app/select.css`
- Test: `tests/nav.test.ts`

**Interfaces:**
- Produces: `hasBand(pathname: string): boolean` in `lib/nav.ts` — true for `/news` (and `/news/`), false for `/`, `/banners`, `/newsletter`. Later plans add pages to its list.

- [ ] **Step 1: Write the failing test** in `tests/nav.test.ts` for the four paths above.
- [ ] **Step 2: Run it** — `npx vitest run tests/nav.test.ts` → FAIL, `hasBand` is not exported.
- [ ] **Step 3: Implement** `hasBand`; in `TopBar`, when `hasBand(pathname)`, render `<div className="sh-band" aria-hidden="true" />` before the phone bar, and don't hide the bar on scroll (`useBarHidden(enabled)` returns `false` when disabled). CSS: `.sh-band { position: fixed; top: 0; left: 0; right: 0; height: var(--bar-h); z-index: 59; background: var(--el); pointer-events: none; transition: background-color 520ms; }`, hidden at 1024px and up, transition off under reduced motion.
- [ ] **Step 4: Run** `npx vitest run tests/nav.test.ts` → PASS.
- [ ] **Step 5: Commit**

  ```bash
  git add lib/nav.ts components/shell/TopBar.tsx app/select.css tests/nav.test.ts
  git commit -m "feat(shell): colour band under the phone bar on News"
  ```

---

### Task 4: The News page

**Files:**
- Create: `components/news/NewsPage.tsx`
- Create: `app/news-select.css`
- Modify: `app/news/page.tsx`
- Modify: `app/home-select.css` → move the `.hf-code*` and `.hf-press` rules to `app/select.css` so the code tile works off Home
- Modify: `app/select.css` (the bar-height padding rule skips `.nw` like `.home`)

**Interfaces:**
- Consumes: everything Task 1 produces; `NewsRow` (Task 2) with `open`, `onToggle`, `when="clock"`; `CodeTile` from `components/HomeCodes.tsx`; `newestFirst`.
- Produces: `NewsPage({ items, version, buildNow, startedAt, codes })` — `items: NewsItem[]` newest first, `startedAt: string | null` (first phase's `startsAt` from `buildHero()`), `codes` as Home passes to `CodeTile`.

- [ ] **Step 1: Build the page.** Behaviour, all from the spec:
  - Header `.nw-head`, full width in `--el` with `--ink` text: `<h1>News</h1>` (display font, 64px), the summary (17px/700), and the tab group (`role="group" aria-label="Show"`, buttons with `aria-pressed`). Tab pill: white, 2.5px ink border, 4px padding, 2px gap; each tab `flex: 1 1 0`, 8px 2px padding, 14px/900, black with white text when on; `:active` scales to .92 (prototype lines 82–83).
  - The tab starts at All on every visit (component state, never saved).
  - Snapshot: after mount, read `NEWS_SEEN_KEY` once into a ref (try/catch → `null`), so the line and title stay put for the visit. Static HTML renders as a first visit.
  - Save: on unmount and on `pagehide`, write `nextSeen(snapshot-or-stored, items, Date.now())` (try/catch).
  - Rows from `newsRows(items, tab, snapshot, clock ?? buildNow)` with `useNow(60_000)`: day headings `<h2 className="nw-day">` sticky at `top: var(--bar-h)`, 2px white bottom border, day in display font 20px, sub 13px/700 grey; the line `<p className="nw-line">` with an `--el` pill and a 3px `--el` rule; items are `NewsRow when="clock"`.
  - Empty tab: `newsEmptyText` (17px/700), plus `CodeTile` on Codes. `hasStandingCode` is whether `newestLiveCode(codes, now)` returns a code.
  - Foot `newsFootText(version, startedAt)` (14px/500, grey) when the tab has rows.
  - Hash: on mount and on `hashchange`, `hashTarget(location.hash, items)`; a hit sets tab All, opens that row, then scrolls it into view (`scroll-margin-top: 128px`) and focuses its button with `preventScroll`.
  - Layout: header and list break out to full width like Home (`main:has(.nw) { container-type: inline-size }`, `100cqw`); the header runs under the phone bar (84px top padding, cancels main's top padding) and starts right under the desktop bar; content column max 640px centred; rows have 16px side padding.
- [ ] **Step 2: `app/news/page.tsx`** renders `<NewsPage>` with `newestFirst(news)`, `bannerMeta.version`, `BUILD_NOW`, `buildHero().phases[0]?.startsAt ?? null`, the active codes, and imports `../news-select.css`. Keep the metadata.
- [ ] **Step 3: Verify**
  - `npm run verify` → passes.
  - Browser at 390×844: header colour runs under the bar with no black gap; scrolling keeps day headings under the band; tabs switch; Codes tab shows the empty text and the code tile; Copy copies.
  - Set `localStorage["wuwa-news-seen"]` to `{"upTo": <Nov 28 12:00 ms>, "on": <Nov 27 21:00 ms>}`, reload: the line `Your last visit, Fri Nov 27` sits above the first older item and the title counts the newer items. Navigate to Home and back: the title says `Nothing new since your last visit.` and there's no line.
  - Reload on `/news` with storage set, then close by reloading again: the saved `upTo` moved forward (Review Focus 5, via `pagehide`).
  - `/news#anna-kit` opens that row below the sticky heading; `/news#nope` does nothing.
  - 320×640: the five tabs fit on one line (Review Focus 1). If they don't, step the tab text down to 13px under 360px.
  - 1280×800: header sits under the black bar, headings stick under it, column centred.
  - Tapping News in the dock while on `/news` scrolls back to the tabs (existing `toTop`).
- [ ] **Step 4: Commit**

  ```bash
  git add components/news/NewsPage.tsx app/news-select.css app/news/page.tsx app/home-select.css app/select.css
  git commit -m "feat(news): the News page — tabs, day groups, last-visit line, empty tabs"
  ```

---

### Task 5: Home's "N new" pill

**Files:**
- Create: `components/news/NewPill.tsx`
- Modify: `components/home/HomeFeed.tsx`
- Modify: `app/page.tsx`
- Modify: `app/home-select.css`

**Interfaces:**
- Consumes: `NEWS_SEEN_KEY`, `parseSeen`, `countNew` (Task 1).
- Produces: `NewPill({ publishedAt }: { publishedAt: string[] })` — reads storage after mount (try/catch), renders nothing in the static HTML, with no saved visit, or at zero; otherwise `<span className="hf-new">{n} new</span>`. `HomeFeed` gains `newsAt: string[]` (every item's `publishedAt`), and the News heading sits in a flex row with the pill (10px gap; pill `--el` background, ink text, 3px 10px padding, 13px/900).

- [ ] **Step 1: Build it** (logic is Task 1's `countNew`; the component only reads storage).
- [ ] **Step 2: Verify**
  - `npm run verify` → passes.
  - Browser: no storage → no pill. Storage at Nov 28 12:00 → `N new` where N matches `/news`'s title. Open `/news`, go back Home → pill gone.
  - Storage set to `garbage` → no pill, no console errors (Review Focus 3).
- [ ] **Step 3: Commit**

  ```bash
  git add components/news/NewPill.tsx components/home/HomeFeed.tsx app/page.tsx app/home-select.css
  git commit -m "feat(home): N new pill on the News heading"
  ```
