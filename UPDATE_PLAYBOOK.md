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
