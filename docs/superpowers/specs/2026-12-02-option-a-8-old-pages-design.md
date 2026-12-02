# Option A plan 8: the old pages (design)

Status: draft for Tom's approval, Dec 2, 2026. Parent spec: `2026-11-30-new-direction-design.md`.
Previous: `2026-12-02-option-a-7-desktop-design.md` ("Not in plan 7 (plan 8)"). Look mockups,
built from real Dec 2 data: https://claude.ai/artifact/GZ8i5rEyqdTZi9C8DeURbu (source kept in
the session scratchpad as `plan8-looks.html`).

## Why

Sixteen pages still wear the old look: the 5 Beginner pages, Echo sets, Teams, Glossary, Graphics
settings, Leaks, Outfits, Phase 2, Pre-farm, Save for 4.0, Version and Version 4.0. They sit
inside the new shell (bar, dock, Menu) but carry their own type, cards and colours, so the site
feels like two sites. Under them, six old stylesheets and three old fonts still load on every
page, and the footer and skip link are the old ones. Plan 8 finishes the move: every kept page in
the new look, the short-lived pages folded away, then the old layer deleted.

Tom asked for it to be done "carefully and beautifully".

## What Tom decided (Dec 2)

1. **The sort.**
   - Keep: Teams, Echo sets, Outfits, Leaks, Glossary, Graphics settings.
   - Merge: `/beginner` and its 4 subpages become one Beginner guide with jumps for First week,
     Convene, First teams and Mistakes. Old links land on their section.
   - Merge: `/version` and `/version-4-0` become one `/version` page with tabs like Banners ("3.8
     now", "4.0 Dec 22"). On launch day the tabs move along. `/version-4-0` opens its tab.
   - Retire with redirects: Phase 2 (to Banners' Phase 2 tab), Save for 4.0 (to
     `/banners#afford`), Pre-farm (to Banners). Their useful bits move into Banners and Events.
2. **Looks** (picked from the mockups):
   - Outfits: **Showroom**. Big art for the 10 outfits, newest first; the rest on shelves by kind.
   - Teams: **Mode select**. Four mode tabs, plus a "Teams I can field" switch.
   - Version 4.0's seven: **Card strip**. Tall official cards in a strip you swipe.
   - Footer: **Quiet**. A small two-column list of pages, then the disclaimer.
3. **Part 1 and part 2 of the playback**, as written, including every call under "My calls".
4. **Two rounds.** Round 1 builds the pages, redirects, footer and skip link, and goes live.
   Round 2 deletes the old stylesheets, fonts and components after Tom has used round 1 on the
   phone. One spec (this one), two plans.

## Goals

- Every kept page is in the new look, on phone and desktop, with no old classes left in it.
- Every old URL still lands somewhere useful: the right page, the right tab or the right section.
- Nothing a reader can do today is lost unless this spec drops it by name.
- After round 2, the site loads one stylesheet family (`select.css` and the page sheets built on
  it) and two fonts (Dela Gothic One, Zen Kaku Gothic New).

## Non-goals

- New content. Pages carry the words and data they have today, reshaped. Copy can be tightened
  to fit rows and chips; facts don't change.
- New data files or fields, except what a tab or hash needs to work (for example a version id).
- Home, Banners, Events, News, Characters, Resonator pages and the five endgame guides, beyond the
  small additions named here (Banners' tab link and "What to farm" links).
- The open items from plan 7 (taller guide left halves on laptops, Events' estimated times, News
  ordering, the trail quirk).

## Anti-goals (a failure even if it works)

- A kept page that still looks half old: cream cards, serif type, padded boxes, old pills.
- An old link that lands on a 404, the top of an unrelated page, or the wrong tab.
- Round 2 changes how any new-look page looks. Deleting the old layer must be invisible.
- The new pages drift from the system: their own sticky offsets, chip styles, header sizes or
  hover rules instead of the shared ones.
- Anything that reads as slop: purple or neon gradients, heavy shadows, glass, padded cards,
  whimsical colour, cursor glow, corner brackets.
- Version breaks on launch day: a blank tab, two "now" tabs, or a 4.0 tab that vanishes before
  4.0's notes are in.

## Constraints

- Copy rules: no em dashes, middle dots or arrows in visible copy, sentence case, no caps
  eyebrows.
- Images only from `public/`. No new image files, no downloads, no new npm packages.
- Server time (UTC+8) for every date and time.
- Reduced motion turns off every new transition and smooth scroll.
- Hand-formatted at about 140 columns. Never run prettier.
- CSS specificity: page link and hover rules need `body.rs .<root> …` in front (plan 6 and 7).
- Static export: redirects go in both `vercel.json` and `next.config.js`; the existing test in
  `tests/data-rules.test.ts` keeps the two lists equal.
- Checks: `npm run verify` and `npm run build` stay green. The page count changes (it drops by
  the 8 removed routes: Phase 2, Save for 4.0, Pre-farm, the 4 Beginner subpages and Version 4.0,
  so 97 to 89 unless a route is added); the plan states the new number.
- Browser checks at 375×812, Tom's 669×951, 466×678 and 890×626 (iPhone Duo folded and open),
  1024×768, 1280×800 and 1280×600. No sideways scroll anywhere.
- Git: commit on `feat/option-a` with the noreply identity ("Thomas T",
  `73091875+thomasttrr@users.noreply.github.com`); end messages with the Co-Authored-By line.
  Never stage `.superpowers/`. Merge main into the branch before any push; no push to main and no
  PR without Tom saying so in that turn.

## Approaches considered

1. **Two rounds (picked by Tom).** Round 1: the pages, redirects, footer and skip link, live
   when done. Round 2: delete the old layer once round 1 has been used on the phone. Each plan is
   short enough to build on a fresh context, and the deletion is proven by build, tests and
   screenshots against a look Tom has already seen.
2. **One round.** One plan, one go-live, about 20 tasks. The last tasks (the deletion that
   touches every page) would run on a long, compacted context, and one review covers a huge diff.
3. **Page by page.** Each page live as it's done. Daily progress, but 8 or more pushes, each with
   a merge of Muse's data commits, and old and new footers side by side for a while.

## Round 1: the pages

### Shared pieces (first, so the pages build on them)

1. **Footer (Quiet).** After the page's content: the site index as two columns of small links
   grouped by Menu group (Live; Characters & builds; Learn), then the disclaimer, word for word
   from today's footer. It stays `nav#site-index`, the no-JavaScript fallback for Menu and
   search. Ink ground, grey rules, no colour band. It replaces `.site-footer` and friends.
2. **Skip link.** First focusable element, hidden until focused, then an ink pill with paper
   text at the top left, above the bar. Target stays `#main`.
3. **Menu.** The Plan group goes (`NAV_GROUPS` loses "Plan"; Save for 4.0 and Pre-farm leave
   `NAV_ITEMS`). Beginner's entry stays under Learn and points at `/beginner`.
4. **Pages list.** `site-pages`, the sitemap and the search index drop `/phase-2`,
   `/save-for-40`, `/pre-farm` and the 4 Beginner subpages, and stop listing `/version-4-0` as its
   own page. Their search entries point at the new homes (for example "Pity rules" finds
   `/beginner#convene`).
5. **Guide template additions.** Beginner, Echo sets, Glossary, Graphics settings and Leaks run
   on `GuidePage`. Where the four section kinds (rows, list, rewards, teams) don't fit, the
   template gains a kind rather than a page growing its own layout. Expected needs: set cards
   (Echo sets), a switch between a few views (Graphics settings), claims with an evidence chip and
   an optional spoiler cover (Leaks), and the card strip (Leaks, Version).
6. **Card strip.** One component, used by Version's 4.0 tab and Leaks' cast: official cards at
   132×235 on phone in a sideways strip with scroll snap and names under, wrapping into a row on
   desktop. A Resonator with no official card in `public/` gets a plain card in their element
   colour with their name. Tapping a card opens its notes in a sheet (the mockup Tom picked from
   says "tap one for its notes"), built on the same pattern as Outfits' quick-look sheet. On
   Version the sheet holds what `/version-4-0` shows per card today: tagline, reveal time, notes
   and Tacet Mark. On Leaks it holds that Resonator's claims with their evidence chips.

### Version (`/version`)

Built first among the pages: it has to be right before 4.0 on Dec 22. Version's tasks come
first in round 1 and leave the site whole on their own, so Version could go live alone if the
rest slips. Whether it does is Tom's call at the time, like every push.

- **Rail.** Banners' rail, reused: progress bars over tab cards (paper; ink when selected). Two
  tabs at most:
  - the current version, `bannerMeta.version` ("Live now", "N days left");
  - the next version, while `nextVersion` has a launch day **and** a written preview exists for
    it ("From Dec 22", "in N days"). Today only 4.0 has one (`V4_VERSION`, as `leakNext` checks).
  The next tab does **not** key off `nextVersionPending`: it stays when Muse adds the next
  version's banners before launch.
- **Launch day, before Muse moves the site's version.** Once the browser clock (server time)
  passes the launch, the next tab reads "Out now" and opens by default; the old version's tab
  reads "Ended" and stays reachable. Never two "Live now" tabs.
- **After Muse moves `_meta.version`** (and drops or replaces `nextVersion`): the new version is
  the current tab with the live sections, built exactly as today from `bannerMeta.version`. The
  old version's tab and the preview sections are gone. The live sections are never built for a
  version other than the site's current one.
- **A next version with no written preview** (for example 4.1 announced with a launch day): no
  tab. The current tab shows one row with its launch day instead.
- **Links.** `/version#3-8` and `/version#4-0` open that tab (dots become dashes). With no hash,
  the live tab opens. `/version-4-0` redirects to `/version#4-0`.
- **Live tab sections** (today's data-driven `/version` content): What's new (today's spotlight
  on the new Resonator, `#vo-new`), What changed (today's story and system notes from
  `version-notes.json`, `#vo-changes`), Events, Codes, Cosmetics. Today's "The banners" section becomes one row linking to
  `/banners`, since Banners owns that. The launch checklist stays in the tab of the version it
  belongs to while any of its items is active.
- **Next tab sections** (today's `/version-4-0` content): Embers of the Everbright, the trailer,
  the seven (card strip), playable drip, the gameplay reveal (the same youtube-nocookie embed),
  confirmed and not yet announced, what happens next.
- **Colour and art.** The header takes the selected tab's lead: the live tab uses Banners'
  featured Resonator for the live phase (`featuredChar`), the next tab uses `leakLead()`. On
  desktop, Version is the one plan 8 page with art in its left half, placed as Banners does.

### Teams (`/teams`)

- **Mode tabs**, 2×2 on phone, a column in the left half on desktop:
  - Best: "18 teams". The 18 general teams, then the 9 variants as a second section.
  - Tower: "Resets Mon Dec 7". A live timer to the reset, then each tower's buff and teams.
  - Wastes: "Resets Mon Dec 21". A live timer, the stage effect, tokens and halves.
  - Budget: "12 free to build". The 12 budget teams.
  Tab lines come from `data/teams.json`, so they change with the data.
- **Switch:** "With anyone" or "Teams I can field", using today's saved roster (`useRoster`,
  same key). With an empty roster, "Teams I can field" shows one line, "Mark your roster first",
  with a jump to the Character index, as today.
- **Character index** (kept, after the tab's teams, outside the tabs): a face grid in the new
  face-tile look, but the faces are buttons, not links. As today, tapping a face sets the focus
  (only teams with that Resonator, a chip to clear it), and "Mark my roster" switches the grid to
  marking who you own. It is the site's only roster editor, so it stays. On desktop it is a row
  in the left half's index.
- **Rows:** team name, tag, why, three faces, in the guide template's team-row style. Faces in
  team rows keep linking to the Resonator page.
- **Links:** `#best`, `#variants`, `#tower`, `#wastes` and `#budget` open the right tab (and
  section). The Endstate Matrix stays on `/endstate-matrix`.

### Beginner (`/beginner`)

- One guide on the template, four chips: First week, Convene, First teams, Mistakes.
- First week: the free roster, Union Level milestones (as reward rows: UL 5, 15, 25, 45),
  Echoes and the Data Bank. Convene: the beginner banner flow, the newer flow note, pity rules,
  where your pulls go. First teams: the three starter teams (team rows), team rules. Mistakes:
  the traps and the fixes.
- Facts row from today's pages (for example "6 free Resonators", "UL 45, a free 5★ weapon").
- Section ids `first-week`, `convene`, `first-teams`, `mistakes`. Today's in-page anchors
  (`roster`, `milestones`, `echoes`, `flow`, `new-voyage`, `pity`, `spend`, `teams`, `rules`)
  keep working as aliases.
- Redirects: `/beginner/start-here` to `/beginner#first-week`, `/beginner/convene-guide` to
  `#convene`, `/beginner/first-teams` to `#first-teams`, `/beginner/mistakes` to `#mistakes`.

### Outfits (`/outfits`)

- **Showroom.** Chips jump between shelves: Outfits 10, then the existing shelves (accessories,
  weapon skins, gliders and wings, echo skins, bikes, the rest), each with its count.
- **Outfits shelf:** newest first. The newest gets big art with its name, Resonator, kind,
  version and price line (for example "2,480 Lunite in the Outfit Store, 1,980 during 3.8"); the
  rest go 2 across with art.
- **Other shelves:** icons 4 across with the name under. Long shelves (bikes: 85) show a first
  row or two and open in place, as the Wardrobe does today.
- Kept from the Wardrobe: search, shelf chips, open-a-shelf, the quick-look sheet.

### Echo sets, Glossary, Graphics settings, Leaks

- **Echo sets:** the five sets as set cards (icon, name, 2-piece and 5-piece lines, "For" faces),
  then the new echoes at a glance, then the farming plan.
- **Glossary:** its groups become the chips ("Jobs in a team", "The numbers", and so on); each
  term is a row.
- **Graphics settings:** the big options, what Kuro advises, then "What to pick" as a four-way
  switch: High-end PC, Mid-range PC, Older PC and phones, Console. Sources last.
- **Leaks:** timeline, Anna, Lucielle, the region and systems, the wider 4.x cast, sources. Each
  claim carries News' evidence chip (`EvidenceTag`, `lib/leak-tags.ts`). Spoiler covers stay,
  tap to reveal. The 4.x cast uses the card strip.
- **Header colour:** every page takes the Home pick's colour, like Events and News.
- **Desktop:** from 1024px all four split like plan 7 (title, controls and index on the left,
  content on the right), with no art.

### Retired pages

- `/phase-2` redirects to `/banners#phase-2`. Banners learns `#phase-N`: it opens phase N of the
  version on the rail, unless that phase has ended while a later one runs (then the normal
  opening rule applies). Each featured Resonator in a phase panel gets a "What to farm" link to
  `/characters/<slug>#farming` (via `prefarmHref`). The double-drop note (ends Dec 3, already on
  Events), the weekly-boss warning (only mattered before Dec 3) and the end-date rumour are not
  moved.
- `/save-for-40` redirects to `/banners#afford`. Its three questions are already answered by the
  calculator (still-to-earn Astrite, the worst case) and Who to pull. Nothing moves.
- `/pre-farm` redirects to `/banners`. Its guides already live on Resonator pages under
  `#farming`, reached by the new links.
- `data/prefarm.json` and `lib/prefarm.ts` stay: Resonator pages and `prefarmHref` use them.

### Muse briefing

`docs/superpowers/specs/2026-12-01-muse-briefing.md` is updated in round 1: the new routes, the
retired pages and their redirects, and which data file feeds each kept page (Teams from
`teams.json`, Outfits from `outfits.json`, Version's live tab from the version notes, and so on).
It says that when a version launches, its notes are what turn its tab from preview to live.

## Round 2: the clean-up

Runs after Tom has used round 1 live. In order:

1. Delete `content.css`, `resonance.css`, `resonance-shared.css`, `guide-kit.css`,
   `theme-dark.css` and `aftermath.css`, after moving anything new-look pages still lean on into
   `select.css`. Known today: `container`, `og`, `site-footer*` and `skip-link` (gone after round
   1), plus base rules nothing names (link colours, resets). `body.rs` stays.
2. Remove the Cormorant, Jost and Geist Mono `next/font/google` imports and their variables.
3. Drop the `og` body class.
4. Delete old components once nothing imports them (`PageHero`, `ObsidianSectionHead`,
   `ObsidianToolbar`, `Reveal`, `UpdatedStamp`, `MaterialTable` and any others the plan finds).
5. Prove "invisible": screenshots of every new-look page type at the test sizes, before and
   after, show no difference.

## My calls (Tom approved the set; any can still change)

1. Beginner, Echo sets, Glossary, Graphics settings and Leaks use the guide template.
2. Graphics settings' "What to pick" is a four-way switch.
3. Leaks keep spoiler covers, add evidence chips, and show the cast in the card strip.
4. Version's live tab: what's new, what changed, events, codes and cosmetics.
5. Header colour from the Home pick everywhere; Version from its tab's lead.
6. Desktop split for all of them; art only on Version.
7. Retired pages' leftovers as listed above; the Plan group goes from the Menu.
8. Each page's own old stylesheet (`teams.css`, `outfits.css`, `leaks.css`, `version.css`,
   `version-4-0.css`) goes in round 1 with its page; only the shared old layer waits for round 2.

Made while writing this (not in the playback; Tom checks these while reading):

9. Teams keeps its Character index after the teams (focus picker and the only roster editor).
   An earlier draft dropped it; the builder check showed that would lose both jobs.
10. The Wardrobe's "Surprise me" button goes; search, shelves and the quick-look sheet stay.
11. Gliders and wings share a shelf; display themes and the collection item sit on a last shelf.

From the builder check (settled without Tom, recorded so they can be checked):

12. Version's next tab follows `nextVersion` plus a written preview, not `nextVersionPending`.
13. Version's preview turns live when Muse moves `_meta.version`, not when notes appear.
14. A next version with no written preview gets no tab, only a launch-day row.
15. Card strip cards open a notes sheet, as the picked mockup says.
16. Version is built first and kept separable, so it can go live alone if Tom chooses.

## Left to the builder

- How `GuidePage` grows its new section kinds, and how a chip can cover several sections
  (Beginner's First week holds three of today's sections).
- How the Version rail shares code with Banners' rail (`bannerTabs` and its CSS) without Banners
  changing.
- Markup and exact sizes, within the system: chips, rules, face tiles, header sizes.
- Tests: tab and hash logic as pure functions (Version's rail in all four states: before launch,
  next version's banners added, launched before Muse moves the version, after the move; Teams'
  hashes, Banners' `#phase-N`); every redirect (source, target, both config files); nav, sitemap,
  search and site-pages lists; CSS checks in the style of `tests/characters-css.test.ts` for the
  anti-goals; and, in round 2, that no source file imports a deleted sheet, font or component.

## Not in plan 8

- Plan 7's open items listed under Non-goals.
- Any page not listed above.
