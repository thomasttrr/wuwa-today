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
