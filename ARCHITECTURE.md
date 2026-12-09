# ARCHITECTURE — wuwa-today

Onboarding spec for AI coding sessions. Kept lean by the Dec 2026 context audit: anything the code, types or tests already say was deleted (directory map, data/loader tables, lib module list, state table, command list — read the code and `package.json` instead). What remains is what an agent cannot derive: the data flow, the invariants, change recipes and the fragile areas. IDs like H1/M4 refer to the Nov 2026 audit (`AUDIT_REPORT.md`, added in 9cae1d8 and later removed from the tree). All four HIGHs and all eleven MEDIUMs are fixed; §4 lists what is still fragile.

## 0. Read first
- **Next.js 16.4.6 / React 19.3.1 / TypeScript 5.9.3 (strict).** APIs differ from older training data. Read `node_modules/next/dist/docs/` before writing Next code. `next dev` rewrites the `AGENTS.md` block and `next-env.d.ts`; that diff is expected.
- **Static export** (`next.config.js: output: "export"`, `images.unoptimized`). No server runtime, no DB, no API routes at request time. Hosted on Vercel as static files from `out/`.
- **Content is data:** game facts live in `data/*.json`, imported at build time. Guide pages (beginner, leaks, glossary, graphics-settings, echo-sets, solaris-endings, calamity-effigy, endstate-matrix, lahai-roi-blocks, whimpering-wastes) keep their copy in `app/<route>/guide.ts`, drawn by `components/guide/GuidePage.tsx`; `checkGuide` in `lib/guide.ts` holds the copy rules. Version's 4.0 preview is hand-written in `app/version/Preview40.tsx`.
- Standing rules for agents live in `AGENTS.md`. Product rules live in `README.md` (trust rules), `UPDATE_PLAYBOOK.md` (ops runbook), `DESIGN.md` (visual system), `data/SOURCES.md` (provenance).

## 1. End-to-end data flow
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
   staleHeroScript  (marks html[data-hero-stale] when the build is older than the last phase change)
→ hydration (useNow() returns null, so it matches the server HTML)
→ shared 1 s clock starts (components/useNow.ts; pauses when the tab is hidden)
→ islands re-derive time state on the client: countdowns, CodeTile expiry filter,
  Events live/soon/ended, the Home hero, TeamsExplorer rotation notes
→ user state: localStorage roster / pulls / hero pick / news seen; URL hash deep links
```
- **Two clocks:** the build clock decides structure (which sections and banner exist in the HTML); the view clock decides labels inside islands. Anything structural goes stale until the next rebuild. That is why the workflow exists.
- **Accent pipeline:** `html[style --el]` is set at build time to the live phase's hero colour. `Shell` switches it to the saved hero pick (`localStorage["wuwa-today-hero"]`); `--el` is a registered `<color>`, so the change eases.

## 2. Invariants — never violate
1. **Never show an unverified or expired redeem code.** `active` needs ≥2 independent sources or one official Kuro post (enforced by check-data); dead codes go to `codes-excluded.json`. Every surface that shows a code must re-check `expiresAt` against the view clock (`CodeTile` in `HomeCodes` does; the build uses `codesLiveAt(BUILD_NOW)`).
2. **Status comes from dates, never from the stored `status` field** (`statusFromDates`). Stored `status` is legacy.
3. **Every timestamp in data carries a UTC offset** (`+08:00` server time, or `Z`). An offset-less value shifts by the build machine's timezone and breaks the workflow's boundary math (it now warns and assumes +08:00; check-data fails it first). Date-only strings are allowed only for `published_at` / `addedAt` style fields.
4. **Hydration safety:** client components never read `Date.now()`, `localStorage`, `location` or `window` during render. Use `useNow()` (null first) and effects. Countdowns render from `useNow()` after hydration.
5. **Game dates render in server time** (`formatServerDate*`, `Asia/Shanghai`). Viewer-local time appears only after hydration and is labelled "your time".
6. **Client bundles import from `lib/dates.ts`, never `lib/data.ts`** (keeps the JSON out of the browser). Heavy view models cross the boundary as DTOs (`CharacterHubTile`, packed teams, resolved `Thumb`s); `renders.json` and `rigs.json` stay server-only (`lib/rigs.ts` hands pages a small `LiveRig`).
7. **Character registry:** `data/characters/<slug>.json` has `slug === filename`, an import in `lib/characters.ts` **and** an entry in `ALL[]`, plus a portrait file. Weapon icons must exist.
8. **Redirects:** `next.config.js` is canonical; `vercel.json` must match exactly (enforced by check-data). Static export ignores `next.config` redirects in production.
9. **`eventById("…")` ids must exist** (check-data scans `app/`). `teams.json` trios are exactly 3, in role order, using names from its own `characters` index (build throws).
10. **Honesty labels:** estimates carry `timeNote` plus `uncertainFields` (rendered as "estimated"); leaks are never presented as fact; nothing is invented (unknown fields are omitted).
11. **Navigation entries live only in `lib/nav.ts`.**

## 3. Common change recipes
- **New character:** add `data/characters/<slug>.json` → `import c_x from "@/data/characters/<slug>.json"` **and** add it to `ALL[]` in `lib/characters.ts` → portrait `public/images/chars/<slug>.webp` → optional render in `renders.json` plus `npm run thumbs` → on Tom's PC, `npm run rigs -- <slug>` for its animated art (needs `3d-stuff/`; a rig that doesn't match the render stays still, with the reason in `data/rigs.json`; `npm run stills -- <slug>` then draws the picture from the rig itself, which changes what the picture shows, so it is Tom's call) → `npm run check`.
- **New event:** append to `events.json` (offset timestamps, unique `id`) → art in `public/images/events/` → `npm run thumbs:events` (check-data fails on a missing thumb) → `npm run check`.
- **Banner flip / new version:** follow `UPDATE_PLAYBOOK.md` §2–3 and "Between versions". Also update the code-pinned pieces: `lib/v4-cast.ts` (`V4_VERSION` gates the home takeover), and `data/pull-plans.json` (Banners' Who to pull: its `version` and one pick per account).
- **New route:** add `app/<route>/page.tsx`; add it to `lib/nav.ts` if navigable, otherwise to `lib/site-pages.ts` (a test fails if it's in neither), and to `app/sitemap.ts` (manual list).
- **New convene rule change:** edit `data/convene-rules.json` (two sources, `checked` date); Banners' calculator reads it, and `tests/pulls.test.ts` pins the numbers.
- **New redirect:** add it to both `next.config.js` and `vercel.json` (check-data fails when they disagree).

## 4. Fragile areas (touch with care)
| Area | Why |
|---|---|
| Build clock vs view clock (`lib/data.ts`, every home section) | Structural state is frozen until the next rebuild; correctness depends on the workflow firing. |
| `.github/workflows/rebuild-at-phase-boundaries.yml` | Inline Python boundary math; bad dates are skipped with a warning instead of killing the run. Edit with care: it is the only thing that rebuilds the site at phase flips. |
| URL-hash handlers (`Wardrobe.tsx`, `TeamsExplorer.tsx`, `BannersPage.tsx`, `PauseMenu.tsx`) | Must read the hash through `hashId()` after hydration; `app/error.tsx` is the last-resort boundary. |
| Name resolution | Several slug strategies; banner names like `"Yangyang: Xuanling"` need `getCharacterByName` (a test checks every banner 5-star resolves). |
| Hard-coded version content | `lib/v4-cast.ts`, `sitemap.ts` route list. |
| Animated character art (`components/art/`, `scripts/make-rigs.mjs`) | The still `<img>` is the picture; a WebGL canvas plays over it only after load, in view, with motion allowed, and any failure leaves the still. It plays on character pages, the home hero (the picked character only), the Menu, and the Banners and Version side art from 1024px (those crop the picture to cover their frame, and `coverCanvas` crops the canvas the same way; `sideArtCrop` holds the shared numbers); one character moves at a time (`artTurns` in `lib/live-art.ts`): the open Menu holds the page's art still. The hero cast's `art.live` rides on every page through the Shell, so keep it small (a test caps it). `rig-engine.ts` is the only importer of `vendor/rigby2d` and loads by dynamic `import()` only (a test enforces both). A changed render needs `npm run rigs` again, or the placement drifts (tests/rigs-data checks the render file). `?art=check`, `?art=30`, `?art=nomip`, `?art=nosoft`, `?art=off` are the by-eye checks. Chest soft motion (`soft-motion.ts`): a damped spring per chest area, driven by the torso's motion in the idle loop, adds small mesh offsets after each pose (a few pixels at most, at rest on the first frame). `data/soft-motion.json` holds Tom's excluded list (never marked; a test enforces it), the hand-placed marks, and the specs `npm run soft` places from them, keyed by rig file: `npm run rigs` runs it last, and a rebuilt rig without an entry plays as before. `npm run soft -- --sheet out.png` rings every mark to check by eye. Pictures marked `from: "rig"` in `renders.json` are drawn from the rig (`scripts/rigs/still.mjs`, `paint.mjs`): `npm run rigs` redraws them first, names them by content hash (phones and the offline worker keep `/images/` files, so a changed picture must get a new name; tests check every name) and uses the drawing's exact placement, so never edit those files by hand, and never resample them with sharp (its resize shifted them by up to half a pixel). Colour check: open the character page with `?art=check,nomip` and paste `scripts/rigs/still-check.js` into the console; a drawn picture must beat the live characters' numbers. |
| Overlapping phases | Estimated phase times can overlap (3.8: phase 2 starts 6 h before phase 1 ends). check-data warns; the site leads with the newest live phase. |
