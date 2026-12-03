# Option A plan 8, round 2: the clean-up — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Delete the old look's shared layer (six stylesheets, three fonts, the `og` body class, the dead components) without changing how any new-look page looks, and move the 404 and error pages to the guide look.

**Architecture:** A committed style-snapshot tool records every element's computed style on 21 routes at the 7 test sizes, before and after. Dead files go first (invisible by construction). The 404 and error pages are rebuilt on the guide header and rows (the only intended visual change). Then the six sheets are deleted, and the snapshot diff decides which of their rules move into `select.css`. Fonts and `og` go last, and a final diff proves the rest of the site did not move.

**Tech Stack:** Next.js 16.5 static export (`out/`), React 19, TypeScript, Vitest (node environment, no DOM), plain Node `http` for the snapshot server, the built-in browser pane for capture.

**Spec:** `docs/superpowers/specs/2026-12-02-option-a-8-old-pages-design.md` (section "Round 2: the clean-up", and the anti-goal "Round 2 changes how any new-look page looks. Deleting the old layer must be invisible.")

## Global Constraints

- Delete `content.css`, `resonance.css`, `resonance-shared.css`, `guide-kit.css`, `theme-dark.css`, `aftermath.css`, after moving what new-look pages still lean on into `select.css`. `body.rs` stays.
- Remove the Cormorant, Jost and Geist Mono `next/font/google` imports and their variables. Dela and Zen (`next/font/local`) stay.
- Drop the `og` body class.
- Delete old components once nothing imports them.
- Invisible: no new-look page changes at 375×812, 669×951, 466×678, 890×626, 1024×768, 1280×800, 1280×600. The 404 and error pages are the one intended change (Tom picked "Guide-style", 2026-12-03).
- No new npm packages, no downloads; images only from `public/`.
- Copy rules: no em dashes, middle dots or arrows in new copy.
- New CSS passes `tests/plan8-css.test.ts` (no blur, gradients, heavy shadows; fonts only `var(--font-display)` / `var(--font-body)`).
- Commits go through the scratchpad `gc.sh` (noreply identity; it appends the Co-Authored-By line). Never stage `.superpowers/` or `.playwright-mcp/`. No push, no PR, no main move without Tom saying so.
- `npm run verify` and `npm run build` pass at the end of every task. Stop the preview before `npm run build`.

## Review Focus

1. **States a snapshot can't see:** `:focus-visible`, `::selection`, an open `<dialog>` (the Sheet's scroll lock), hover, reduced motion. A deleted base rule here changes nothing in the diff but breaks keyboard users. Task 4 pins each one with a test.
2. **The countdown boot:** `[data-cd-v]::before { content: attr(data-cd-v) }` lives in `resonance.css`. Without it, every countdown is blank until hydration. Task 4 pins it.
3. **Custom properties defined only in a deleted sheet** (`--rs-ink`, `--rs-el-soft`, tokens in `aftermath.css :root`). A var with no definition silently falls back to `initial`. Task 4's var test catches any.
4. **Search from the 404:** the button must open the Menu in search mode with focus in the box, and Escape must hand focus back to the button. Task 3 checks this in the browser.
5. **The error page's Try again:** `retry()` must still be called; the row is a `<button>`, not a link. Task 3's source test pins it.

---

### Task 1: Style snapshot tool and the baseline

**Files:**
- Create: `scripts/style-snap/serve.mjs`, `scripts/style-snap/snap.html`, `scripts/style-snap/diff.mjs`, `scripts/style-snap/routes.json`
- Test: `tests/style-snap.test.ts`
- Modify (untracked): `.claude/launch.json` (add a `snap` configuration)

**Interfaces:**
- Produces: `diffSnaps(before: Snap, after: Snap, noise?: Set<string>): Diff[]` exported from `diff.mjs`, where `Snap = Record<string /* element path */, Record<string /* prop */, string>>` and `Diff = { path: string; prop: string; before: string | null; after: string | null }`. A noise key is `` `${path}|${prop}` ``. A missing or extra element is one Diff with `prop: "*"`.
- Produces: CLI `node scripts/style-snap/diff.mjs <runA> <runB> [--noise <runC>]` reading `.superpowers/snaps/<run>/`. It prints a count per file and the first 20 diffs, and exits 1 on any diff outside the noise (noise = keys that differ between `runA` and `runC`).
- Produces: the runs `base` and `base2` in `.superpowers/snaps/` (git-ignored), captured from today's `out/`.

- [ ] **Step 1: Write the failing test** `tests/style-snap.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { diffSnaps } from "../scripts/style-snap/diff.mjs";

const a = { "body>main>h1": { color: "rgb(0, 0, 0)", "font-size": "48px" } };

describe("diffSnaps", () => {
  it("finds nothing between equal snaps", () => expect(diffSnaps(a, structuredClone(a))).toEqual([]));
  it("reports a changed prop", () =>
    expect(diffSnaps(a, { "body>main>h1": { color: "rgb(1, 1, 1)", "font-size": "48px" } })).toEqual([
      { path: "body>main>h1", prop: "color", before: "rgb(0, 0, 0)", after: "rgb(1, 1, 1)" },
    ]));
  it("reports a missing element once", () =>
    expect(diffSnaps(a, {})).toEqual([{ path: "body>main>h1", prop: "*", before: "present", after: null }]));
  it("ignores noise", () =>
    expect(diffSnaps(a, { "body>main>h1": { color: "red", "font-size": "48px" } }, new Set(["body>main>h1|color"]))).toEqual([]));
});
```

- [ ] **Step 2: Run it.** `npx vitest run tests/style-snap.test.ts` → FAIL (cannot find `diff.mjs`).
- [ ] **Step 3: Write `diff.mjs`** (pure `diffSnaps` plus the CLI under an `import.meta.url` main check) **and the capture pieces:**
  - `serve.mjs <outDir> <port> <snapDir>`: Node `http` only. `GET /x` serves `out/x.html`, then `out/x/index.html`, then `out/404.html` with status 404; `GET /__snap` serves `snap.html`; `POST /__snap/save?run=&file=` writes the body to `<snapDir>/<run>/<file>.json`.
  - `routes.json`: `["/", "/banners", "/version", "/version#4-0", "/events", "/news", "/characters", "/characters/xuanling", "/characters/aalto", "/teams", "/outfits", "/echo-sets", "/beginner", "/glossary", "/graphics-settings", "/leaks", "/calamity-effigy", "/endstate-matrix", "/whimpering-wastes", "/solaris-endings", "/lahai-roi-blocks"]`, and the 7 sizes from Global Constraints.
  - `snap.html?run=<name>`: for each route × size, load the route in a same-origin iframe of exactly that width and height, then wait for `load`, `document.fonts.ready` and 1500 ms. Walk every element in the iframe's `body` (skip `script`, `style`, `noscript`, and the inside of `svg`). Path is a `tag:nth-of-type` chain. Record its rect (rounded to whole px) and these computed props: `display position top left width height margin padding border-width border-style border-color border-radius color background-color background-image font-family font-size font-weight line-height letter-spacing text-transform text-decoration-line opacity transform box-shadow outline-style gap grid-template-columns flex-direction align-items justify-content overflow visibility z-index`, plus `content` of `::before` and `::after`. POST each snap. Print `done <n>` in the page when finished.
  - Add `{"name":"snap","runtimeExecutable":"node","runtimeArgs":["scripts/style-snap/serve.mjs","out","4320",".superpowers/snaps"],"port":4320}` to `.claude/launch.json`.
- [ ] **Step 4: Run it.** `npx vitest run tests/style-snap.test.ts` → PASS.
- [ ] **Step 5: Capture the baseline from today's build.**
  1. Run `npm run build`.
  2. Start `preview_start {name:"snap"}` and open `http://localhost:4320/__snap?run=base`. Wait for `done 147`.
  3. Repeat with `run=base2`.
  4. Run `node scripts/style-snap/diff.mjs base base2`. Its diffs are the noise set (clocks, the carousel). Ledger the count.
  5. Screenshot `/`, `/teams` and `/echo-sets` at 669×951 from this build. Save them to `.superpowers/snaps/before/` for Task 6's before/after pairs.
- [ ] **Step 6: Commit** the four `scripts/style-snap/` files and the test: `chore: style snapshot tool for proving the old layer's deletion invisible`.

### Task 2: Dead components and lib files

**Files:**
- Delete: `components/Availability.tsx`, `CdBoot.tsx`, `CharThumb.tsx` (+ `char-thumb.css`), `ElementTheme.tsx`, `ObsidianSectionHead.tsx`, `ObsidianTeamCard.tsx`, `ObsidianToolbar.tsx` (+ `section-rail.css`), `PageHero.tsx`, `Reveal.tsx`, `RollingCountdown.tsx`, `SelectorCards.tsx`, `UpdatedStamp.tsx`, `WaveProgress.tsx`; `lib/archive.ts`, `lib/guides.ts`, `lib/images.ts`, `lib/site-element.ts`. Plus any more the new test finds. (`MaterialTable`, which the spec names, is already gone.)
- Modify: `components/HomeCodes.tsx` (drop the unused default export `HomeCodes`; keep `CodeTile`), `components/CopyButton.tsx` (drop the unused default export; keep `useCopy`).
- Test: `tests/reachable.test.ts`

**Interfaces:**
- Produces: `tests/reachable.test.ts`, which later tasks rely on to prove that nothing imports a deleted file.
  - It walks imports (`import … from "x"`, `import "x"`, `import("x")`, `export … from "x"`; resolves `@/`, relative paths, and the extensions `.ts .tsx .mjs .js .css`).
  - Entries: every file under `app/`, every file under `scripts/`, and `next.config.*`.
  - It asserts two things: every relative or `@/` import resolves to a file; and every `.ts`, `.tsx` and `.css` file under `components/` and `lib/` is reached.
  - Before it walks, it removes comments from each file, so an import written inside a comment doesn't count.

- [ ] **Step 1: Write `tests/reachable.test.ts`** with the two assertions above. The unreached-files assertion lists the paths in its message.
- [ ] **Step 2: Run it.** `npx vitest run tests/reachable.test.ts` → FAIL, listing at least the 17 files above.
- [ ] **Step 3: Delete the listed files and the two dead default exports.** Then delete whatever the test still lists, after confirming each one by grep. Ledger every file the plan didn't name.
- [ ] **Step 4: Run it.** `npx vitest run tests/reachable.test.ts` → PASS. Then run `npm run verify` and `npm run build`; both pass.
- [ ] **Step 5: Snap and diff.** Run `snap` with `run=t2`, then `diff.mjs base t2 --noise base2`. Expected: exit 0.
- [ ] **Step 6: Commit:** `chore: delete components and lib files nothing imports`.

### Task 3: The 404 and error pages in the guide look

**Files:**
- Create: `components/LostPage.tsx` (client), `components/shell/site-search.ts`
- Modify: `app/not-found.tsx`, `app/error.tsx`, `components/shell/Shell.tsx` (listen for the search event), `lib/nav.ts` (add `lostLinks`), `app/guide-select.css` (a few `.lost` rules)
- Test: `tests/lost-page.test.ts`

**Interfaces:**
- Produces: `lostLinks(): { href: string; label: string; hint: string }[]` in `lib/nav.ts`. It returns the dock items of `NAV_ITEMS`, in order, with their `label` and `hint`.
- Produces: in `site-search.ts`, `SITE_SEARCH_EVENT = "wt:site-search"` and `openSiteSearch(): void`, which dispatches that event on `window`. Shell adds a `window` listener for it that calls its existing `openSearch`.
- Produces: `LostPage({ title, sub, retry }: { title: string; sub: string; retry?: () => void })`, built like the guide page:
  - `<article className="gd lost">`, then a `<header className="gd-head">` with an `h1` and a `p.gd-sub`. The header takes `--el` like every guide.
  - Then `div.gd-rows`:
    - When `retry` is set: a `<button className="gd-row lost-row">` "Try again", hint "Load this page again".
    - One `<Link className="gd-row lost-row">` per `lostLinks()` item, with `b` as the label and `p` as the hint.
    - Last: a `<button className="gd-row lost-row">` "Search", hint "Every page and Resonator", which calls `openSiteSearch()`.

Copy (exact):
- 404: title "Page not found"; sub "That link is gone or never existed. Pick a page below."
- Error: title "This page hit a snag"; sub "Something on it failed to load. Try again, or pick a page below."

- [ ] **Step 1: Write the failing tests** `tests/lost-page.test.ts`:

```ts
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { lostLinks } from "../lib/nav";

describe("the 404 and error pages", () => {
  it("offer the five dock pages with their hints", () => {
    expect(lostLinks().map((l) => l.label)).toEqual(["Home", "Banners", "Events", "News", "Characters"]);
    expect(lostLinks()[0]).toEqual({ href: "/", label: "Home", hint: "Banners, codes, resets" });
  });

  it("use the guide look, not the old one", () => {
    for (const f of ["app/not-found.tsx", "app/error.tsx"]) {
      const src = fs.readFileSync(f, "utf8");
      expect(src, f).toMatch(/<LostPage/);
      expect(src, f).not.toMatch(/className="(nf|lede|nf-links|rs-btn)"/);
      expect(src, f).not.toMatch(/[—·→]/);
    }
    expect(fs.readFileSync("app/error.tsx", "utf8")).toMatch(/retry=\{/);
    expect(fs.readFileSync("components/LostPage.tsx", "utf8")).toMatch(/openSiteSearch\(\)/);
  });

  it("let the Shell open search from a page", () => {
    expect(fs.readFileSync("components/shell/Shell.tsx", "utf8")).toMatch(/SITE_SEARCH_EVENT/);
  });
});
```

- [ ] **Step 2: Run it.** `npx vitest run tests/lost-page.test.ts` → FAIL (`lostLinks` is not exported).
- [ ] **Step 3: Implement `lostLinks`, `site-search.ts`, the Shell listener, `LostPage`, and both pages.**
  - Both pages import `./guide-select.css` so `.gd` is styled. Next may bundle a root `not-found`'s CSS with the layout, which would load `guide-select.css` on every page. Its rules are all `.gd`-scoped, and Step 6's diff proves that's harmless.
  - `.lost` rules in `guide-select.css`: a row is a full-width block, with `color: inherit`, no underline on the row, and its `b` label underlined (2px, offset 3px, like `.vr-row-link`). The button rows reset to look like the link rows (`background: none; border: 0; width: 100%; text-align: start; padding` as `.gd-row`). Focus uses the existing `nf-focus` ring.
  - No new section kinds or colours.
- [ ] **Step 4: Run it.** `npx vitest run tests/lost-page.test.ts tests/plan8-css.test.ts` → PASS. Then `npm run verify` → PASS.
- [ ] **Step 5: Check in the browser.**
  1. Run `npm run build`, start `snap`, and open `http://localhost:4320/nope` at 669×951 and 375×812. Screenshot both.
  2. Expected: header in the Home colour, five rows, then Search.
  3. Tab to Search and press Enter. Expected: the Menu opens with focus in the search box. Press Escape. Expected: focus is back on Search.
  4. For the error page, temporarily throw in a dev-only page under `npm run dev`. Screenshot it, then remove the throw.
  5. Send Tom the 669 screenshots with SendUserFile.
- [ ] **Step 6: Snap and diff.** Run `run=t3`, then `diff.mjs base t3 --noise base2`. Expected: exit 0 (the 404 isn't in `routes.json`; the Shell listener draws nothing).
- [ ] **Step 7: Commit:** `feat: 404 and error pages in the guide look, with search`.

### Task 4: Delete the six old sheets, moving what's still used

**Files:**
- Delete: `app/content.css`, `app/resonance.css`, `app/resonance-shared.css`, `app/guide-kit.css`, `app/theme-dark.css`, `app/aftermath.css`
- Modify: `app/layout.tsx` (drop their six imports), `app/select.css` (a new section headed `/* Base: kept from the old layer (plan 8 round 2) */`)
- Test: `tests/old-layer.test.ts`, `tests/css-vars.test.ts`

**Interfaces:**
- Consumes: `diff.mjs` and the `base`/`base2` runs (Task 1); `tests/reachable.test.ts` (Task 2).
- Produces: `select.css` as the only home of base rules. Task 5 edits the same section.

- [ ] **Step 1: Write the failing tests.**
  - `tests/old-layer.test.ts`:
    - Each of the six files does not exist, and `app/layout.tsx` imports none of them.
    - These rules exist in `app/select.css` (use `rules()` and `find()` from `tests/css-rules.ts`):
      - `[data-cd-v]::before`, with body `content: attr(data-cd-v)`.
      - `.container`.
      - A `:focus-visible` rule.
      - `::selection`.
      - `html:has(dialog[open])`, with `overflow: hidden`.
      - A `*` / `*::before` / `*::after` rule with `box-sizing: border-box`.
  - `tests/css-vars.test.ts`:
    - It collects every `var(--x)` with no fallback from all `.css` files under `app/` and `components/`.
    - It treats as defined any `--x:` in those files, plus `"--x"` in a `.ts` or `.tsx` file (inline styles and `setProperty`), plus the next/font variables in `app/layout.tsx`.
    - It expects every used var to be defined, and its message names each missing var.
- [ ] **Step 2: Run them.**
  - Run `npx vitest run tests/old-layer.test.ts tests/css-vars.test.ts`.
  - Expected: `old-layer` FAILs (the files exist; the rules are not in `select.css` yet), and `css-vars` PASSes, because every var is still defined.
  - If `css-vars` fails now, the gaps are pre-existing. Ledger them as a ruling and fix them in this task.
- [ ] **Step 3: Before deleting, list the base rules.**
  1. Run `node "$SP/cssinv.cjs"` and `node "$SP/rendered.cjs"` from the scratchpad, or redo their logic.
  2. List every rule in the six sheets whose selector has no class, or only `body.rs`: element, `*`, `:root`, `html`, `body`, attribute and pseudo-element selectors.
  3. For each, decide whether it applies to anything rendered, or to a live state (focus, selection, open dialog, reduced motion, print). Ledger the keep/drop list.
  4. View-transition rules and `html[data-theme="dark"]` rules are dead: nothing sets `data-theme` and nothing starts a view transition. Drop them.
- [ ] **Step 4: Delete the sheets and imports. Port the kept base rules and every token they or the new-look sheets use into the new `select.css` section.** Then `npm run build`.
- [ ] **Step 5: Snap and diff.** Run `run=t4`, then `diff.mjs base t4 --noise base2`. For each diff, find the old rule that drew it and port the smallest rule that restores it. Repeat until the diff exits 0. Ledger each rule ported this way. Known cases:
  - `.card` (the Leaks card strip): the old `select.css .card` and `content.css .card` both matched. Keep only what the snapshot needs.
  - `bn-pill live` (Banners).
  - `tm-pill` (Teams), which `resonance-shared.css` also styled.
- [ ] **Step 6: Run them.** `npx vitest run tests/old-layer.test.ts tests/css-vars.test.ts tests/reachable.test.ts tests/plan8-css.test.ts` → PASS. Then `npm run verify` → PASS.
- [ ] **Step 7: Check the unseen states in the browser** at 669×951:
  1. Tab through Home. Expected: the focus ring shows.
  2. Select text. Expected: the selection colour shows.
  3. Open a Wardrobe quick-look sheet. Expected: the page behind doesn't scroll.
  4. Expected: a Banners countdown shows digits before hydration. Check with JavaScript disabled, or read `out/banners.html` and the computed `::before` content.
- [ ] **Step 8: Commit:** `refactor: delete the old stylesheets; select.css keeps the base rules still in use`.

### Task 5: Old fonts and the `og` body class

**Files:**
- Modify: `app/layout.tsx`, and `app/select.css` or any sheet that names the fonts or `.og`
- Test: `tests/old-layer.test.ts` (extend)

**Interfaces:**
- Consumes: Task 4's `select.css` base section, and `tests/css-vars.test.ts`. The var test must still pass once the font variables go.

- [ ] **Step 1: Extend `tests/old-layer.test.ts`:**
  - `app/layout.tsx` does not match `/Cormorant|Jost|Geist_Mono|--font-cormorant|--font-jost|--font-geist-mono/`.
  - Its body is `<body className="rs">`.
  - No `.css` under `app/` or `components/` matches `/--font-(cormorant|jost|geist-mono)|\.og\b/`.
  - No `.tsx` has a `className` with an `og-` class.
- [ ] **Step 2: Run it.** `npx vitest run tests/old-layer.test.ts` → FAIL on the layout imports and the body class.
- [ ] **Step 3: Remove the three `next/font/google` imports, their consts and their variables** from the `<html>` className, and drop `og` from the body. Fix anything the var test then reports. A font var still used means a rule was missed in Task 4: point it at `--font-body` / `--font-display` only if the snapshot agrees.
- [ ] **Step 4: Run it.** `npx vitest run tests/old-layer.test.ts tests/css-vars.test.ts` → PASS. Then `npm run verify` and `npm run build` → PASS.
- [ ] **Step 5: Snap and diff.** Run `run=t5`, then `diff.mjs base t5 --noise base2`. Expected: exit 0. Also expected: `out/index.html` no longer links any Cormorant, Jost or Geist Mono font file. Grep `out/_next/static/css` for `Cormorant`.
- [ ] **Step 6: Commit:** `refactor: drop the old fonts and the og body class`.

### Task 6: Docs, final proof, memory

**Files:**
- Modify: `DESIGN.md`, `ARCHITECTURE.md` (the old layer, the fonts, the 404), `docs/superpowers/specs/2026-12-01-muse-briefing.md` (only if it names a deleted file)
- Create: `docs/superpowers/plans/2026-12-03-option-a-8-round-2-rulings.md` (every ledger ruling, with what it costs if wrong)

- [ ] **Step 1: Update the docs.** Grep the repo's `.md` files (outside `docs/superpowers/plans/`) for each deleted file and font name. Expected after the edit: no hits except in the history sections.
- [ ] **Step 2: Final proof.** On a fresh `npm run build`, run `snap` twice with `run=final` and `run=final2`, then `diff.mjs base final --noise base2`. Expected: exit 0. Screenshot `/`, `/teams` and `/echo-sets` at 669×951 again, and send Tom each pair with Task 1's `before/` shots.
- [ ] **Step 3: Run the full checks.** `npm run verify` → all green (the test count goes up by the 5 new files). `npm run build` → 89 pages.
- [ ] **Step 4: Commit:** `docs: plan 8 round 2 done; old layer, fonts and dead components gone`. Update the memory files `new-direction-status.md` and `MEMORY.md` (round 2 done on `feat/option-a`, not live).
