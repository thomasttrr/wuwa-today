# Update Playbook

How WuWa Today stays fresh. This is the runbook for Kit's scheduled refresh jobs — every procedure is a data-file edit plus a rebuild. No code changes.

## 1. Daily code check (every morning)

**Goal:** catch new codes within hours, retire dead ones the same day.

1. Check 2–3 aggregator sources (current rotation in `data/SOURCES.md`) for the code list.
2. For each code listed as "active":
   - **Verified by ≥2 independent sources (or 1 official Kuro post)?** → add to `data/codes.json → active` with `rewards`, `expiresAt` (or `null`), `addedAt`, `verifiedBy` URLs. check-data enforces this: an active code with fewer sources fails the build.
   - **Only one source?** → add to `data/codes-excluded.json → excluded` with the reason. Do NOT publish.
3. For each code in `active` that sources now list as expired → move it to `data/codes-excluded.json → expired` with `expiredAt` and a note.
4. Bump `data/codes.json → _meta.updatedAt` to now.
5. Add any new verification sources to `data/SOURCES.md`.
6. Rebuild/redeploy.

**Trust rule (non-negotiable):** publishing an unverified or fake code destroys reader trust permanently. When in doubt, leave it out and note why in `excluded`.

## 2. Banner flip (~every 3 weeks)

**Goal:** the home page is never showing a dead banner.

1. When a phase ends (watch the countdown + community trackers):
   - Status comes from the dates, never the stored `status` field — so a flip is a dates job: check the ended phase's `endsAt` is right and add a row for it to `history`.
   - The previous `"upcoming"` entry becomes the source of truth for the new phase — verify its lineup and dates against the in-game Convene notice and fix anything the leaks got wrong (especially the 4-star rate-ups).
   - Add the newly announced next phase, labeled with `timeNote` that dates are estimates.
2. Update the new featured 5-star's pull verdict on their character page and the pick in `data/pull-plans.json` (verdict is editorial opinion and must read like one).
3. Bump `_meta.updatedAt` in `banners.json`; update `SOURCES.md`.
4. Rebuild/redeploy.

**Scheduled redeploys.** The home hero, `/banners`, the accent colour and the "ended/live" filters are decided at **build time** (`lib/data.ts`). If nobody rebuilds when a phase ends, the home page keeps showing the old banner (its countdown reads "Ended"). **Automated since 2026-11-06:** `.github/workflows/rebuild-at-phase-boundaries.yml` checks `data/banners.json` hourly and fires the Vercel Deploy Hook (repo secret `VERCEL_DEPLOY_HOOK_URL`, added 2026-11-18) just after any phase `startsAt`/`endsAt`, plus one fallback rebuild daily at 09:00 UTC. A build with no live banner logs `[wuwa-today] No active banner at build time`.

## 3. Patch update (~every 6 weeks)

**Goal:** version-level refresh + newsletter.

1. Update `data/banners.json → _meta` (`version`, `versionTitle`).
2. Refresh `data/events.json`: ended events drop off by their dates on their own — remove them only when the version turns over — and add the new ones.
3. New redeem codes from the version livestream go through the **daily code check** procedure (they usually expire in ~2–3 days — speed matters).
4. Draft the patch digest newsletter ("what actually changed in 3 minutes") → **Tom approves before sending**. Never auto-send.
5. Bump all `_meta.updatedAt`; update `SOURCES.md`.
6. Rebuild/redeploy.

## 4. Weekly sanity pass (optional, 5 min)

- Home page countdowns pointing at past dates → a phase flip was missed; run procedure 2.
- check-data warns when the active list has gone 30 days without a re-check (it reads `codes.json → _meta.updatedAt`) → re-verify each code or move it to `expired` in `codes-excluded.json`.
- Broken source links in `SOURCES.md` → replace.

## Emergency: wrong data published

1. Fix the JSON immediately, rebuild.
2. If a code was published that doesn't work, add a correction note — don't silently delete; readers may have already tried it.

## What Tom approves vs. what runs automatically

- **Automatic:** code checks, banner/event data refreshes, rebuilds.
- **Needs Tom:** newsletter sends, monetization changes (affiliate links, sponsors), design changes, anything involving money or accounts.

## Between versions (nextVersion)

`banners.json → nextVersion` holds only what Kuro has officially announced
about the next version: version, title, reveal time, launch day (`launchAt`).
While its real banners are missing from `banners`, the site covers the gap on
its own:

- Home: once the last phase ends, the hero's card counts down to launch day,
  then says the version is out ("Banners not in yet") with a button to the
  leaked lineup on Banners; the ticker says it's out too.
- Events and Home's quest log: with nothing live after launch day, the empty
  list says the new version's events go in once Kuro posts them.
- /banners: the timeline slot shows the title and launch
  day, never a headliner; the empty-state line says when it launches or that
  it has arrived.
- /version: on the next version's launch day its tab opens first and the live
  tab reads Ended. Then move `_meta.version` and delete the `nextVersion` block
  (check-data flags a block left at the live version).
- Page kickers (events, characters, social card) switch to the next version
  on launch day (`versionNow()` in `lib/data.ts`).

The rebuild workflow also fires at `launchAt`. Once the official banner
notice is out: add the phases to `banners`, move `_meta` to the new version,
then delete the `nextVersion` block. Preview any day first with
`WUWA_BUILD_NOW=2026-12-22T12:00:00+08:00 npm run build`.

## 5. New version: broadcast day, then launch day

Rehearsed for 4.0 on 2026-12-04 with made-up data: the site's structure
switched over on its own both days. What goes stale is the copy below.
check-data names the character files that fall behind (warnings, not
errors, so a rebuild never stalls). The tests read a frozen copy of
`banners.json` (`tests/fixtures/`), so these edits never fail `verify`.

**Broadcast day** (the preview livestream, about 11 days before launch):

1. Codes first: they expire in 2–3 days. Run the daily code check (§1).
2. `banners.json → banners`: add both phases from the broadcast, with
   `timeNote` and `uncertainFields` for estimated times. Keep `_meta` and
   `nextVersion` as they are. Banners shows the new phases straight away.
3. Each new 5-star's `data/characters/<slug>.json`: role, `pull_verdict.banner_id`
   set to her phase, and the verdict text without "not announced". Keep the
   five `uncertain_or_prerelease` flags until launch. Run `npm run check`:
   no "banner_id is no-active-banner" warnings left.
4. `news.json`: the broadcast's official items.
5. Version page, 4.0 tab: its content lives in `app/version/preview-40-data.ts`,
   a code file. Adding broadcast facts there is a code edit: run `verify`.

**Launch day** (the rebuild fires at `launchAt` on its own):

1. `banners.json`: move `_meta` (`version`, `versionTitle`, `updatedAt`),
   then delete `nextVersion`. Check the phase dates against the in-game
   Convene notice.
2. New 5-stars: fill in the launch data (build, teams, verdict with a
   `short` line, tier badge) and clear every `uncertain_or_prerelease`
   flag. Until then each one shows "Not yet released" on its page and on
   Version, and check-data warns "still marked unreleased".
3. `tier-list.json`: place the new characters. `pull-plans.json`: the new
   version's picks (Banners labels the old ones "written for 3.8" until then).
4. `events.json`: the new version's events. Home and Events say "nothing
   live" until they're in.
5. Renders: a new 5-star without one shows her face on Home's hero, which
   works. Add `renders.json` + files when official art exists.

Afterwards (code, not urgent): `lib/v4-banners.ts`, the leaked lineup,
stops showing once the real phases are in. Delete it in a cleanup.
