# ARCHITECTURE — wuwa-today

Onboarding spec for AI coding sessions. Dense by design. IDs like H1/M4 refer to the Nov 2026 audit (`AUDIT_REPORT.md`, added in 9cae1d8 and later removed from the tree). All four HIGHs and all eleven MEDIUMs are fixed; §9 lists what is still fragile.

## 0. Read first
- **Next.js 16.4.6 / React 19.3.1 / TypeScript 5.9.3 (strict).** APIs differ from older training data. Per `AGENTS.md`, read `node_modules/next/dist/docs/` before writing Next code. `next dev` rewrites the `AGENTS.md` block and `next-env.d.ts`; that diff is expected.
- **Static export** (`next.config.js: output: "export"`, `images.unoptimized`). No server runtime, no DB, no API routes at request time. Hosted on Vercel as static files from `out/`.
- **Content is data:** game facts live in `data/*.json`, imported at build time. Guide pages (beginner, leaks, glossary, graphics-settings, echo-sets, solaris-endings, calamity-effigy, endstate-matrix, lahai-roi-blocks, whimpering-wastes) keep their copy in `app/<route>/guide.ts`, drawn by `components/guide/GuidePage.tsx`; `checkGuide` in `lib/guide.ts` holds the copy rules. Version's 4.0 preview is hand-written in `app/version/Preview40.tsx`.
- Product rules live in `README.md` (trust rules), `UPDATE_PLAYBOOK.md` (ops runbook), `DESIGN.md` (visual system), `data/README.md` (schemas, partly stale), `data/SOURCES.md` (provenance).

## 1. Directory map
| Path | Responsibility |
|---|---|
| `app/` | App Router routes; one `page.tsx` per route plus route-local CSS. `layout.tsx` = fonts, global CSS, nav, footer, two inline boot scripts. |
| `app/characters/[slug]/` | The only dynamic route: `generateStaticParams` from `characterSlugs()`, `dynamicParams = false` (63 pages). |
| `app/search-index.json/route.ts` | `force-static` GET, emitted as a file (~350 entries, ~60 KB): Resonators, guides, live/upcoming events, signature weapons, echo sets, outfits, glossary terms. The command palette fetches it on first open. |
| `app/sitemap.ts`, `robots.ts`, `manifest.ts` | Static metadata routes. The sitemap's route list is hand-maintained. |
| Routes (Dec 3, 2026) | `/`, `/banners` (`#phase-N`, `#who`, `#afford`, `#reruns`), `/events`, `/news`, `/characters` (`#tiers`) and `/characters/<slug>`, `/version` (`#<live>`, `#4-0`), `/teams`, `/outfits`, the guides (`/beginner`, `/leaks`, `/glossary`, `/echo-sets`, `/graphics-settings`, `/solaris-endings`, `/calamity-effigy`, `/endstate-matrix`, `/lahai-roi-blocks`, `/whimpering-wastes`). Retired routes redirect in both `next.config.js` and `vercel.json`; `tests/redirects.test.ts` lists plan 8's eight and checks each lands. |
| `app/*.css` | Global layers, imported by the layout in this order: `content` → `resonance` → `resonance-shared` → `guide-kit` → `theme-dark` → `aftermath` (last wins; Aftermath is the current look). |
| `components/` | Shared UI. `"use client"` islands: countdowns, explorers, nav/palette, theme. Server components otherwise. |
| `components/home/` | Home-only sections (`Am*` = Aftermath home): hero, sky/embers canvas, glance strip, events, timeline, archive. |
| `lib/` | Data loading, view models, pure helpers. Details in §3. |
| `data/` | All game data as JSON (§2). `data/characters/<slug>.json` = one file per Resonator. |
| `public/images/` | Art (~1000 files): `chars/` portraits, `renders/` full-body art plus `-w240/-w480` thumbs, `weapons/`, `echoes/`, `events/` plus `events/thumbs/`, `outfits/`, `leaks/`, `items/`. |
| `scripts/` | `check-data.mjs` (build gate; a thin runner over the pure rules in `data-rules.mjs`) and three `sharp` thumbnail generators sharing `thumb-utils.mjs` (atomic writes, stale/empty rebuilds). |
| `tests/` | Vitest (node environment), `@/` alias via `vitest.config.mts`. Pure-module tests plus "the real data passes every rule" and "every search link resolves". |
| `.github/workflows/rebuild-at-phase-boundaries.yml` | Hourly and daily Vercel deploy-hook trigger (§4). |
| `vercel.json` | Production redirects (mirror of `next.config.js`) and 30-day cache headers for `/images`, `/icons`. |
| Untracked: `docs/`, `reports/`, `research_notes/`, `.claude/`, `.superpowers/`, `out/`, `.next/` | Working notes and build output. Not part of the app. |

## 2. Data files → loaders → surfaces
| File | Loader | Consumed by |
|---|---|---|
| `banners.json` (`_meta`, `nextVersion`, `banners[]`, `selectors[]`, `history[]`) | `lib/data.ts` | home, `/banners`, `/version`, `[slug]` banner labels, the workflow |
| `events.json` | `lib/data.ts` (`events`, `eventById`) | home, `/events` (`EventsBoard`), `/endstate-matrix`, `/lahai-roi-blocks`, the workflow |
| `codes.json` (`active[]` only) | `lib/data.ts` `activeCodes` | home (`AmGlance`, `HomeCodes`) |
| `codes-excluded.json` (`excluded[]`, `expired[]`) | none (check-data only) | blocklist: an active code listed here fails the build |
| `outfits.json`, `version-notes.json`, `launch.json` | `lib/data.ts` / direct import | `/outfits`; `/version`'s live tab (notes, `LaunchChecklist`, cosmetics) |
| `characters/*.json` (63) | `lib/characters.ts` (explicit import **and** `ALL[]` entry each) | hub, `[slug]`, search index, teams, tiers, planner, sitemap |
| `renders.json` | `lib/renders.ts` (server-only) and `[slug]/page.tsx` | thumbs and full-body art everywhere |
| `teams.json` | `lib/teams.ts` → `lib/teams-wire.ts` pack | `/teams` (`TeamsExplorer` unpacks) |
| `tier-list-prydwen.json` + `tier-list.json` | `lib/tiers.ts` | `/characters#tiers`, `/banners`, `[slug]` |
| `prefarm.json` (`guides: []` today) | `lib/prefarm.ts` | home, `[slug]`, planner, version (`prefarmHref` → `/characters/<slug>#farming`) |
| `convene-rules.json` | `lib/pulls.ts` | `/banners` calculator, Can you afford it? (published ceilings only; validated by check-data) |
| `tier-order.json` | `lib/tier-rank.ts`, check-data | Prydwen tier order; an unknown tier fails the check and ranks last at runtime |
| `characters-roster.json` | dead at runtime | none (`lib/guides.ts` is types only) |

## 3. `lib/` modules
- `data.ts`: JSON → typed exports. **`BUILD_NOW`** (`WUWA_BUILD_NOW` env or `Date.now()`), `statusFromDates()`, `activeBanners`, `upcomingBanners`, `activeEvents`, `nextVersionPending`, `nextVersionLaunched()`, `versionNow()`, empty-state copy. Re-exports `dates.ts`.
- `dates.ts`: pure, **no JSON imports**, safe for client bundles. Server-time formatters (`Asia/Shanghai`), viewer-local formatters (client-only), `formatSpan`, `nextDailyReset` / `nextWeeklyReset`, `SERVER_OPTIONS` (America −5, Europe +1, Asia +8).
- `countdown-boot.ts`: minified inline `window.__cd` that fills countdown placeholders before first paint. Mirrors the `dates.ts` reset math.
- `characters.ts` + `character-schema.ts`: the record types, `getCharacter`, loose `getCharacterByName` (strips non-alphanumerics), `CharacterHubTile` DTO (slim client payload), `isPreRelease`.
- `teams.ts` / `teams-wire.ts`: builds `TeamsModel` and **throws at build** on unknown member names, a member count ≠ 3, or a bad badge tone. Members are positional `[Main DPS, Sub-DPS, Support]`. The wire format dedupes characters into a `cast` map.
- `tiers.ts`: joins Prydwen and editorial tiers; `tierFor(slug)` is the site-wide source of truth for tiers (`tier_badge` in character files is stale). Ranking lives in `tier-rank.ts` (`tierRank`, `byTier`, `bestPlacement`), shared with `TierExplorer`.
- `status.ts`: pure `statusAt(x, now)`, `liveNewestFirst`, `codesLiveAt`, `parseBuildNow` (throws on a bad `WUWA_BUILD_NOW`). `data.ts` wraps these with `BUILD_NOW`.
- `pulls.ts`: pull-calculator math (worst case and every-50/50-won case, Tide/Astrite split, input clamping, storage parse).
- `search.ts`: palette matching (`normalize`, `scoreItem`, `searchGrouped`, `defaultGroups`); `search-index.ts` builds the index; `site-pages.ts` lists non-nav pages.
- `echo-sets.ts` / `glossary.ts`: the /echo-sets and /glossary content as data (pages render it; search indexes it; `echo-guide.ts` derives its anchors from it).
- `roster.ts` + `components/useRoster.ts`: validated roster parse/serialize, cross-tab sync. `url.ts`: `sourceHost` (never throws).
- `renders.ts`: `thumbFor` / `fullRender` srcset builders. `images.ts`: splash srcset convention.
- `nav.ts`: **single source** for nav, More sheet, footer and palette (`NAV_ITEMS`, `MOBILE_PRIMARY`, `DESKTOP_PRIMARY`, `SEARCH_EVENT`).
- `theme-mode.ts` (+ boot script), `site-element.ts` (`--el` accent ownership), `elements.ts` (element colours), `v4-cast.ts` / `archive.ts` (hard-coded 4.0 home content), `prefarm.ts`, `echo-guide.ts`, `guides.ts` (types only in practice).

## 4. End-to-end data flow
```
data/*.json ──(static import at build)──► lib/*.ts view models
      │                                         │
      │   prebuild: scripts/check-data.mjs      ▼
      │   (shape/refs gate, exit 1 = no build)  app/**/page.tsx (server components, run ONCE at build)
      │                                         │  decisions baked with BUILD_NOW:
      │                                         │  hero banner, live/ended lists, sections shown, accent
      ▼                                         ▼
GitHub Action (hourly :07 UTC + daily 09:00) ──► Vercel deploy hook ──► next build ──► out/ (HTML+RSC+JS) ──► CDN
  fires when a banner/event start|end, a code
  expiry or nextVersion.launchAt fell in [now−70m, now]
                                                ▼
Browser: HTML paints → inline <head> scripts run while parsing:
   themeBootScript  (localStorage "wuwa-today:theme" → html[data-theme])
   window.__cd defs → each placeholder's <CdBoot/> calls __cd(parent): writes data-cd-v / reel transforms
→ hydration (useNow() returns null, so it matches the server HTML)
→ shared 1 s clock starts (components/useNow.ts; pauses when the tab is hidden)
→ islands re-derive time state on the client: countdowns, HomeCodes expiry filter,
  EventsBoard live/soon/ended, AmHero "Out now", TeamsExplorer rotation notes
→ user state: localStorage roster / server region / theme; URL hash deep links
```
- **Two clocks:** the build clock decides structure (which sections and banner exist in the HTML); the view clock decides labels inside islands. Anything structural goes stale until the next rebuild. That is why the workflow exists.
- **Accent pipeline:** `body[style --el]` is set server-side to gold `#d9c49b`. `SiteTheme` re-applies the site default (its schedule is unused: `slots=[]`). `ElementTheme` on character pages does `pushElement` / `popElement` via `body[data-el-override]`. Gold-only mode is `html[data-theme="dark"]`.
- **Navigation morphs:** React `<ViewTransition>` shares `char-<slug>` / `fig-<slug>` between cards or the home hero and the character hero. `CharMorph.startMorph` sets `html[data-vt-land]`, and `MorphLanding` scrolls to the top inside the commit.

## 5. State ownership & side-effect boundaries
| State | Owner | Mutation boundary |
|---|---|---|
| Game facts | `data/*.json` (git) | Hand or agent edits → commit → rebuild. Never mutated at runtime. |
| "Is X live?" (structural) | `BUILD_NOW` in `lib/data.ts` | Rebuild only. |
| "Is X live?" (labels) | `useNow()` shared store | 1 s interval, bucketed per consumer; `null` on server and during hydration. |
| Theme | `localStorage["wuwa-today:theme"]` + `html[data-theme]` | `setThemeMode()` dispatches the `wuwa-today:theme` event. |
| Owned roster | `localStorage["wuwa-today:roster"]`, shared by `TeamsExplorer` and `TierExplorer` via `useRoster` | Toggle re-reads storage first; `storage` events sync other tabs; bad values parse to empty. |
| Pull calculator | `localStorage["wuwa-today:pulls"]` (`PullCalculator`) | Restored after hydration; written only on a visitor's change; `normalizeInput` clamps everything. |
| Server region | `localStorage["wuwa-today:server-id"]` (`AmGlance`) | Validated against `SERVER_OPTIONS`. |
| Palette open | `ResonanceNav` state; opened by ⌘/Ctrl-K, `/`, or the `wuwa-today:search` window event | — |
| Deep links | URL hash (`/teams`, `/outfits`, `/events`, `/echo-sets#set-*`, `/glossary#term-*`) | `lib/hash.ts` `hashId()` (guarded decode). The palette sets `location.hash` for same-page results so hashchange handlers run. |
| External I/O | Build: fs reads only (`app/page.tsx` `fs.existsSync` for weapon splashes). Client: one `fetch("/search-index.json")`, memoised, retried on failure. CI: one `curl POST` to the deploy hook. | No timeouts are needed in-app; nothing else talks to the network. |

## 6. Invariants — never violate
1. **Never show an unverified or expired redeem code.** `active` needs ≥2 independent sources or one official Kuro post; dead codes go to `codes-excluded.json`. Every surface that shows a code must re-check `expiresAt` against the view clock (`AmGlance` and `HomeCodes` both do; the build uses `codesLiveAt(BUILD_NOW)`).
2. **Status comes from dates, never from the stored `status` field** (`statusFromDates`). Stored `status` is legacy.
3. **Every timestamp in data carries a UTC offset** (`+08:00` server time, or `Z`). An offset-less value shifts by the build machine's timezone and breaks the workflow's boundary math (it now warns and assumes +08:00; check-data fails it first). Date-only strings are allowed only for `published_at` / `addedAt` style fields.
4. **Hydration safety:** client components never read `Date.now()`, `localStorage`, `location` or `window` during render. Use `useNow()` (null first) and effects. Countdown placeholders carry `data-cd*` attributes plus `<CdBoot/>` and `suppressHydrationWarning` only where `__cd` writes.
5. **Game dates render in server time** (`formatServerDate*`, `Asia/Shanghai`). Viewer-local time appears only after hydration and is labelled "your time".
6. **Client bundles import from `lib/dates.ts`, never `lib/data.ts`** (keeps the JSON out of the browser). Heavy view models cross the boundary as DTOs (`CharacterHubTile`, packed teams, resolved `Thumb`s); `renders.json` stays server-only.
7. **Character registry:** `data/characters/<slug>.json` has `slug === filename`, an import in `lib/characters.ts` **and** an entry in `ALL[]`, plus a portrait file. Weapon icons must exist.
8. **Redirects:** `next.config.js` is canonical; `vercel.json` must match exactly (enforced by check-data). Static export ignores `next.config` redirects in production.
9. **`eventById("…")` ids must exist** (check-data scans `app/`). `teams.json` trios are exactly 3, in role order, using names from its own `characters` index (build throws).
10. **Honesty labels:** estimates carry `timeNote` plus `uncertainFields` (rendered as "estimated"); leaks are never presented as fact; nothing is invented (unknown fields are omitted).
11. **Navigation entries live only in `lib/nav.ts`.**
12. **`countdown-boot.ts` math must equal `lib/dates.ts` reset math and the React countdown output**, or first paint and the first tick disagree.

## 7. Commands
```powershell
npm run dev            # next dev on :3000 (.claude/launch.json "dev")
npm run check          # scripts/check-data.mjs only
npm run build          # prebuild check-data, then next build → out/
npm run lint           # eslint (next core-web-vitals + typescript); baseline 0 errors / 7 img warnings
npm run typecheck      # tsc --noEmit; baseline clean
npm test               # vitest run (npm run test:watch to watch)
npm run verify         # check + typecheck + lint + test: run before every commit
npm run thumbs         # render thumbs (rewrites data/renders.json "thumbs"); also thumbs:events, thumbs:outfits
$env:WUWA_BUILD_NOW="2026-12-22T12:00:00+08:00"; npm run build   # preview another day (always use an offset)
```
- The deploy hook needs the GitHub secret `VERCEL_DEPLOY_HOOK_URL`; without it the workflow logs a notice and exits 0.

## 8. Common change recipes
- **New character:** add `data/characters/<slug>.json` → `import c_x from "@/data/characters/<slug>.json"` **and** add it to `ALL[]` in `lib/characters.ts` → portrait `public/images/chars/<slug>.webp` → optional render in `renders.json` plus `npm run thumbs` → `npm run check`.
- **New event:** append to `events.json` (offset timestamps, unique `id`) → art in `public/images/events/` → `npm run thumbs:events` (check-data fails on a missing thumb) → `npm run check`.
- **Banner flip / new version:** follow `UPDATE_PLAYBOOK.md` §2–3 and "Between versions". Also update the code-pinned pieces: `lib/v4-cast.ts` (`V4_VERSION` gates the home takeover), and `app/pull-planner/page.tsx` `PLAN_VERSION` / `FIVE_STARS` / plans / `Availability` window.
- **New route:** add `app/<route>/page.tsx`; add it to `lib/nav.ts` if navigable, otherwise to `lib/site-pages.ts` (a test fails if it's in neither), and to `app/sitemap.ts` (manual list).
- **New convene rule change:** edit `data/convene-rules.json` (two sources, `checked` date); Banners' calculator reads it, and `tests/pulls.test.ts` pins the numbers.
- **New redirect:** add it to both `next.config.js` and `vercel.json` (check-data fails when they disagree).

## 9. Fragile areas (touch with care)
| Area | Why |
|---|---|
| Build clock vs view clock (`lib/data.ts`, every home section) | Structural state is frozen until the next rebuild; correctness depends on the workflow firing. |
| `.github/workflows/rebuild-at-phase-boundaries.yml` | Inline Python boundary math; bad dates are skipped with a warning instead of killing the run. Edit with care: it is the only thing that rebuilds the site at phase flips. |
| `lib/countdown-boot.ts` | Minified duplicate of the date math; aborts the whole root if reel column count ≠ digit count (e.g. ≥100 days); silent `catch`. |
| URL-hash handlers (`Wardrobe.tsx`, `TeamsExplorer.tsx`, `EventsBoard.tsx`) | Must read the hash through `hashId()` after hydration; `app/error.tsx` is the last-resort boundary. |
| Name resolution | Several slug strategies; banner names like `"Yangyang: Xuanling"` need `getCharacterByName` (a test checks every banner 5-star resolves). |
| Hard-coded version content | `lib/v4-cast.ts`, `AmHero` title split, pull planner `"3.8"`, `sitemap.ts` route list, `SiteTheme slots=[]` (unused schedule). |
| Overlapping phases | Estimated phase times can overlap (3.8: phase 2 starts 6 h before phase 1 ends). check-data warns; the site leads with the newest live phase. |
