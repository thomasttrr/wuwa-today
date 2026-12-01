# Option A plan 1: rulings and deferred minors

Every call made on Tom's behalf while building plan 1 (shell and Home), in order, each with what it costs if wrong. Copied from the run's ledger before it was deleted.

## Rulings I made

1. **Setup**: work in the main checkout on feat/option-a, not a separate worktree — the dev-server config (.claude/launch.json) and Tom's preview flow live here and the checkout had nothing else in flight (design/tide-chart committed) — cost if wrong: switching branches here later needs a clean tree.
2. **Task 1**: lint ignores .claude/** and .superpowers/** — other sessions' worktrees under .claude/worktrees made lint report 942 errors in code that isn't this checkout's; the app has 0 errors — cost if wrong: none, those folders never hold this branch's code.
3. **Task 2**: checkNews takes an optional third arg { appRoutes } and checks each item's `link` against real pages (plan said checkNews(file, r)) — Muse writes these links and a broken one would ship silently — cost if wrong: none, (file, r) still works.
4. **Task 2**: seed sources come from data/SOURCES.md; items Kuro posted on its own site (drips, pre-register, 4.0 date, seven reveal) cite https://wutheringwaves.kurogames.com/en/main because the log has no per-post URL — cost if wrong: those links open Kuro's news index, not the post. Ids are <date>-<prototype id>.
5. **Task 3**: Endstate Matrix todo was 147 characters against the plan's 140 limit — kept the limit, shortened the line to 137 ("in" for "across", dropped "your", "each" for "every"), no fact lost — cost if wrong: the limit is tight for future events; raise it in data-rules.mjs QUEST_LIMITS.
6. **Task 3**: character files are single-line minified JSON — inserted pull_verdict.short by parse/insert-after-published_at/re-stringify, which round-trips byte for byte — cost if wrong: none seen; diff is one line per file.
7. **Task 3**: events.json quest objects use sorted keys (more, reward, todo) to match the file's sorted-key style — cost if wrong: cosmetic only.
8. **Task 4**: the brief's `body { background; color; font }` would turn old Aftermath pages' cream text white (it loads after content.css at equal specificity) — scoped it to `body:not(.rs)` so old pages look the same until plan 7 — cost if wrong: the new Home must set ink, paper and font on its own root (Task 11's home-select.css), and cover body.rs::before's blue washes with an opaque background; drop `:not(.rs)` when plan 7 removes `.rs`.
9. **Task 4**: greys named by lightness (--grey-90 … --grey-11), all 13 the prototype uses — cost if wrong: renames only.
10. **Task 5**: `meta` has no formula in the brief — matched the prototype: "<element>, <weapon>, [new ]5★ <role, first letter lowercased>", and "<full name>, <element>, <weapon>" when the banner name has a "Name: Short" form — cost if wrong: copy only.
11. **Task 5**: `pullShort` shows only when pull_verdict.banner_id equals the hero phase id, so an older run's verdict never reads as advice for a rerun — cost if wrong: a rerun 5-star with an old verdict loses its Pull line until the verdict is refreshed.
12. **Task 5**: `tier` is null for tier_badge "UNKNOWN" or uncertain_or_prerelease, not only for a missing record — cost if wrong: a pre-release tier wouldn't show (it's "UNKNOWN" anyway).
13. **Task 5**: `mates` = first team's members minus the character, first two (matches all six of the prototype's pairs); FullRender gained optional `hero` so toHeroChar's signature stays as briefed — cost if wrong: none seen.
14. **Task 5**: added tests beyond the brief (livePhaseIndex gap/clamp/empty, meta for 3 cases, no-hero framing default, "null"/"[]" saved picks) — they pin the brief's prose rules.
15. **Task 6**: questLog order follows the prototype (live by soonest end, upcoming by soonest start, ended most recent first; ties keep file order) — the brief left order open — cost if wrong: display order only.
16. **Task 6**: unlocking().from is the start of the earliest upcoming event that pays Astrite, null when none does — cost if wrong: a zero-Astrite event opening earlier wouldn't move the date.
17. **Task 7**: the footer (stays after Task 10) reads labels through navLabel(i, versionNow().version), so it says "Version 3.8"; ResonanceNav, MoreSheet and CommandPalette still print the raw label ("Version %v") until Task 10 deletes them — cost if wrong: a preview built between Tasks 7 and 10 shows "%v" in the old More sheet and search.
18. **Task 7**: a trail clears only when `to` is exactly a DOCK href ("/characters/hsin" adds a step); parseTrail also drops entries whose href isn't a same-site path ("/…", not "//…") so a tampered sessionStorage can't send Back off-site — cost if wrong: none seen.
19. **Task 7**: /news uses the old PageHero so it has a `main h1` for Task 10's focus move; plan 2 replaces the page — cost if wrong: none.
20. **Task 8**: TopBar takes no `version` (nothing in Task 8 shows it) and gains optional `menuOpen` for the desktop Menu's aria-expanded; the five slots + Menu are one DockSlots component shared by the phone dock and the desktop nav — cost if wrong: add the prop back when something needs it.
21. **Task 8**: pages outside the dock light the Menu slot (dockSlot → "menu"); aria-current="page" only on the exact dock page, "true" on its sub-pages (/characters/hsin) — cost if wrong: screen readers announce "current" slightly differently.
22. **Task 8**: under 380px the lit slot takes its word's width (flex: 0 0 auto) — at 320, "Characters" (≈54px) overflowed a 45px equal slot; others shrink to 40px, icons still fit — cost if wrong: none seen.
23. **Task 8**: focus ring is two-tone (3px black outline + white 7px halo) so it shows on white pills and the black bar; selector `:root .sh-focus:focus-visible` outranks the old `body.rs :focus-visible` — cost if wrong: drop the halo when old pages go.
24. **Task 8**: reset chip counts to 04:00 UTC+8 (the site's server-time convention) and reads "Daily reset" until the clock starts, so static HTML never shows a stale time — cost if wrong: America/Europe players see Asia's reset.
25. **Task 8**: useTrail lives in TopBar (always mounted) so Back's scroll restore runs on dock pages too; it exports `backNav.pending` for Task 10's recorder to skip Back navigations. Ctrl K handling is left for Task 9/10.
26. **Task 9**: PauseMenu exports useMenuShortcut for the Shell to mount — PauseMenu has no onOpen prop, so the Shell (which owns open state) must own the global Ctrl K listener — cost if wrong: one hook moves.
27. **Task 9**: reset chip shows in the menu foot on phone and desktop, Close bottom-right on both, as in the prototype — the plan named the chip only for phone — cost if wrong: one CSS rule.
28. **Task 9**: search results use SearchGroup titles (Resonators, Weapons, Echo sets, Pages) as group heads — plan said "grouped" without naming heads; these match /search — cost if wrong: copy change.
29. **Task 9**: `.pm .pm-head` and `.pm .pm-q:focus-visible` specificity overrides — old body.rs serif headings and champagne focus ring leak in until Task 10 drops the old CSS hooks — cost if wrong: two dead rules.
30. **Task 9**: Enter-to-top-match navigation not confirmed in the browser — RSC for /characters/lily fetched 200 but the URL never committed because the hidden pane runs no frames (React view transitions wait on them); re-verify in Task 10 with the shell mounted. Ctrl K in the harness was also caught by the old rs-palette dialog, which Task 10 deletes; open-with-search verified via the desktop search button instead — cost if wrong: a navigation bug found in Task 10.
31. **Task 10**: pure pieces pulled out for tests — wipeTarget (lib/wipe.ts), pageName (lib/nav.ts), HOME_Y_KEY/parseHomeY (lib/trail.ts), HERO_EVENT (lib/hero.ts) — the brief left this logic inside components with no tests — cost if wrong: none.
32. **Task 10**: the wipe skips links marked data-no-wipe; BackPill carries it — Back pops the trail and restores its scroll with router.push(scroll:false), which the wipe's own push would replace — cost if wrong: Back changes page without the curtain.
33. **Task 10**: old morph links (CardMorph, CharactersHub cards, AmHero) now get the wipe instead of their view-transition morph — the wipe's capture listener prevents their click first; the spec makes the wipe the one page-change motion — cost if wrong: add data-no-wipe to those three links.
34. **Task 10**: Enter in menu search navigates without a wipe — the wipe follows link clicks, and Enter isn't one — cost if wrong: start the curtain from PauseMenu's go().
35. **Task 10**: deleted components/SiteTheme.tsx and simplified lib/site-element.ts (popElement now removes body --el) — not in the brief's delete list, but Task 4's note needs it gone, and the old popElement would leave a character's colour on body after leaving her page — cost if wrong: none found.
36. **Task 10**: added data-scroll-behavior="smooth" to <html> — the old CSS sets scroll-behavior: smooth, and Next 16 only jumps new pages to the top when this attribute is present; without it pages glided up under the lifting curtain (seen in the browser check) — cost if wrong: none.
37. **Task 10**: Back's (useTrail) and Home's scroll restores run in passive effects, not requestAnimationFrame — they still come after Next's layout-effect scroll and also work in tabs that aren't painting — cost if wrong: a one-frame flash at the top.
38. **Task 10**: PauseMenu hands focus back only when focus is still inside it or on body — after a page change the Shell has already moved focus to the new h1 — cost if wrong: none.
39. **Task 10**: not-found's SearchButton became "Or open Menu and search for it." — the palette it opened is gone — cost if wrong: copy change.
40. **Task 10**: theme-dark.css stays imported but is now unreachable (nothing sets data-theme), and the "Gold only" appearance choice left with ThemeSwitch — plan 7 retires old CSS — cost if wrong: dead CSS until then.
41. **Task 10**: browser back/forward appends to the trail instead of popping it — the brief records every route change; telling popstate apart needs history state — cost if wrong: after a browser Back, the pill can point at the page you just left.
42. **Task 11**: pure pieces pulled into lib/hero.ts with tests — longSpan, heroWhen, heroStatus, stripLabel, swipeStep, wrapIndex, tiltOffset, heroArtSizes — the brief kept this logic inside the component — cost if wrong: none.
43. **Task 11**: the art column stops growing at 480px (--col: min(100cqw, 480px)), centred on the colour — the brief scales by 100cqw, which makes a 669px phone's hero 1235px tall; capped it is 886px in a 951px screen — cost if wrong: one CSS value.
44. **Task 11**: the tier stamp links to /tier-list, not /characters — the spec and the prototype (goTier → tier-list) both say tier list; the brief's /characters looks like a slip — cost if wrong: one href.
45. **Task 11**: the slanted tag says where her phase stands ("On the banner now", "Arrives Thu Dec 3, 10:00", "Banner ended"), as in the prototype, instead of New or Rerun — the meta pill already says "new 5★" and the prototype's tag is the time status — cost if wrong: a copy change in heroStatus.
46. **Task 11**: before mount the countdown line shows the date it counts to — the clock is null until hydration and a build-time countdown would be wrong by the time anyone reads it — cost if wrong: a one-second flash of the date.
47. **Task 11**: the restored pick (and only it) switches with no motion via .hs-still — it is not a user switch, so it is not saved again or announced; the Shell reads storage itself — cost if wrong: none.
48. **Task 11**: the hero renders before the old .am wrapper and does its own full-bleed breakout; `.hs + .am { margin-top: 0 }` stops the old sections pulling up under it until Task 12 removes them — cost if wrong: dead rule until Task 12.
49. **Task 11**: the tilt pill also hides when reduced motion is on — parallax is off then, so the pill would do nothing — cost if wrong: none.
50. **Task 12**: the brief calls the ticker a "black band"; the prototype (phone.dc.html line 196) draws it white with black text, slanted -2.2deg over the hero's foot — followed the prototype, the approved visual — cost if wrong: one colour swap in .hf-ticker.
51. **Task 12**: news-row and evidence-tag styles live in app/select.css (global), not home-select.css — /news renders the same NewsRow and must not import Home's sheet — cost if wrong: none functional; a sheet move.
52. **Task 12**: ticker lines come from lib/ticker.ts (pure, tested) and recompute on the visitor's clock; a line with nothing to say is dropped — cost if wrong: copy tweaks only.
53. **Task 12**: the code tile shows only the newest live code (newestLiveCode); the full list stays on /version via the unchanged HomeCodes default — cost if wrong: a second code is one tap away on /version, not on Home.
54. **Task 12**: "See all events" and news "Open the X page" labels use page names from lib/nav (newsLinkLabel) — cost if wrong: label copy only.
55. **Task 12**: the feed column is capped at 640px and centred on every width; Task 13 owns the desktop split — cost if wrong: wide screens look narrow until Task 13.
56. **Task 12**: the no-cast fallback is a plain .hf-empty heading on the colour with noBannerLine — cost if wrong: an unlikely empty state looks plain.
57. **Task 12**: revealing a spoiler removes the cover button, so keyboard focus drops to the page — left as is; flagged for the final review — cost if wrong: a keyboard user re-tabs once.
58. **Task 13**: the brief's Step 4 pushes right after this task; Tom's order for this run is final review, one fix pass, then push — push deferred to after the fix pass — cost if wrong: the preview arrives one review later.
59. **Task 13**: added a .home wrapper in app/page.tsx and the arrow buttons in components/home/Hero.tsx although the brief lists CSS files only — a grid needs a parent and arrows need buttons — cost if wrong: none; two small markup additions.
60. **Task 13**: desktop design unit --u = min((100dvh - bar) / 736, 50vw / 400): 1px at an 800px window (the prototype), scales with height, never wider than its half; the art box stands on the strip (anchored bottom) — cost if wrong: art size on very tall or short windows differs from the 1280x800 prototype.
61. **Task 13**: Home's breakouts (hero, feed, split) use main's width via container-type on main:has(.home) instead of 100vw — 100vw counts the 15px desktop scrollbar and pushed both halves 7px off-screen — cost if wrong: if a later layout pads main, Home would sit inside the padding.
62. **Task 13**: desktop names are min(104px, 8.125vw) and min(84px, 6.5625vw) (> 6 letters): exactly the prototype at 1280, smaller below so Xuanling fits its 505px half at 1024 — cost if wrong: names a touch smaller than 104/84 between 1024 and 1279.
63. **Task 13**: the tilt pill is hidden from 1024 (it would sit on the tier stamp; desktops have no gyroscope) — cost if wrong: a 1024+ tablet in landscape loses tilt.
64. **Task 13**: full check found the top bar overlapping at 1024 (search shrank to 40px, its Ctrl K chip over the reset pill); from 1024 to 1279 the search is a round icon button (label kept for screen readers) and nav slots tighten to 10px — cost if wrong: no visible "Search…" text below 1280.
65. **Task 13**: full check found 320px broken (strip needs 336px of 296; info stack covered the tier stamp; logo text overflowed its pill); under 375px the hero's info stack and strip zoom to 0.85 and the bar pills compact — cost if wrong: slightly smaller text on the smallest phones.
66. **Task 13**: setPointerCapture in the swipe is wrapped in try/catch, as the prototype does — it threw "No active pointer" when the pointer was already gone — cost if wrong: none.
67. **Final**: component and CSS fixes verified by browser measurement, not unit tests — the repo has no component test library and adding one is a plan of its own — cost: these four fixes have no regression test; a later change can undo them silently
68. **Final**: character-page client navigation can't be exercised in the hidden pane — their React view transitions need painted frames, so router pushes there stall in the pane only; unrelated to this branch — cost: if it is a real stall, it shows on the preview; check one character tap there
69. **Final**: element palette contrast — ink on the element colours was checked per colour in plan 1; stands — cost: a future element colour could fail AA unnoticed
70. **Final**: the h1 is the character's name on Home — the page title and JSON-LD carry the site name; stands — cost: a small SEO hit if search engines weight the h1 over the title
71. **Final**: quest ticks are kept per version — a new version starts a clean log, which matches how the events reset; stands — cost: ticks vanish if a version's events run past its patch day
72. **Final**: daily reset at 04:00 UTC+8 — the server time the game uses for Asia/global; stands — cost: wrong for players on the other servers' reset
73. **Final**: the back pill uses router.push, not history.back — Back always lands on the trail's page even after a reload; stands — cost: one extra history entry per Back tap
74. **Final**: Android Back with the menu open — now closes it via menuOnPage on the page change; stands — cost: none known
75. **Final**: fidelity to the prototype — values copied from desktop.dc.html where they fit the real data, changed where real names and panels are longer; stands — cost: small visual drift from the approved mock-up
76. **Final**: data accuracy (banners, codes, events) — out of this plan's scope; the data files are unchanged — cost: wrong data shows as before
77. **Final**: every cast render loads on Home — six renders at w240/800 srcsets, LCP preloads only the first; stands — cost: extra bytes on slow phones
78. **Final**: dead legacy CSS still ships — removal is plan 7; stands — cost: larger CSS and specificity fights until then
79. **Final**: hero tiles are inert without JS — the page still lists every character under Characters; stands — cost: no-JS users can't switch the hero
80. **Final**: the dock comes before main in tab order — the skip link reaches main first; stands — cost: one extra Tab for keyboard users who skip the skip link
81. **Final**: RSC payload size on Home — the hero's data is small JSON; stands — cost: a few KB per navigation

## Fixed in the final review

1. I1 menu reopens after browser Back — tests/menu.test.ts menuOnPage RED→GREEN, browser: menu open on /news, Back to /events, menu shut; suite 231/231
2. I2 back pill points forward after browser Back — tests/trail.test.ts arriveTrail RED→GREEN, browser: / → /tier-list → /teams → Back, pill "Home"; suite 231/231
3. I3 hero h1 remount drops focus — browser check (no component test lib): focus on h1, ArrowRight ×2, focus stays on h1, name changes; suite 231/231
4. I4 phone bar covers inner pages' first line — browser /events at 390: RED kicker top 36 under bar bottom 52 → GREEN 84; suite 231/231
5. I5 legacy 900px rules vs 1024px shell — browser home at 960: RED hero top 64, footer pad 32, scroll-pad 0 → GREEN 0, 104, 104; suite 231/231
6. I6 short desktop windows: info stack covers stamp — browser 1366×657 RED gap -46 → GREEN +15; 1280× 721/651/601/560 gaps 19/9/13/20, all 6 picks positive; suite 231/231
7. M1→Important spoiler reveal drops focus — browser /news: reveal → focus on P.nf-focus, aria-hidden cleared; suite 231/231
8. M3→Important menu Esc dead after clicking its background — browser RED (tabindex stripped in page): focus on body, Esc ignored → GREEN: focus on .pm, Tab enters search, Esc closes, focus back on Menu; suite 231/231
9. M7→Important claim label says "All Astrite claimed" with nothing claimed — tests/quests.test.ts RED→GREEN; suite 231/231

## Deferred minors (all fixed on 2026-12-01, Tom's call)

1. The hero's "1 of 6" live counter was hidden on phones and didn't say the name. Now a hidden line on every width says "Qiuyuan, 3 of 6" after each switch, and nothing on load.
2. A build older than a phase change painted the build-time pick before hydration. Now an inline script in the layout's head marks the page stale and the hero's column stays hidden until the Hero mounts (shown anyway after 4s).
3. The strip had no room for a 4 + 3 cast. Tiles now shrink to fit (48 and 45px at 390, 39 and 37px at 320); a 6-cast keeps full-size tiles.
4. The no-banner heading used the old serif. It now outranks body.rs h1.
5. The quest log's claim line was read out on load. Now a hidden line is read out only after you tick something.
6. An empty news list showed a lone heading. Home now drops the News section when there's no news.
7. A character with no record showed a broken image. With no portrait file, the hero shows no image and her tile shows her initial.
8. check-data didn't warn when a hero 5-star's short verdict was for another banner. It warns now.
9. The tilt timeout wasn't cleared on unmount. It is now.
10. The desktop search button did nothing without JS. It's now a link to the footer's page index, like Menu.

## Rulings in the minors pass

1. **Minors**: Ruling: the strip's tiles shrink to fit instead of wrapping to a second row — a second row would push into the info stack above — cost if wrong: art crops shift a few pixels in shrunken tiles.
2. **Minors**: Ruling: a stale build hides only the hero's column, not its colour or the preload — the colour needs no hiding and every cast render downloads anyway — cost if wrong: for up to about an hour after a phase change, the old pick's colour shows for a moment before the page loads.
3. **Minors**: Ruling: the stale-build script sits in the layout's head and runs on every page — React flags scripts rendered inside a page on client navigation; the mark only affects Home's hero — cost if wrong: none seen.
4. **Minors**: Ruling: no-JS search goes to the footer's page index, as Menu does — there's no /search page — cost if wrong: no-JS users get the page list, not a search box.
5. **Minors**: Ruling: component and CSS fixes checked on a temporary /minor-check page with a fake 4 + 3 cast, a portrait-less character, no news and the no-banner heading, deleted before commit — cost if wrong: no regression tests for them.
