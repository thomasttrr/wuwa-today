# Muse briefing: main is now the Option A site

Written Dec 1, 2026, when `feat/option-a` became `main`. Paste everything below the line into Muse.

---

WuWa Today's `main` branch is now the redesign we've been building, "Option A: Character Select". It's a dark, phone-first site: each page sits under a header in the featured character's element colour, with a bottom dock (Home, Banners, Events, News, Characters, Menu). Pushing to `main` updates the live site, so treat every push as going live.

**What stays the same for you**

- `data/news.json` feeds Home's five newest items and the News page. Its field rules are still in `docs/superpowers/specs/2026-11-30-muse-news-prompt.md`. Your Dec 1 items are all in.
- `UPDATE_PLAYBOOK.md` still describes the routine for codes, banners and patches.

**What to know now**

- Pages read these files at build time: `data/banners.json` (Home's hero, Banners), `data/events.json` (Home's quest log, Events, the guides' ticks), `data/teams.json` (Teams, the Whimpering Wastes guide) and `data/codes.json`.
- Never rename an `id` in `events.json` or `news.json`. Players' saved ticks and links like `/events#<id>` use them.
- Guide pages (`app/*/guide.ts`) take no em dashes, middle dots or arrows. The tests fail on them.

**Before every push**

1. Run `npm run verify` (data rules, types, lint, tests) and `npm run build`. Both must pass.
2. Commit as the author of the latest commit on `origin/main` (`git log -1 --format='%an <%ae>' origin/main`), never as the machine's own git identity.

**Still to come**

Characters and Resonator pages (plan 6), then the remaining pages and desktop layouts (plan 7). Each is built on a branch with a Vercel preview, then merged into `main`. The design is `docs/superpowers/specs/2026-11-30-new-direction-design.md`, and each plan and its rulings are in `docs/superpowers/plans/`.

---

## Plan 8, round 1 (Dec 3, 2026)

Paste this part into Muse once plan 8 round 1 is on `main`.

**The pages now**

- `/version`: one page with a version rail. The live version's tab (`#3-8` today) holds the launch, what's new, banners, changes, events, codes and cosmetics. The next version's tab (`#4-0`) is the preview.
- `/teams`: mode tabs (one per game mode), each team at `/teams#team-<id>`.
- `/outfits`: the Showroom, every outfit at `/outfits#<id>`.
- `/beginner`: one guide with four parts (`#first-week`, `#convene`, `#first-teams`, `#mistakes`).
- `/echo-sets`, `/glossary`, `/graphics-settings` and `/leaks`: guide pages. Their copy lives in `app/<route>/guide.ts` (echo sets also in `lib/echo-sets.ts`, glossary in `lib/glossary.ts`).
- `/banners`: `#phase-N` opens that phase while it hasn't ended; each featured 5-star links to their Farming section.

**Retired routes (permanent redirects, in both `next.config.js` and `vercel.json`)**

| Old route | Now |
|---|---|
| `/version-4-0` | `/version#4-0` |
| `/beginner/start-here` | `/beginner#first-week` |
| `/beginner/convene-guide` | `/beginner#convene` |
| `/beginner/first-teams` | `/beginner#first-teams` |
| `/beginner/mistakes` | `/beginner#mistakes` |
| `/phase-2` | `/banners#phase-2` |
| `/save-for-40` | `/banners#afford` |
| `/pre-farm` | `/banners` |

Link to the new homes, never the old routes.

**Which file feeds which page**

- Teams: `data/teams.json`.
- Outfits: `data/outfits.json`.
- Version's live tab: `data/banners.json` (`_meta`), `data/version-notes.json`, `data/launch.json`, `data/events.json`, `data/codes.json` and `data/outfits.json`; the featured Resonators' verdicts come from `data/characters/<slug>.json`.
- Version's preview tab: `app/version/Preview40.tsx` and `app/version/preview-40-data.ts`, hand-written. Not a data file.
- Leaks: `app/leaks/guide.ts`, hand-written. Every claim carries a leak tag (`lib/leak-tags.ts`).

**Turning a version live**

Moving `_meta.version` in `data/banners.json` to the new version (and removing `nextVersion`) is what turns that version's tab on `/version` from preview to live. Do both in the same commit as the new version's banners.

**Copy in data files**

Text these pages show takes no em dashes (—), middle dots (·) or arrows (→). Write a colon, a semicolon, a comma or a new sentence instead. The Dec 3 sweep fixed the ones already there:

- `data/teams.json`: eleven team notes (Xuanling, Hiyuki, Sigrika twice, Jingran twice, Hsin, Augusta, Cartethyia, Hecate and Cantarella, Hiyuki with Chisa).
- `data/version-notes.json`: three 3.8 notes (the Chapter IV Act V title, the Soul Train story note, the Rover Echo set change).
- `data/events.json`: three event blurbs (Lollo's commission event, the 3.8 login event, the Second Solaris school event).
- `data/launch.json`: the maintenance Astrite line.
- `data/outfits.json`: the Outfit Store price line.
- `data/characters/lily.json`: her pull verdict ("Worth it if you run Unison or Echo teams").
