# Option A build: roadmap

Spec: `docs/superpowers/specs/2026-11-30-new-direction-design.md` (approved Nov 30, 2026).
Visual reference: `docs/superpowers/prototype/phone.dc.html` (390 x 844) and
`docs/superpowers/prototype/desktop.dc.html` (1280 x 800). These are the canvas boards, copied
in. Their CSS values are the design; their `/_blob/...` image URLs stand for the repo's own
files in `public/images/renders/` and `public/images/chars/`.

The spec covers seven pieces of work. Each gets its own plan, written when the one before it
is done, so each plan starts from the code as it is then. Plan 1 is written in full now.

| Plan | Ships | Needs first |
|---|---|---|
| 1. Shell and Home | Option A tokens and fonts, dock and top bar, pause menu with search, colour wipe, back pill, the new Home (hero with memory, news feed, quest log, code, guides) on phone and desktop, `data/news.json`, the event and verdict fields Home reads, and a plain `/news` list | PR #5 and PR #6 merged into `main` |
| 2. News page | Kind tabs, sticky day headings, last-visit line, the "N new" pill on Home, empty tabs, `/news#<id>` links | Plan 1 |
| 3. Banners | Phase rail, Who to pull, the calculator, the rerun tracker, the 4.0 leak tab, the numbered phase history, `/pull-planner` folded in | Plan 1 |
| 4. Events | Week strip, groups by end day, rows that open, the ended fold, shared ticks | Plan 1 |
| 5. Guide template | One guide layout with section chips and the event tick, then every guide moved onto it | Plans 1 and 4 |
| 6. Characters and Resonator pages | Faces by tier with the Tier list merged in, a page per Resonator with the glance card and chips | Plans 1 and 5 |
| 7. The rest | Remaining pages in the new look, desktop layouts for Banners, Events, News and guides, old CSS and fonts removed | Plans 2 to 6, and Tom's look at the desktop board |

How the work ships (my call, open to change):

- One branch, `feat/option-a`, cut from `origin/main`. Every plan commits there. Nothing touches
  `main`. No PR opens until Tom says so.
- Each push gets a Vercel preview, which is how Tom checks it on a phone.
- Pages a plan hasn't reached keep their current look inside the new shell until their plan
  lands. The branch goes to `main` when Tom decides it's ready, most likely after Plan 6.
