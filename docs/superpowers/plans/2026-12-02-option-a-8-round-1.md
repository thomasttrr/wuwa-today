# Option A plan 8, round 1: the old pages in the new look Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move Version, Teams, Beginner, Outfits, Echo sets, Glossary, Graphics settings and Leaks into the new look, fold Version 4.0, the 4 Beginner subpages, Phase 2, Save for 4.0 and Pre-farm into them with redirects, and give the site the new footer and skip link.

**Architecture:** Shared pieces first: the Quiet footer and skip link in `app/layout.tsx`, a `TabRail` lifted out of Banners, and a `Sheet` plus `CardStrip`. Version and Teams get their tab logic as pure functions (`lib/version-page.ts`, `lib/teams-page.ts`) and new page sheets. Beginner, Echo sets, Glossary, Graphics settings and Leaks become `app/<page>/guide.ts` data on `GuidePage`, which grows four section kinds (`sets`, `switch`, `claims`, `cards`), row ids and shared chips. Each page's old stylesheet is deleted with its page. Retired routes become redirects in `vercel.json` and `next.config.js`. The shared old layer (six sheets, three fonts, `body.og`, old components) stays until round 2.

**Tech Stack:** Next.js 16.4.6 static export, React 19, TypeScript, Vitest (node environment), hand-written CSS.

**Spec:** `docs/superpowers/specs/2026-12-02-option-a-8-old-pages-design.md` (approved by Tom, Dec 2). Look mockups: https://claude.ai/artifact/GZ8i5rEyqdTZi9C8DeURbu. Round 2 (clean-up) gets its own plan after this round is live.

## Global Constraints

- Copy rules: no em dashes, middle dots or arrows in visible copy; sentence case; no caps eyebrows. Old prose moved into the new pages is rewritten to these rules; facts don't change.
- Images only from `public/`. No new image files, no downloads, no new npm packages.
- Server time (UTC+8) for every date and time. Use `lib/dates.ts` (`formatServerDay`, `formatServerWeekday`, `relSpan`, `serverDaysTo`).
- Reduced motion turns off every new transition and smooth scroll.
- Hand-formatted at about 140 columns. Never run prettier. Files may be CRLF: scripts normalise EOL.
- Specificity: `body.rs .<root> a { color: inherit; text-decoration: none }` outranks plain link classes, so page link and hover rules need `body.rs .<root> …` in front.
- No slop in any new or changed sheet: no `backdrop-filter`, no gradients, no `box-shadow` except focus rings, no font family but `var(--font-display)` and `var(--font-body)`. Pinned by `tests/plan8-css.test.ts` (Task 1), which every page task extends.
- Use the system as it stands: tokens from `app/select.css`, the split kit (`split`, `split-head`, `split-body`, `SplitIndex`, `useScrollSpy`), face tiles (`components/guide/FaceTile.tsx`), the guide header, chips and rows. No page gets its own sticky offsets, chip styles or header sizes.
- Header colour: Home pick (`--el`) on every page, except Version (its tab's lead, as Banners). Every rebuilt route joins `BAND_PAGES` in `lib/nav.ts`; each page task adds `expect(hasBand("<route>")).toBe(true)` to `tests/nav.test.ts` in its Step 1.
- Desktop (from 1024px): every page is split like plan 7; art in the left half only on Version.
- Redirects: every one goes in `vercel.json` and `next.config.js` with `permanent: true`; `npm run check` (`checkRedirects`) keeps them equal.
- Links in data (`data/news.json` `link`) must point at a page that exists (`checkNews`); fix them when a route goes.
- Anchors other code links to must keep working: `/echo-sets#set-<id>`, `/glossary#term-<slug>`, `/outfits#<id>`, `/teams#team-<id>`, `/teams#wastes`, `/banners#afford`, `/banners#who`.
- Checks per task: `npm run verify` (check, typecheck, lint, test). `npm run build` at the end of every task that adds or removes a route, and in Task 16; stop the dev server first. The page count drops from 97 to 89 over the round; each task states its count.
- Browser checks: `preview_start` name "dev". Sizes 375×812, 669×951, 466×678, 890×626, 1024×768, 1280×800, 1280×600. No sideways scroll (`document.documentElement.scrollWidth <= innerWidth`). The pane is hidden: finish animations with `document.getAnimations().forEach(a => { try { a.finish(); } catch {} })` and scroll with `behavior: 'instant'`.
- Git: commit on `feat/option-a`. Never stage `.superpowers/` or `.playwright-mcp/`. Every commit uses the remote's noreply identity and ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`:
  ```bash
  N="$(git log -1 --format=%an origin/feat/option-a)"; E="$(git log -1 --format=%ae origin/feat/option-a)"
  GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit -q -F - <<'MSG'
  …
  MSG
  [ "$(git log -1 --format=%ae)" = "$E" ] && [ "$(git log -1 --format=%ce)" = "$E" ] && echo "identity ok"
  ```
  No push to main, no PR, without Tom saying so in that turn. Merge `origin/main` into the branch before any push (Muse commits data there).

## Review Focus

1. **Old links land on the right thing.** `/version-4-0`, `/beginner/convene-guide`, `/phase-2`, `/save-for-40`, `/pre-farm` and today's in-page anchors (`/beginner/start-here#milestones` becomes `/beginner#first-week`, but `/beginner#milestones` must still land) open the right page, tab and section, on phone and desktop, under the bar. Pinned by Task 5's `openingTab` hash tests, Task 7's `modeForHash` tests, Task 9's alias test, Task 14's `phaseForHash` tests, and Task 16's redirect table test.
2. **Version on and after launch day** (Dec 22, 00:00 server time): no blank tab, never two "Live now" tabs, the 4.0 tab stays when Muse adds 4.0's banners before launch. Pinned by Task 4's four-state tests and the "page doesn't read `nextVersionPending`" test.
3. **A reader's saved state carries over:** the Teams roster (`useRoster`, same key), the Home pick's colour, quest ticks. Pinned by Task 8's roster-key test and the colour checks in each page's browser step.
4. **Search and in-site links still resolve** after routes go: every search entry, nav item, guide link and news link points at a page and anchor that exists. Pinned by the extended `resolves()` in `tests/search.test.ts` (Tasks 6, 9, 11, 15), `checkGuide`'s link check, and `npm run check`'s news link check.
5. **Long or odd data doesn't break the layout:** a team name or outfit name that's long, a shelf with 85 items, a Resonator with no official card, a version with no written preview. Pinned by Task 3's no-card test, Task 4's no-preview test, Task 10's shelf preview test, and the no-sideways-scroll browser checks.

---

## File structure

| Path | Job |
| --- | --- |
| `app/layout.tsx` | Quiet footer (`.ft`), new skip link (`.skip`) |
| `app/select.css` | shared new pieces: footer, skip link, `rail-*`, `sheet`, `cards` |
| `components/shell/TabRail.tsx` | bars + tab cards + keyboard, used by Banners and Version |
| `components/shell/Sheet.tsx` | native `<dialog>` sheet (bottom sheet on phones, card on desktop) |
| `components/shell/CardStrip.tsx` | official cards in a strip; a tap opens a `Sheet` |
| `lib/version-page.ts` | Version rail: tabs, opening tab, hashes, launch row |
| `app/version/page.tsx`, `app/version/VersionPage.tsx`, `app/version/Preview40.tsx`, `app/version/version-select.css` | the merged Version page |
| `lib/teams-page.ts` | Teams mode tabs and hashes |
| `components/TeamsExplorer.tsx`, `app/teams/page.tsx`, `app/teams/teams-select.css` | Teams in mode select |
| `lib/guide.ts`, `components/guide/GuidePage.tsx`, `components/guide/GuideSections.tsx`, `app/guide-select.css` | template: row ids, shared chips, `sets`, `switch`, `claims`, `cards` |
| `app/{beginner,glossary,echo-sets,graphics-settings,leaks}/guide.ts` | each guide's content as data |
| `app/outfits/shelves.ts`, `app/outfits/Wardrobe.tsx`, `app/outfits/outfits-select.css` | Showroom |
| `lib/banners-page.ts`, `components/banners/*` | `#phase-N`, "What to farm" links |
| `lib/nav.ts`, `lib/site-pages.ts`, `app/sitemap.ts`, `vercel.json`, `next.config.js` | menu, search pages, sitemap, redirects |
| `tests/plan8-css.test.ts` | the no-slop guard over every sheet this round touches |

---

### Task 1: Quiet footer and skip link

**Files:**
- Modify: `app/layout.tsx:111-145` (skip link, footer), `app/select.css` (append `.skip`, `.ft` rules)
- Create: `tests/plan8-css.test.ts`, `tests/footer.test.ts`
- Modify: `lib/nav.ts` (add `footerGroups`)

**Interfaces:**
- Produces: `footerGroups(version: string): { group: NavGroup; items: { href: string; label: string }[] }[]` in `lib/nav.ts`, groups in `NAV_GROUPS` order, empty groups left out.
- Produces: `tests/plan8-css.test.ts` exporting nothing; it holds `const SHEETS: string[]` (start: `["app/select.css"]`) that later tasks append to, and one `it` per rule below.

- [ ] **Step 1: Write the failing tests.** `tests/footer.test.ts`:

```ts
it("lists every nav page under its group, in menu order, with the version filled in", () => {
  const g = footerGroups("3.8");
  expect(g.map((x) => x.group)).toEqual(NAV_GROUPS.filter((n) => NAV_ITEMS.some((i) => i.group === n)));
  expect(g.flatMap((x) => x.items.map((i) => i.href))).toEqual(NAV_GROUPS.flatMap((n) => NAV_ITEMS.filter((i) => i.group === n).map((i) => i.href)));
  expect(g[0].items.find((i) => i.href === "/version")?.label).toBe("Version 3.8");
});
```

`tests/plan8-css.test.ts` (uses `rules`, `find`, `DESK` from `tests/css-rules.ts`):

```ts
const SHEETS = ["app/select.css"];
it.each(SHEETS)("%s has no blur, gradients, heavy shadows or stray fonts", (f) => {
  for (const r of rules(f)) {
    expect(r.body, r.sel).not.toMatch(/backdrop-filter|linear-gradient|radial-gradient/);
    const shadow = /box-shadow:\s*([^;]+)/.exec(r.body)?.[1];
    if (shadow && shadow.trim() !== "none") expect(r.sel, "shadow outside a focus rule").toMatch(/focus/);
    const font = /font-family:\s*([^;]+)/.exec(r.body)?.[1];
    if (font) expect(font.trim()).toMatch(/^var\(--font-(display|body)\)$/);
  }
});
it("hides the skip link until it has focus, then shows an ink pill over the bar", () => {
  const css = rules("app/select.css");
  expect(find(css, ".skip")[0].body).toMatch(/translate|clip|top:\s*-/);
  const f = find(css, ".skip:focus-visible")[0].body;
  expect(f).toMatch(/background:\s*var\(--ink\)/);
  expect(f).toMatch(/color:\s*var\(--paper\)/);
  expect(f).toMatch(/z-index:\s*\d{3,}/);
});
it("gives the footer two columns of links on an ink ground, no colour band", () => {
  const css = rules("app/select.css");
  expect(find(css, ".ft")[0].body).toMatch(/background:\s*var\(--ink\)/);
  expect(find(css, ".ft-index")[0].body).toMatch(/grid-template-columns:\s*(1fr 1fr|repeat\(2,\s*1fr\))/);
});
```

- [ ] **Step 2: Run them.** `npx vitest run tests/footer.test.ts tests/plan8-css.test.ts`. Expected: FAIL (`footerGroups` not exported; `.skip` and `.ft` not found). If the no-slop rule fails on existing `select.css` rules, record each as a ledger ruling and narrow the check to the selectors this round adds (prefix list `.skip`, `.ft`, `.rail`, `.sheet`, `.cards`), rather than editing approved plan 7 rules.

- [ ] **Step 3: Implement.** `footerGroups` in `lib/nav.ts`. In `app/layout.tsx`: the skip link becomes `<a className="skip" href="#main">Skip to content</a>`; the footer becomes `<footer className="ft">` holding `<nav className="ft-index" aria-label="Site" id="site-index">` with one `<div className="ft-group">` per `footerGroups(version)` entry (an `h2` with the group name, then a `ul` of `Link prefetch={false}`), then the disclaimer paragraph word for word as today. Drop `.container` wrappers from the footer only (`main` keeps its `.container` until round 2). Rules in `app/select.css`: footer padding 48px 16px 96px on phone (clear of the dock), 2.5px `--grey-18` top rule, group heads Dela 15px paper, links Zen 700 14px `--grey-64`, paper on hover with no underline, 8px row gap; from 1024px the footer sits under `split-body`'s column (left padding matches the split's right half) with four groups in one row. Skip link: off-screen until `:focus-visible`, then fixed at top 8px left 8px, 44px tall, radius 999px, ink on paper text, z-index above the bar.

- [ ] **Step 4: Run** `npx vitest run tests/footer.test.ts tests/plan8-css.test.ts`, then `npm run verify`. Expected: PASS.

- [ ] **Step 5: Browser check.** `/`, `/news`, `/characters/chisa` at 375×812 and 1280×800: footer columns, disclaimer, no band of colour, links go where the menu goes; Tab from the top shows the skip pill, Enter moves focus to `#main`. With JS off (`javascript_tool` can't do that: check the HTML of `/` contains `id="site-index"` with every nav href).

- [ ] **Step 6: Commit** `feat(shell): the Quiet footer and a new-look skip link`.

### Task 2: TabRail out of Banners

**Files:**
- Create: `components/shell/TabRail.tsx`, `tests/rail-css.test.ts`
- Modify: `components/banners/BannersPage.tsx:257-286`, `app/banners/banners-select.css:39-72,411-413,454`, `app/select.css`, `tests/plan8-css.test.ts` (no new sheet; `select.css` is listed)

**Interfaces:**
- Produces: `TabRail` default export with props `{ tabs: readonly { id: string; top: string; name: string; left: string; fill: number }[]; selected: number; onPick: (i: number) => void; label: string; idPrefix: string; panelId: string }`. Renders `.rail-bars` (aria-hidden) and a `div.rail-tabs[role=tablist]` of `button.rail-tab` with ids `${idPrefix}-${i}`, `aria-controls={panelId}`, roving `tabIndex`, Arrow/Home/End moving and focusing.
- Produces: classes `.rail-bars`, `.rail-tabs`, `.rail-tab`, `.rail-top`, `.rail-name`, `.rail-left` in `app/select.css`.

- [ ] **Step 1: Write the failing test** `tests/rail-css.test.ts`. Copy today's declarations for `.bn-bars`, `.bn-bars > span`, `.bn-bars i`, `.bn-tabs`, `.bn .bn-tab`, `.bn .bn-tab[aria-selected="true"]`, `.bn-tab:active`, `.bn-tab > span`, `.bn-tab-top, .bn-tab-left`, `.bn-tab-top`, `.bn-tab-left`, `.bn-tab-name` and their narrow-screen (`banners-select.css:411-413`) and reduced-motion entries into a `BEFORE` table in the test (read them from the file at the commit before this task, `git show HEAD:app/banners/banners-select.css`, and paste the literal bodies). Assert each maps to the `rail-` selector in `app/select.css` with the same declarations (normalise whitespace), and that `banners-select.css` no longer defines any `.bn-tab` or `.bn-bars` rule.

- [ ] **Step 2: Run** `npx vitest run tests/rail-css.test.ts`. Expected: FAIL (no `.rail-*` rules).

- [ ] **Step 3: Implement.** Move the rules, renamed, into `app/select.css` (the `.bn .bn-tab` pair becomes `.rail .rail-tab` with the root class `rail` on the wrapper `TabRail` renders, so specificity matches). `TabRail` owns the keyboard handler and the focus-after-move effect now in `BannersPage` (lines 197-212); `BannersPage` passes `tabs`, `selected={tab}`, `onPick={step}`, `label="Banner phases"`, `idPrefix="bn-tab"`, `panelId="bn-panel"`. `aria-labelledby` on the panel stays `bn-tab-${tab}`.

- [ ] **Step 4: Run** `npx vitest run tests/rail-css.test.ts tests/banners-page.test.ts`, then `npm run verify`. Expected: PASS.

- [ ] **Step 5: Browser check.** Before Step 3, screenshot `/banners` at 375×812, 669×951 and 1280×800. After, the same shots must match: identical rail; arrows move between tabs; swipe still changes phase.

- [ ] **Step 6: Commit** `refactor(banners): lift the phase rail into TabRail`.

### Task 3: Sheet and CardStrip

**Files:**
- Create: `components/shell/Sheet.tsx`, `components/shell/CardStrip.tsx`, `lib/cards.ts`, `tests/cards.test.ts`
- Modify: `app/select.css` (`.sheet*`, `.cards*`), `tests/plan8-css.test.ts`

**Interfaces:**
- Produces: `Sheet` default export `{ open: boolean; onClose: () => void; label: string; children: ReactNode }`: native `<dialog>` opened with `showModal()`, closed on Escape, backdrop click and a close button labelled "Close"; bottom sheet under 1024px, centred card (max 560px) from 1024px. Focus returns to the opener.
- Produces: `lib/cards.ts`: `interface StripCard { name: string; art: string | null; alt: string; element: string | null; lines: { label: string; text: string }[] }` and `cardFace(c: StripCard): { kind: "art"; src: string; alt: string } | { kind: "plain"; color: string; name: string }` (plain uses `elementColor(c.element ?? "")`, which falls back to `#a7a9b4`).
- Produces: `CardStrip` default export `{ cards: readonly StripCard[]; label: string }`: a `ul.cards` of buttons; a tap opens a `Sheet` titled with the card's name showing `lines` as label/text rows.

- [ ] **Step 1: Write the failing tests** `tests/cards.test.ts`:

```ts
it("uses the official card when there is one", () => {
  expect(cardFace({ name: "Anna", art: "/images/leaks/official-card-anna.webp", alt: "Anna", element: "Fusion", lines: [] }))
    .toEqual({ kind: "art", src: "/images/leaks/official-card-anna.webp", alt: "Anna" });
});
it("gives a Resonator with no card a plain card in their colour, or the fallback grey", () => {
  expect(cardFace({ name: "Lucielle", art: null, alt: "", element: "Havoc", lines: [] })).toEqual({ kind: "plain", color: elementColor("Havoc"), name: "Lucielle" });
  expect(cardFace({ name: "Mystery", art: null, alt: "", element: null, lines: [] })).toEqual({ kind: "plain", color: "#a7a9b4", name: "Mystery" });
});
```

CSS assertions in the same file: `.cards` is a flex row with `overflow-x: auto` and `scroll-snap-type: x mandatory` under 1024px and `flex-wrap: wrap` from 1024px; each card is 132px wide with `aspect-ratio: 132 / 235`; `.sheet` sits at the bottom under 1024px (`margin-bottom: 0` or `inset: auto 0 0`) and is centred from 1024px; `.sheet::backdrop` uses a flat colour (no blur).

- [ ] **Step 2: Run** `npx vitest run tests/cards.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement** `lib/cards.ts`, `Sheet`, `CardStrip` and the CSS. Card: radius 14px, a 4px element-colour bottom stripe, name in an ink pill under the card (face-tile language), `object-fit: cover`. Sheet: ink ground, 2.5px paper top rule, radius 20px 20px 0 0 on phone, Dela 22px title, rows as guide rows. Under reduced motion the sheet appears without its slide.

- [ ] **Step 4: Run** `npx vitest run tests/cards.test.ts tests/plan8-css.test.ts`, then `npm run verify`. Expected: PASS.

- [ ] **Step 5: Commit** `feat(shell): Sheet and CardStrip`.

### Task 4: Version rail logic

**Files:**
- Create: `lib/version-page.ts`, `tests/version-page.test.ts`

**Interfaces:**
- Consumes: `formatServerDay`, `formatServerWeekday`, `relSpan`, `serverDaysTo` from `lib/dates.ts`; `V4_VERSION` from `lib/v4-cast.ts`.
- Produces (all exported from `lib/version-page.ts`):
  - `interface VersionSpan { version: string; startsAt: string; endsAt: string }`
  - `interface VersionTab { id: string; version: string; preview: boolean; top: string; name: string; left: string; fill: number }`
  - `const VERSION_PREVIEWS: readonly string[] = [V4_VERSION]`: versions with a written preview.
  - `tabHash(version: string): string`: `"4.0"` gives `"4-0"`.
  - `versionTabs(current: VersionSpan, next: { version: string; launchAt?: string } | null, previews: readonly string[], now: number): VersionTab[]`
  - `openingTab(tabs: readonly VersionTab[], hash: string, now: number, next: { launchAt?: string } | null): number`
  - `nextLaunchRow(next: { version: string; launchAt?: string } | null, previews: readonly string[]): string | null`

Rules: the current tab is "Live now" with `relSpan(end - now) + " left"` and a progress fill until its end or the next launch, whichever comes first; after that it reads "Ended", `formatServerDay(endsAt)`, fill 100. The next tab exists only when `next.launchAt` is set and `previews` includes `next.version`: before launch "From <day>", "in N days" (`serverDaysTo`, singular "day"), fill 0; from launch "Out now", "Notes not in yet", fill 100. `name` is the version. `openingTab`: a hash equal to a tab's `id` wins; else the next tab once its launch has passed; else 0.

- [ ] **Step 1: Write the failing tests** `tests/version-page.test.ts`:

```ts
const CURRENT = { version: "3.8", startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" };
const NEXT = { version: "4.0", launchAt: "2026-12-22T00:00:00+08:00" };
const at = (iso: string) => Date.parse(iso);
const DEC2 = at("2026-12-02T12:00:00+08:00");
const LAUNCHED = at("2026-12-22T12:00:00+08:00");

it("before launch: 3.8 live, 4.0 coming", () => {
  const [now, next] = versionTabs(CURRENT, NEXT, ["4.0"], DEC2);
  expect(now).toMatchObject({ id: "3-8", name: "3.8", preview: false, top: "Live now", left: `${relSpan(at(CURRENT.endsAt) - DEC2)} left` });
  expect(now.fill).toBeGreaterThan(0);
  expect(next).toMatchObject({ id: "4-0", name: "4.0", preview: true, top: "From Dec 22", left: "in 20 days", fill: 0 });
  expect(openingTab(versionTabs(CURRENT, NEXT, ["4.0"], DEC2), "", DEC2, NEXT)).toBe(0);
});
it("keeps the 4.0 tab when 4.0's banners are added before launch (it never reads banners)", () => {
  expect(versionTabs(CURRENT, NEXT, ["4.0"], DEC2)).toHaveLength(2);
});
it("launch day, before the site moves to 4.0: 3.8 ended, 4.0 out now and open first", () => {
  const tabs = versionTabs(CURRENT, NEXT, ["4.0"], LAUNCHED);
  expect(tabs[0]).toMatchObject({ top: "Ended", left: "Dec 21", fill: 100 });
  expect(tabs[1]).toMatchObject({ top: "Out now", left: "Notes not in yet", fill: 100 });
  expect(openingTab(tabs, "", LAUNCHED, NEXT)).toBe(1);
  expect(openingTab(tabs, "3-8", LAUNCHED, NEXT)).toBe(0);
});
it("after the site moves to 4.0: one live tab", () => {
  const tabs = versionTabs({ version: "4.0", startsAt: NEXT.launchAt, endsAt: "2027-02-01T11:59:00+08:00" }, null, ["4.0"], LAUNCHED);
  expect(tabs).toHaveLength(1);
  expect(tabs[0]).toMatchObject({ id: "4-0", top: "Live now", preview: false });
});
it("never shows two Live now tabs", () => {
  for (let t = at("2026-12-01T00:00:00+08:00"); t < at("2026-12-24T00:00:00+08:00"); t += 3_600_000)
    expect(versionTabs(CURRENT, NEXT, ["4.0"], t).filter((x) => x.top === "Live now").length).toBeLessThanOrEqual(1);
});
it("a next version with no written preview gets no tab, only a launch row", () => {
  const n41 = { version: "4.1", launchAt: "2027-02-02T00:00:00+08:00" };
  expect(versionTabs(CURRENT, n41, ["4.0"], DEC2)).toHaveLength(1);
  expect(nextLaunchRow(n41, ["4.0"])).toBe(`Version 4.1 launches ${formatServerWeekday(n41.launchAt)}`);
  expect(nextLaunchRow(NEXT, ["4.0"])).toBeNull();
  expect(nextLaunchRow({ version: "4.1" }, ["4.0"])).toBeNull();
});
it("opens a tab from its hash", () => {
  expect(openingTab(versionTabs(CURRENT, NEXT, ["4.0"], DEC2), "4-0", DEC2, NEXT)).toBe(1);
  expect(openingTab(versionTabs(CURRENT, NEXT, ["4.0"], DEC2), "nope", DEC2, NEXT)).toBe(0);
});
```

- [ ] **Step 2: Run** `npx vitest run tests/version-page.test.ts`. Expected: FAIL (module not found).

- [ ] **Step 3: Implement** `lib/version-page.ts` to the rules above.

- [ ] **Step 4: Run** the file again. Expected: PASS.

- [ ] **Step 5: Commit** `feat(version): the version rail as pure functions`.

### Task 5: Version page, rail and live tab

**Files:**
- Create: `app/version/VersionPage.tsx` (client), `app/version/version-select.css`
- Modify: `app/version/page.tsx` (server: assemble data, render `VersionPage`), `app/version/VersionClock.tsx`, `PhaseStatus.tsx`, `LaunchChecklist.tsx` (restyle or fold in), `lib/nav.ts` (`BAND_PAGES` gains `/version`), `tests/nav.test.ts`, `tests/plan8-css.test.ts`, `tests/version-page.test.ts`
- Delete: `app/version/version.css`

**Interfaces:**
- Consumes: `versionTabs`, `openingTab`, `tabHash`, `nextLaunchRow`, `VERSION_PREVIEWS` (Task 4); `TabRail` (Task 2); `featuredChar`, `leakLead` from `lib/banners-page.ts`; `SplitIndex`, `useScrollSpy`.
- Produces: `VersionPage` props `{ current: VersionSpan; next: { version: string; launchAt?: string } | null; live: ReactNode; preview: ReactNode | null; liveIndex: IndexRow[]; previewIndex: IndexRow[]; liveLead: { color: string; art: string | null; face: string | null }; previewLead: { color: string; art: string | null } | null; buildNow: number }`. `live` and `preview` are server-rendered section trees passed as props.

- [ ] **Step 1: Write the failing tests.** In `tests/nav.test.ts`: `hasBand("/version")` is true. In `tests/plan8-css.test.ts`: add `"app/version/version-select.css"` to `SHEETS`. New `it`s in `tests/version-page.test.ts`: `app/version/version.css` no longer exists, and no file under `app/version` contains `className="vo-` or `og-`; the page never reads the banners-gated next version, so the 4.0 tab survives Muse adding 4.0's banners early:

```ts
const src = ["app/version/page.tsx", "app/version/VersionPage.tsx"].map((f) => fs.readFileSync(f, "utf8")).join("\n");
expect(src).not.toMatch(/nextVersionPending|leakNext|nextVersionLaunched/);
```

- [ ] **Step 2: Run** `npx vitest run tests/nav.test.ts tests/version-page.test.ts tests/plan8-css.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.** `page.tsx` keeps today's build-time data (`phases`, `versionNotes`, events, codes, cosmetics, newcomer) and renders the live sections in the new look: What's new (`id="new"`, alias span `vo-new`: the newcomer spotlight with their render), What changed (`id="changes"`, alias `vo-changes`: version notes as guide rows), Events (`id="events"`, alias `vo-events`: grouped rows linking to `/events#<id>` for quest events), Codes (`id="codes"`, alias `vo-codes`: `HomeCodes` as today), Cosmetics (`id="cosmetics"`, alias `vo-cosmetics`: a row of the version's outfits linking to `/outfits#<id>`). Today's banners section becomes one guide row "Banners" linking to `/banners`; `nextLaunchRow` (when non-null) is a row above it. The launch checklist renders at the top of the live tab while `launchSectionActive(BUILD_NOW)`. `VersionPage` renders the header (`h1` "Version", `TabRail` with `label="Versions"`, `idPrefix="vr-tab"`, `panelId="vr-panel"`, `SplitIndex` of the selected tab's index), the colour (`--vr` from the selected tab's lead: the live tab's `featuredChar` for the live phase, the preview tab's `leakLead().color`), the desktop art in `.vr-art` placed as Banners' `.bn-art`, and the panel. Opening tab: `openingTab(tabs, hashId(), now, next)` after hydration and on `hashchange`; the static HTML shows tab 0. Header, chips-bar offsets, rows and index reuse the guide and split classes; `version-select.css` holds only the root colour, art and panel spacing.

- [ ] **Step 4: Run** `npm run verify`. Expected: PASS.

- [ ] **Step 5: Browser check** at all sizes: rail, colours, art on desktop only, `/version#vo-codes` lands on Codes, `/version#4-0` opens the 4.0 tab (its panel is empty until Task 6). The launch-day states rest on Task 4's tests; the pane can't fake the clock before load.

- [ ] **Step 6: Commit** `feat(version): the Version page in the new look, with a version rail`.

### Task 6: The 4.0 preview tab, and /version-4-0 retired

**Files:**
- Create: `app/version/Preview40.tsx` (server component: today's `/version-4-0` content)
- Modify: `app/version/page.tsx` (pass `preview` when `VERSION_PREVIEWS.includes(nextVersion.version)`), `next.config.js`, `vercel.json`, `lib/site-pages.ts`, `app/sitemap.ts`, `data/news.json` (6 links), `tests/search.test.ts` (`resolves()`), `tests/version-page.test.ts`
- Delete: `app/version-4-0/page.tsx`, `app/version-4-0/version-4-0.css`

**Interfaces:**
- Consumes: `CardStrip`, `StripCard` (Task 3).
- Produces: `PREVIEW_40_INDEX: IndexRow[]` exported from `Preview40.tsx` (ids `embers`, `trailer`, `seven`, `drip`, `gameplay`, `confirmed`, `next`).

- [ ] **Step 1: Write the failing tests.** `tests/version-page.test.ts`: the seven `StripCard`s built in `Preview40.tsx` (export them as `SEVEN`) have the names Anna, April, Gordia, and the four others in today's order, each with an `art` file that exists in `public/`, and `lines` labelled "Tagline", "Revealed", "Notes", "Tacet Mark" with today's values (copy the expected names and tagline strings from `app/version-4-0/page.tsx` `CAST` before deleting it). `tests/search.test.ts`: `resolves()` accepts `/version#3-8`, `/version#4-0` and the alias ids above; the guide-pages list holds `{ href: "/version#4-0", label: "Version 4.0" }`. A redirect test in `tests/data-rules.test.ts` style: both config files hold `/version-4-0` to `/version#4-0`, permanent.

- [ ] **Step 2: Run** `npx vitest run tests/version-page.test.ts tests/search.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.** Move the content of `/version-4-0` into `Preview40.tsx` as sections with the ids above: the intro, the trailer and the gameplay reveal (same `youtube-nocookie` embeds, `loading="lazy"`, `title` as today), the seven as `CardStrip`, playable drip (today's `DRIPS` as guide rows with their art), confirmed and not yet announced, what happens next. Rewrite em dashes, middle dots and arrows in the moved copy. Add the redirect to both config files; point the 6 `data/news.json` links at `/version#4-0`; update `GUIDE_PAGES` and the sitemap (drop `/version-4-0`); delete the old route.

- [ ] **Step 4: Run** `npm run verify` and `npm run build`. Expected: PASS, 96 pages.

- [ ] **Step 5: Browser check** at all sizes: the 4.0 tab's sections, card strip swipes on phone, wraps on desktop, a tap opens the sheet with the four lines, Escape closes it and focus returns to the card. Video embeds don't overflow at 375.

- [ ] **Step 6: Commit** `feat(version): the 4.0 preview tab; /version-4-0 redirects`. Version is now shippable on its own (Tom's call).

### Task 7: Teams mode logic

**Files:**
- Create: `lib/teams-page.ts`, `tests/teams-page.test.ts`

**Interfaces:**
- Consumes: `TeamsModel`, `Team` from `lib/teams.ts`; `formatServerWeekday`.
- Produces:
  - `type TeamsMode = "best" | "tower" | "wastes" | "budget"`
  - `interface ModeTab { id: TeamsMode; name: string; line: string }`
  - `modeTabs(m: Pick<TeamsModel, "general" | "tower" | "wastes" | "budget">): ModeTab[]`: Best `"<n> teams"`, Tower `"Resets <weekday>"` from `tower.nextReset`, Wastes the same from `wastes.nextReset`, Budget `"<n> free to build"`; "1 team" singular.
  - `modeForHash(hash: string, m: TeamsModel): TeamsMode | null`: `best` and `variants` give best; `tower`, `wastes`, `budget` give themselves; `team-<id>` gives the mode whose lists hold that id (general and variants: best; `tower.towers[].teams`: tower; `wastes.halves[].teams`: wastes; budget: budget); anything else, including `index`, null.

- [ ] **Step 1: Write the failing tests** `tests/teams-page.test.ts` with the real model (`buildTeamsModel()`):

```ts
const m = buildTeamsModel();
it("names the four modes with their counts and resets", () => {
  expect(modeTabs(m).map((t) => t.id)).toEqual(["best", "tower", "wastes", "budget"]);
  expect(modeTabs(m)[0].line).toBe(`${m.general.length} teams`);
  expect(modeTabs(m)[1].line).toBe(`Resets ${formatServerWeekday(m.tower.nextReset)}`);
  expect(modeTabs(m)[3].line).toBe(`${m.budget.length} free to build`);
});
it("reads Mon Dec 7 for the Dec 7 tower reset", () => {
  expect(modeTabs({ ...m, tower: { ...m.tower, nextReset: "2026-12-07T04:00:00-05:00" } })[1].line).toBe("Resets Mon Dec 7");
});
it("opens the right mode from today's anchors and team links", () => {
  expect(modeForHash("variants", m)).toBe("best");
  expect(modeForHash("wastes", m)).toBe("wastes");
  expect(modeForHash(`team-${m.tower.towers[0].teams[0].id}`, m)).toBe("tower");
  expect(modeForHash(`team-${m.budget[0].id}`, m)).toBe("budget");
  expect(modeForHash("index", m)).toBeNull();
  expect(modeForHash("team-nope", m)).toBeNull();
});
```

- [ ] **Step 2: Run** `npx vitest run tests/teams-page.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `lib/teams-page.ts`.
- [ ] **Step 4: Run** it again. Expected: PASS.
- [ ] **Step 5: Commit** `feat(teams): mode tabs and hashes as pure functions`.

### Task 8: Teams in mode select

**Files:**
- Modify: `components/TeamsExplorer.tsx`, `app/teams/page.tsx`, `lib/nav.ts` (`BAND_PAGES`), `tests/nav.test.ts`, `tests/plan8-css.test.ts`
- Create: `app/teams/teams-select.css`, `tests/teams-css.test.ts`
- Delete: `app/teams/teams.css`

**Interfaces:**
- Consumes: `modeTabs`, `modeForHash` (Task 7); `useRoster` (unchanged key); `FaceTile` look; `SplitIndex`, `useScrollSpy`.

- [ ] **Step 1: Write the failing tests.** `tests/teams-css.test.ts`: `.tm-modes` is a 2-column grid under 1024px; the selected mode (`[aria-selected="true"]`) is ink on paper like `.rail-tab`; `.tm-index` face buttons are at least 44px; `teams.css` is gone and no file in `components/TeamsExplorer.tsx` or `app/teams` uses `og-` or `PageHero`. `tests/roster.test.ts` gains `expect(ROSTER_KEY).toBe("wuwa-today:roster")` (`lib/roster.ts`), and a source check that `components/TeamsExplorer.tsx` still calls `useRoster()`. `tests/nav.test.ts`: `hasBand("/teams")`. Add `app/teams/teams-select.css` to `SHEETS`.

- [ ] **Step 2: Run** those files. Expected: FAIL.

- [ ] **Step 3: Implement.** Header (guide header classes): `h1` "Teams", the sub line from today's hero copy (rewritten to the copy rules), then `.tm-modes`: four `role="tab"` buttons from `modeTabs` (name in Dela 19px, line under), one tab stop, arrows move. Under them the switch `With anyone` / `Teams I can field` (two-option segmented control, `aria-pressed`). The panel shows the selected mode's sections: Best (general, then variants as its own section `id="variants"`), Tower (`RotationEndedNote` when it applies, a live `relSpan` timer to `tower.nextReset`, each tower's name, position, effects and resist as rows, its teams, then keep-out), Wastes (timer, stage effect, tokens, halves with teams), Budget (rows with the F2P, Standard or Classic tag). Team rows: name and variant, tier tag, `how` as the row's text, three face tiles linking to `/characters/<slug>` with the owned tick when the roster is in use; each row has `id="team-<id>"`. The Character index follows the panel, outside the tabs (`id="index"`): face buttons (not links) for every character with their team count; a tap sets the focus and shows a chip "Only teams with <name>" with a clear button; "Mark my roster" switches the grid to owned toggles, as today. "Teams I can field" with an empty roster shows "Mark your roster first" with a jump to `#index`. Opening: `modeForHash(hashId(), model)` after hydration and on `hashchange` picks the mode, then scrolls to the anchor. Desktop: `split`; left half holds title, modes, switch and a `SplitIndex` of the mode's sections plus "Character index". The page footer keeps its links to the Endstate Matrix and Whimpering Wastes guides as guide rows.

- [ ] **Step 4: Run** `npm run verify`. Expected: PASS.

- [ ] **Step 5: Browser check** at all sizes: tabs, timers tick, `/teams#wastes` opens Wastes, `/teams#team-<a tower team id>` opens Tower on that row, roster marks persist across a reload, long team names wrap without sideways scroll.

- [ ] **Step 6: Commit** `feat(teams): mode select in the new look`.

### Task 9: Beginner as one guide

**Files:**
- Modify: `lib/guide.ts` (add `chipGroups`, `GuideRow.id?`), `components/guide/GuidePage.tsx` (chips and index from groups), `components/guide/GuideSections.tsx` (row ids), `tests/guide.test.ts`, `tests/guides.test.ts` (register `beginner`), `lib/site-pages.ts`, `app/sitemap.ts`, `lib/nav.ts` (`BAND_PAGES`; the Menu label becomes "Beginner guide", one guide now), `tests/search.test.ts`, `tests/nav.test.ts`, `next.config.js`, `vercel.json`
- Create: `app/beginner/guide.ts`
- Replace: `app/beginner/page.tsx` (renders `GuidePage`)
- Delete: `app/beginner/{start-here,convene-guide,first-teams,mistakes}/page.tsx`

**Interfaces:**
- Produces: `chipGroups(sections: readonly { id: string; chip: string }[]): { id: string; chip: string; ids: string[] }[]` in `lib/guide.ts`: consecutive sections with the same `chip` share one group whose `id` is the first section's. `GuidePage` renders one chip and one index row per group and lights a group when `at` is any of its `ids`.
- Produces: optional `id?: string` on `GuideRow`, rendered on the row element (used by Glossary in Task 11).

- [ ] **Step 1: Write the failing tests.** `tests/guide.test.ts`:

```ts
it("folds consecutive sections with one chip into one chip", () => {
  expect(chipGroups([{ id: "first-week", chip: "First week" }, { id: "milestones", chip: "First week" }, { id: "convene", chip: "Convene" }]))
    .toEqual([{ id: "first-week", chip: "First week", ids: ["first-week", "milestones"] }, { id: "convene", chip: "Convene", ids: ["convene"] }]);
});
it("leaves every existing guide with one chip per section", () => {
  for (const g of [effigy, matrix, lahai, solaris, wastes]) expect(chipGroups(g.sections)).toHaveLength(g.sections.length);
});
```

`tests/guides.test.ts`: add `beginner` to `GUIDES`; new `describe("the Beginner guide")`: `chipGroups(beginner.sections).map((c) => c.chip)` equals `["First week", "Convene", "First teams", "Mistakes"]` with group ids `first-week`, `convene`, `first-teams`, `mistakes`; every old anchor (`roster`, `milestones`, `echoes`, `flow`, `new-voyage`, `pity`, `spend`, `teams`, `rules`) is a section id or alias; the milestones section is `kind: "rewards"` with UL 5, 15, 25 and 45 rows. `tests/search.test.ts`: `resolves()` accepts `/beginner#<any section id or alias>`, and `GUIDE_PAGES` holds `/beginner#first-week` ("Start here"), `/beginner#convene` ("Beginner Convene guide"), `/beginner#first-teams` ("Your first teams"), `/beginner#mistakes` ("Beginner mistakes"). Redirect assertions for the four subpages.

- [ ] **Step 2: Run** `npx vitest run tests/guide.test.ts tests/guides.test.ts tests/search.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.** `chipGroups` and the `GuidePage` change (existing guides render exactly as before: one group per section). Write `app/beginner/guide.ts` from the five old pages: title "Beginner guide", a sub line, four facts (for example "6" / "free Resonators", "UL 45" / "a free 5★ weapon", and two more from today's pages), then sections in order: First week (`first-week`, alias `roster`: the free roster; `milestones`: UL rewards; `echoes`: Echoes and the Data Bank), Convene (`convene`, alias `flow`; `new-voyage`; `pity`; `spend`), First teams (`first-teams`, alias `teams`: three starter teams as `kind: "teams"`; `rules`), Mistakes (`mistakes`: the traps and fixes as rows). Copy follows the copy rules (`checkGuide` enforces it). Redirects, `GUIDE_PAGES`, sitemap, `BAND_PAGES` (`/beginner`).

- [ ] **Step 4: Run** `npm run verify` and `npm run build`. Expected: PASS, 92 pages.

- [ ] **Step 5: Browser check:** four chips; the chip stays lit while reading any section in its group; `/beginner#pity` lands under the bar; desktop index shows four rows.

- [ ] **Step 6: Commit** `feat(beginner): one Beginner guide; the four subpages redirect`.

### Task 10: Outfits Showroom

**Files:**
- Create: `app/outfits/shelves.ts` (client-safe: `SHELVES`, `shelfFor`, `showroomOrder`), `app/outfits/catalog.ts` (server: `buildCatalog`, today's item mapping moved out of `page.tsx`), `app/outfits/outfits-select.css`, `tests/outfits.test.ts`
- Modify: `app/outfits/page.tsx`, `app/outfits/Wardrobe.tsx`, `app/outfits/types.ts` (drop `color`), `lib/nav.ts` (`BAND_PAGES`), `tests/plan8-css.test.ts`
- Delete: `app/outfits/outfits.css`

**Interfaces:**
- Consumes: `Sheet` (Task 3).
- Produces: `shelfFor(kind: string): ShelfKey` (as today, except `Display Theme` and `Collection Item` go to `"other"`, titled "Everything else"), `SHELVES: Shelf[]` without `themes` and `collection`, `showroomOrder(items: readonly Cosmetic[]): Cosmetic[]` (outfits newest version first, stable within a version).

- [ ] **Step 1: Write the failing tests** `tests/outfits.test.ts`:

```ts
it("puts display themes and the collection item on the last shelf", () => {
  expect(shelfFor("Display Theme")).toBe("other");
  expect(shelfFor("Collection Item")).toBe("other");
  expect(SHELVES.at(-1)?.key).toBe("other");
  expect(SHELVES.map((s) => s.key)).not.toContain("themes");
});
it("orders outfits newest first and keeps data order inside a version", () => {
  const o = (id: string, version: string) => ({ id, version } as Cosmetic);
  expect(showroomOrder([o("a", "3.6"), o("b", "3.8"), o("c", "3.8"), o("d", "Launch")]).map((x) => x.id)).toEqual(["b", "c", "a", "d"]);
});
it("keeps every outfit id as an anchor the search can land on", () => {
  expect(buildCatalog().map((i) => i.id).sort()).toEqual(outfits.map((o) => o.id).sort());
});
it("keeps the long shelves folded to 12 until opened", () => {
  expect(SHELVES.find((s) => s.key === "bikes")?.preview).toBe(12);
  expect(SHELVES.find((s) => s.key === "echoes")?.preview).toBe(12);
});
```

Add `app/outfits/outfits-select.css` to `SHEETS`; assert `outfits.css` is gone.

- [ ] **Step 2: Run** `npx vitest run tests/outfits.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.** Header: `h1` "Outfits", sub "10 outfits, then 165 skins and bits." with the counts from data, search field, then sticky shelf chips with counts. Outfits shelf: `showroomOrder`; the first gets the feature (art, name, Resonator, kind, version, `availability` as the price line); the rest 2 across with art. Other shelves: square tiles 4 across (wide tiles 2 across for bikes), name under; shelves with `preview` show that many and an "All <n>" button that opens the shelf in place. Search filters across shelves as today. The quick-look moves into `Sheet`, keeping its content and previous/next steps. "Surprise me" goes. Every tile keeps `id={item.id}`; a hash opens the quick-look for that id as today. Colours: `--el`, no gold. Desktop: split; left half holds title, search and a `SplitIndex` of shelves with counts.

- [ ] **Step 4: Run** `npm run verify`. Expected: PASS.

- [ ] **Step 5: Browser check:** feature art at 375 and 1280, bikes shelf opens in place, `/outfits#<an accessory id>` opens its sheet, search "glider" finds the gliders.

- [ ] **Step 6: Commit** `feat(outfits): the Showroom`.

### Task 11: Glossary and Echo sets on the template

**Files:**
- Modify: `lib/guide.ts` (`sets` kind; `checkGuide` covers it), `components/guide/GuideSections.tsx`, `app/guide-select.css`, `lib/echo-sets.ts` (copy rules; add `faces: string[]`), `lib/echo-guide.ts` if it reads `pill`/`who`, `tests/guides.test.ts`, `tests/search.test.ts`, `lib/nav.ts` (`BAND_PAGES`), `tests/plan8-css.test.ts` (add `app/guide-select.css`)
- Create: `app/glossary/guide.ts`, `app/echo-sets/guide.ts`
- Replace: `app/glossary/page.tsx`, `app/echo-sets/page.tsx`

**Interfaces:**
- Produces: `GuideSection` kind `(SectionBase & { kind: "sets"; sets: SetCard[] })` with `interface SetCard { id: string; name: string; icon: string; role: string; twoPc: string; fivePc: string; faces: string[]; text: string }`; each card renders with `id="set-<id>"`; `guideFaceSlugs` includes set faces.

- [ ] **Step 1: Write the failing tests.** `tests/guides.test.ts`: register `glossary` and `echoSets`. Glossary: one section per `GLOSSARY` group, chip = group title, every term a row with `id="term-<termSlug>"`. Echo sets: a `sets` section whose cards are `ECHO_SETS` in order with `id`s unchanged and non-empty `faces`; then sections "The new echoes" and "The farming plan". `checkGuide` passes both (copy rules, faces, links). `tests/search.test.ts` stays green unchanged (`#set-` and `#term-` anchors).

- [ ] **Step 2: Run** `npx vitest run tests/guides.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement** the `sets` kind (card: icon 56px, name Dela 19px, role line, 2-piece and 5-piece as label/text rows, "For" with face tiles, the text), the two guide files, the page files (`GuidePage {...guideProps(guide)}` + `import "../guide-select.css"`), and copy-rule rewrites in `lib/echo-sets.ts` (`pill` and `who` lose em dashes and middle dots; `faces` lists slugs, e.g. sworn-vigil `["hsin", "suoming"]`).

- [ ] **Step 4: Run** `npm run verify`. Expected: PASS.
- [ ] **Step 5: Browser check:** `/glossary#term-<a slug>` and `/echo-sets#set-quiet-snowfall` land under the bar; Resonator pages' links into Echo sets still land.
- [ ] **Step 6: Commit** `feat(guides): Glossary and Echo sets on the guide template`.

### Task 12: Graphics settings with a four-way switch

**Files:**
- Modify: `lib/guide.ts` (`switch` kind), `components/guide/GuideSections.tsx`, `app/guide-select.css`, `tests/guide.test.ts`, `tests/guides.test.ts`, `lib/nav.ts` (`BAND_PAGES`)
- Create: `app/graphics-settings/guide.ts`
- Replace: `app/graphics-settings/page.tsx`

**Interfaces:**
- Produces: kind `(SectionBase & { kind: "switch"; options: { id: string; label: string; rows: GuideRow[] }[] })`. Renders a segmented control (`role="tablist"`, one tab stop, arrows move) and the chosen option's rows; the first option opens. Without JS every option's rows render in order (the control hides them only once mounted).

- [ ] **Step 1: Write the failing tests.** `checkGuide` reports a `switch` with fewer than 2 or more than 4 options, and duplicate option ids. The Graphics guide: sections "The big options", "What Kuro advises", "What to pick" (`switch` with options High-end PC, Mid-range PC, Older PC and phones, Console, in that order), sources in `guide.sources`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the kind, the guide (old anchors `options`, `kuro-advice`, `our-picks` as ids or aliases) and the page.
- [ ] **Step 4: Run** `npm run verify`. Expected: PASS.
- [ ] **Step 5: Browser check:** switching at 375 and 1280; keyboard arrows; the four labels fit at 375 (two lines allowed, no sideways scroll).
- [ ] **Step 6: Commit** `feat(guides): Graphics settings with a four-way switch`.

### Task 13: Leaks on the template

**Files:**
- Modify: `lib/guide.ts` (`claims` and `cards` kinds), `components/guide/GuideSections.tsx`, `app/guide-select.css`, `components/SpoilerCover.tsx` (new-look cover, no blur), `tests/guide.test.ts`, `tests/guides.test.ts`, `lib/nav.ts` (`BAND_PAGES`)
- Create: `app/leaks/guide.ts`
- Replace: `app/leaks/page.tsx`
- Delete: `app/leaks/leaks.css`

**Interfaces:**
- Consumes: `EvidenceTag` (`components/news/EvidenceTag.tsx`), `LeakTag`; `CardStrip`, `StripCard` (Task 3).
- Produces: kind `claims`: `{ kind: "claims"; claims: { lead: string; text: string; tag: LeakTag; media?: { src: string; alt: string; spoiler: boolean } }[] }`; kind `cards`: `{ kind: "cards"; cards: StripCard[] }`.

- [ ] **Step 1: Write the failing tests.** `checkGuide` reports a claim with an empty `lead` or a tag outside `LeakTag`, and media whose file is missing in `public/`. The Leaks guide: sections timeline, `anna`, `lucille`, `region`, `wider-cast` (`cards` kind, then claims), sources; the claim count equals today's 67 `<Claim>`s (count them in `git show HEAD:app/leaks/page.tsx` before replacing it and pin the number); every spoiler image from today keeps `spoiler: true`. `tests/plan8-css.test.ts`: `components/SpoilerCover.tsx`'s cover class rules in `app/guide-select.css` carry no `backdrop-filter`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Each `<Claim tag>` becomes `{ lead: <its strong text>, text: <the rest>, tag }`, links as `[label](href)`, entities as characters, copy rules applied. Claims render as rows with `EvidenceTag` and today's strength meter as five small bars. Spoiler cover: solid `--grey-15` over the image with a paper pill "Spoiler, tap to show"; tap reveals; no blur. The wider cast uses `CardStrip` (official card where one exists, else plain card), each card's sheet listing that Resonator's claims.
- [ ] **Step 4: Run** `npm run verify`. Expected: PASS.
- [ ] **Step 5: Browser check:** covers reveal on tap and keyboard; evidence chips match News; cast strip at 375 and 1280.
- [ ] **Step 6: Commit** `feat(guides): Leaks on the guide template, with evidence chips`.

### Task 14: Banners opens a phase from its link, and links to farming

**Files:**
- Modify: `lib/banners-page.ts` (add `phaseForHash`), `lib/prefarm.ts` (add `farmHrefs`), `app/banners/page.tsx` (pass `farm`), `components/banners/BannersPage.tsx` (opening from the hash; pass `farm` through), `components/banners/PhasePanel.tsx` ("What to farm" links), `tests/banners-page.test.ts`, `tests/links.test.ts`

**Interfaces:**
- Produces: `phaseForHash(hash: string, tabs: readonly BannerTab[]): number | null`: for `phase-N`, the first tab whose id ends with `-phase-N` and whose state isn't `"past"`; null for anything else or when every match has ended.
- Produces: `farmHrefs(slugs: readonly string[]): Record<string, string>` in `lib/prefarm.ts` (server only: it reads character data): `prefarmHref(slug)` for each slug that has a character. `app/banners/page.tsx` builds it for the cast and passes it as `farm`; `PhasePanel` takes `farm: Record<string, string>` and shows a "What to farm" row for each featured 5★ with an entry.

- [ ] **Step 1: Write the failing tests** (fixtures already in the file):

```ts
it("opens a phase from #phase-N while it hasn't ended", () => {
  const tabs = bannerTabs(PHASES, NEXT, NOV20);
  expect(phaseForHash("phase-2", tabs)).toBe(1);
  expect(phaseForHash("phase-1", bannerTabs(PHASES, NEXT, DEC5))).toBeNull();
  expect(phaseForHash("phase-9", tabs)).toBeNull();
  expect(phaseForHash("afford", tabs)).toBeNull();
});
```

In `tests/links.test.ts`:

```ts
it("maps each cast slug to its farming link and skips unknown slugs", () => {
  const slugs = ["hiyuki", "suisui", "nobody"];
  expect(farmHrefs(slugs)).toEqual({ hiyuki: prefarmHref("hiyuki"), suisui: prefarmHref("suisui") });
});
```

- [ ] **Step 2: Run** `npx vitest run tests/banners-page.test.ts tests/links.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** On load and `hashchange`, a non-null `phaseForHash(hashId(), tabs)` sets the chosen tab (as a pick would) and scrolls to `#bn-panel`; otherwise today's opening rule. `farmHrefs` in `lib/prefarm.ts`; `app/banners/page.tsx` passes `farm={farmHrefs(cast.map((c) => c.slug))}` (`HeroChar.slug`); `PhasePanel` renders the rows.
- [ ] **Step 4: Run** `npm run verify`. Expected: PASS.
- [ ] **Step 5: Browser check:** `/banners#phase-2` opens Phase 2 on Dec 2 (live clock), and the farm links land on `/characters/<slug>#farming`.
- [ ] **Step 6: Commit** `feat(banners): #phase-N opens a phase; farm links per Resonator`.

### Task 15: Retire Phase 2, Save for 4.0 and Pre-farm

**Files:**
- Delete: `app/phase-2/page.tsx`, `app/save-for-40/page.tsx`, `app/pre-farm/page.tsx`
- Modify: `next.config.js`, `vercel.json`, `lib/nav.ts` (drop the two Plan items and `"Plan"` from `NavGroup` and `NAV_GROUPS`), `lib/site-pages.ts`, `app/sitemap.ts`, `data/convene-rules.json` (`note` text), `tests/nav.test.ts` (the "plans with Save for 4.0" test becomes "has no Plan group"), `tests/search.test.ts`, `tests/menu.test.ts` if it names the group

- [ ] **Step 1: Write the failing tests.** `NAV_GROUPS` equals `["Live", "Characters & builds", "Learn"]`; no `NAV_ITEMS` href is `/save-for-40` or `/pre-farm`; redirects `/phase-2` to `/banners#phase-2`, `/save-for-40` to `/banners#afford`, `/pre-farm` to `/banners`, all permanent, in both files; `resolves()` accepts `/banners#phase-<n>`.
- [ ] **Step 2: Run** `npx vitest run tests/nav.test.ts tests/search.test.ts tests/data-rules.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Delete the routes; redirects; lists; the convene-rules note says "on /banners (Can you afford it?)" without the old route.
- [ ] **Step 4: Run** `npm run verify` and `npm run build`. Expected: PASS, 89 pages.
- [ ] **Step 5: Commit** `feat: retire Phase 2, Save for 4.0 and Pre-farm into Banners`.

### Task 16: Muse briefing, docs and the final sweep

**Files:**
- Modify: `docs/superpowers/specs/2026-12-01-muse-briefing.md`, `ARCHITECTURE.md` (routes), `UPDATE_PLAYBOOK.md` if it names a retired route, any data file the sweep flags
- Create: `tests/redirects.test.ts`, `scripts/` nothing new

- [ ] **Step 1: Write the failing test** `tests/redirects.test.ts`: a table of every redirect this round adds (8 rows: `/version-4-0`, the 4 Beginner subpages, `/phase-2`, `/save-for-40`, `/pre-farm`) with its exact destination; both `next.config.js` (`await config.redirects()`) and `vercel.json` hold each, permanent; every destination's path is an app route and its hash resolves through the same `resolves()` rules (export them from a helper in `tests/`, shared with `search.test.ts`).
- [ ] **Step 2: Run** `npx vitest run tests/redirects.test.ts`. Expected: PASS, since Tasks 6, 9 and 15 added the redirects; this table is the regression guard. A FAIL is a finding to fix in the task that owns that redirect.
- [ ] **Step 3: Sweep.** `npm run build`, then for each of `out/version.html`, `out/teams.html`, `out/outfits.html`, `out/beginner.html`, `out/echo-sets.html`, `out/glossary.html`, `out/graphics-settings.html`, `out/leaks.html`: no `og-`, `vo-`, `lk-`, `tm-card`, `PageHero` class names, and no `—`, `·` or `→` in text nodes. Site copy is fixed at its source. A hit that comes from a data file Muse writes (`data/teams.json`, `data/version-notes.json`, …) is fixed in that file in one commit and listed in the briefing.
- [ ] **Step 4: Briefing.** Add a "Plan 8" section: the new routes and their tabs or sections; the 8 retired routes and where they redirect; which file feeds each page (Teams `data/teams.json`; Outfits `data/outfits.json`; Version's live tab `data/banners.json` `_meta`, `data/version-notes.json`, `data/events.json`, `data/codes.json`, `data/outfits.json`; Version's 4.0 tab `app/version/Preview40.tsx`, hand-written); that moving `_meta.version` (and removing `nextVersion`) is what turns a version's tab from preview to live; and that data pages show must avoid em dashes, middle dots and arrows. Update `ARCHITECTURE.md`'s route list.
- [ ] **Step 5: Browser pass** over all eight pages at every size in Global Constraints: no sideways scroll, colours follow the Home pick (Version follows its tab), desktop split with art only on Version, footer and skip link on each.
- [ ] **Step 6: Run** `npm run verify` and `npm run build` (89 pages). Commit `docs: plan 8 round 1 briefing and route notes`.
