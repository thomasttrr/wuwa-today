/**
 * data-rules.mjs — the checks behind check-data.mjs, as pure functions.
 *
 * Every rule takes already-parsed data plus a small context (which public
 * files exist, which app routes exist, the character loader's source) and
 * reports into a Report. No file system access here, so tests can feed
 * fixtures (tests/data-rules.test.ts); check-data.mjs does the reading.
 *
 * Errors are things that break a page or a link. Warnings are printed but
 * don't fail the build. Rules check shape and references only, never game
 * facts.
 */

// ISO 8601 timestamps WITH a UTC offset only (e.g. "2026-12-03T03:59:00+08:00"
// or "...Z"). Date.parse alone accepts sloppy strings like "2026-12-3". A
// missing offset is an error: JS reads it in the build machine's time zone
// (an 8 h shift on Vercel) and the rebuild workflow's Python can't compare it,
// which used to stop every hourly boundary check.
export const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
export const isDate = (s) => typeof s === "string" && ISO.test(s) && !Number.isNaN(Date.parse(s));
export const notDate = (s) => (typeof s === "string" && /^\d{4}-\d{2}-\d{2}/.test(s) && !ISO.test(s) ? `${s} (needs a UTC offset, e.g. +08:00)` : s);

const SAME_ORIGIN_BASE = "https://wuwa-today.vercel.app";

/** True for an absolute https:// URL that `new URL()` accepts. */
export const isHttpsUrl = (s) => {
  if (typeof s !== "string") return false;
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
};

/** Alias retained for callers/tests: external data URLs must use https://. */

/** True for a same-site path starting with a single "/" (rejecting "//", "/\\", or cross-origin tricks). */
export const isSafeSitePath = (s) => {
  if (typeof s !== "string" || !s.startsWith("/") || s.startsWith("//") || s.startsWith("/\\")) return false;
  if (/[\r\n]/.test(s)) return false;
  try {
    return new URL(s, SAME_ORIGIN_BASE).origin === SAME_ORIGIN_BASE;
  } catch {
    return false;
  }
};

export function createReport() {
  const errors = [];
  const warnings = [];
  return {
    errors,
    warnings,
    err: (where, msg) => errors.push(`${where}: ${msg}`),
    warn: (where, msg) => warnings.push(`${where}: ${msg}`),
  };
}

const hours = (ms) => Math.round((ms / 3_600_000) * 10) / 10;

// ---------- news ----------
export const NEWS_KINDS = new Set(["notice", "leak", "code", "reveal"]);
export const NEWS_TAG_NAMES = new Set(["Official", "Datamined", "In-game lore", "Repeated leak", "Single leak", "Speculation"]);
const NEWS_LIMITS = [["headline", 60], ["body", 320]];

/** data/news.json, written by Muse. Field rules: docs/superpowers/specs/2026-11-30-muse-news-prompt.md.
    `ctx.appRoutes`, when given, checks each item's `link` against the site's pages. */
/** News ids end up in /news#<id> links and as element ids on the page. */
const NEWS_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const PAGE_IDS = new Set(["main", "site-index"]);

export function checkNews(file, r, ctx = {}) {
  const ids = new Set();
  for (const n of file.items ?? []) {
    const w = `news.json ${n.id ?? n.headline ?? "(no id)"}`;
    if (!n.id) r.err(w, "missing id");
    else if (ids.has(n.id)) r.err(w, "duplicate id");
    else if (!NEWS_ID.test(n.id)) r.err(w, `id must be lowercase words joined by hyphens: ${n.id}`);
    else if (PAGE_IDS.has(n.id)) r.err(w, `id ${n.id} is used by the page itself`);
    ids.add(n.id);
    if (!NEWS_KINDS.has(n.kind)) r.err(w, `unknown kind: ${n.kind}`);
    if (!NEWS_TAG_NAMES.has(n.tag)) r.err(w, `unknown tag: ${n.tag}`);
    else if (n.kind !== "leak" && NEWS_KINDS.has(n.kind) && n.tag !== "Official") r.err(w, `${n.kind} items must be Official, not ${n.tag}`);
    if (!isDate(n.publishedAt)) r.err(w, `publishedAt is not a date: ${notDate(n.publishedAt)}`);
    if (typeof n.timeKnown !== "boolean") r.err(w, "timeKnown must be true or false");
    if (typeof n.spoiler !== "boolean") r.err(w, "spoiler must be true or false");
    for (const [field, max] of NEWS_LIMITS) {
      const v = n[field];
      if (typeof v !== "string" || !v.trim()) r.err(w, `missing ${field}`);
      else if (v.length > max) r.err(w, `${field} is ${v.length} characters, ${max} at most`);
    }
    if (!Array.isArray(n.sources) || n.sources.length === 0) r.err(w, "needs at least one source");
    else for (const s of n.sources) if (!s?.name || !isHttpsUrl(s.url)) r.err(w, `each source needs a name and an https url: ${s?.url}`);
    if (n.kind === "code") {
      if (!n.code) r.err(w, "code items need the code");
      if (!n.rewards) r.err(w, "code items need the rewards");
      if (!("expiresAt" in n) || (n.expiresAt !== null && !isDate(n.expiresAt))) r.err(w, "code items need expiresAt (a date with an offset, or null)");
      // An expired code must not keep reading as live: the correction line
      // is what readers see under the old headline (news is never rewritten).
      const now = ctx.now ?? Date.now();
      if (isDate(n.expiresAt) && Date.parse(n.expiresAt) <= now && !n.correction)
        r.err(w, `code expired ${n.expiresAt} with no correction${/\bis live\b/i.test(n.headline ?? "") ? ' and a headline that still says "is live"' : ""}: add a correction saying it expired`);
    }
    if (n.link !== undefined) {
      if (!isSafeSitePath(n.link)) r.err(w, `link must be a path on this site: ${n.link}`);
      else if (ctx.appRoutes && !ctx.appRoutes.has(n.link.split(/[?#]/)[0])) r.err(w, `link points at a page that doesn't exist: ${n.link}`);
    }
  }
}

// ---------- banners ----------
/** @returns {{ bannerIds: Set<string>, selectorIds: Set<string> }} */
export function checkBanners(file, ctx, r) {
  const bannerIds = new Set();
  for (const b of file.banners ?? []) {
    const w = `banners.json ${b.id ?? "(no id)"}`;
    if (!b.id) r.err(w, "missing id");
    else if (bannerIds.has(b.id)) r.err(w, "duplicate id");
    bannerIds.add(b.id);
    if (!isDate(b.startsAt)) r.err(w, `startsAt is not a date: ${notDate(b.startsAt)}`);
    if (!isDate(b.endsAt)) r.err(w, `endsAt is not a date: ${notDate(b.endsAt)}`);
    if (isDate(b.startsAt) && isDate(b.endsAt) && Date.parse(b.endsAt) <= Date.parse(b.startsAt)) r.err(w, "endsAt is not after startsAt");
    if (!Array.isArray(b.characters) || b.characters.length === 0) r.err(w, "no characters");
    if (b.image && !ctx.publicFile(b.image)) r.err(w, `image not found in public/: ${b.image}`);
    // /banners prints each source's host name; a malformed or non-https URL would fail the build there.
    for (const s of b.sources ?? []) if (!isHttpsUrl(s)) r.err(w, `source is not an https URL: ${s}`);
  }
  checkBannerOverlaps(file.banners ?? [], r);
  for (const h of file.history ?? []) if (h.id) bannerIds.add(h.id);
  const selectorIds = new Set((file.selectors ?? []).map((s) => s.id));
  for (const s of file.selectors ?? []) {
    const w = `banners.json selector ${s.id}`;
    if (!isDate(s.startsAt) || !isDate(s.endsAt)) r.err(w, "startsAt/endsAt must be dates");
  }
  if (!file._meta?.version) r.err("banners.json _meta", "missing version");
  // nextVersion drives the home takeover, page kickers and a workflow boundary.
  const nv = file.nextVersion;
  if (nv) {
    // Moving _meta to a version and deleting its nextVersion block go in one commit.
    if (nv.version && nv.version === file._meta?.version) {
      r.err("banners.json nextVersion", `version ${nv.version} is already the live version; delete the nextVersion block`);
    }
    for (const k of ["launchAt", "revealAt"]) {
      if (nv[k] !== undefined && !isDate(nv[k])) r.err("banners.json nextVersion", `${k} is not a date: ${notDate(nv[k])}`);
    }
  }
  return { bannerIds, selectorIds };
}

/**
 * Phases that overlap in time. Not an error (estimated flip times often
 * overlap until the in-game notice), but the site can only lead with one
 * live banner: it shows the one that started last (liveBanner in lib/data.ts).
 */
export function checkBannerOverlaps(banners, r) {
  const dated = banners.filter((b) => isDate(b.startsAt) && isDate(b.endsAt)).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  for (let i = 0; i < dated.length; i++) {
    for (let j = i + 1; j < dated.length; j++) {
      const a = dated[i];
      const b = dated[j];
      const overlap = Math.min(Date.parse(a.endsAt), Date.parse(b.endsAt)) - Date.parse(b.startsAt);
      if (overlap > 0) {
        r.warn(`banners.json ${b.id}`, `starts ${hours(overlap)} h before ${a.id} ends — check both times against the in-game notice; while both are live the site leads with ${b.id}`);
      }
    }
  }
}

// ---------- events ----------
/** Where an event's square thumbnail lives (made by npm run thumbs:events). */
export const eventThumbOf = (image) => image.replace("/images/events/", "/images/events/thumbs/");

/** Quest log rows: the short reward, the line after it, what to do, and the
 *  full reward line the Events page shows when a row opens. */
const QUEST_LIMITS = [["reward", 16], ["more", 24], ["todo", 140], ["rewards", 200]];

/** @returns {Set<string>} event ids */
export function checkEvents(file, ctx, r) {
  const eventIds = new Set();
  for (const e of file.events ?? []) {
    const w = `events.json ${e.id ?? e.name ?? "(no id)"}`;
    if (!e.id) r.err(w, "missing id");
    else if (eventIds.has(e.id)) r.err(w, "duplicate id");
    eventIds.add(e.id);
    if (!isDate(e.startsAt)) r.err(w, `startsAt is not a date: ${notDate(e.startsAt)}`);
    if (e.endsAt !== null && e.endsAt !== undefined && !isDate(e.endsAt)) r.err(w, `endsAt is not a date: ${notDate(e.endsAt)}`);
    if (isDate(e.startsAt) && isDate(e.endsAt) && Date.parse(e.endsAt) <= Date.parse(e.startsAt)) r.err(w, "endsAt is not after startsAt");
    if (e.href !== undefined) {
      if (!isSafeSitePath(e.href)) r.err(w, `href must be a path on this site: ${e.href}`);
      else if (!ctx.appRoutes.has(e.href.split(/[?#]/)[0])) r.err(w, `href points at a page that doesn't exist: ${e.href}`);
    }
    if (typeof e.hrefLabel === "string" && e.hrefLabel.includes("→")) r.err(w, "hrefLabel has an arrow; the link says where it goes without one");
    if ("astrite" in e && e.astrite !== null && !(Number.isInteger(e.astrite) && e.astrite >= 0)) {
      r.err(w, `astrite must be a whole number of Astrite or null, got ${e.astrite}`);
    }
    if (e.quest !== undefined) {
      if (!("astrite" in e)) r.err(w, "quest event needs astrite (a number, or null when there's no fixed total)");
      for (const [field, max] of QUEST_LIMITS) {
        const v = e.quest?.[field];
        if (typeof v !== "string" || !v.trim()) r.err(w, `quest.${field} is missing`);
        else if (v.length > max) r.err(w, `quest.${field} is ${v.length} characters, ${max} at most`);
      }
      const note = e.quest?.note;
      if (note !== undefined && (typeof note !== "string" || !note.trim())) r.err(w, "quest.note is empty; leave it out instead");
      else if (typeof note === "string" && note.length > 200) r.err(w, `quest.note is ${note.length} characters, 200 at most`);
      if (e.quest?.trials !== undefined && e.quest.trials !== true) r.err(w, "quest.trials must be true or left out");
    }
    if (e.image && !ctx.publicFile(e.image)) r.err(w, `image not found in public/: ${e.image}`);
    else if (e.image && e.image.startsWith("/images/events/") && !ctx.publicFile(eventThumbOf(e.image))) {
      r.err(w, `thumbnail missing: ${eventThumbOf(e.image)} — run npm run thumbs:events`);
    }
  }
  return eventIds;
}

/** eventById("...") in app code must name a real event. `sources` is [{ path, text }]. */
export function checkEventByIdCalls(sources, eventIds, r) {
  for (const { path, text } of sources) {
    for (const m of text.matchAll(/eventById\(\s*"([^"]+)"\s*\)/g)) {
      if (!eventIds.has(m[1])) r.err(path, `eventById("${m[1]}") — no such event in data/events.json`);
    }
  }
}

// ---------- characters ----------
export const ELEMENTS = new Set(["Electro", "Aero", "Havoc", "Spectro", "Glacio", "Fusion"]);
const INTERNAL_BANNER_IDS = new Set(["no-active-banner", "free-story-character"]);
const REQUIRED = ["slug", "name", "game_version", "profile", "pull_verdict", "build", "teams", "teams_meta", "sources"];

/**
 * `files` is [{ name: "lily.json", data } | { name, error }].
 * @returns {{ slugs: Set<string>, preReleaseSlugs: Set<string>, records: Map<string, object> }}
 */
/** Matches banner names to records the way lib/characters.ts does. */
export const heroKey = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "");

export function checkCharacters(files, ctx, r) {
  const slugs = new Set(files.map((f) => f.name.replace(/\.json$/, "")));
  const preReleaseSlugs = new Set();
  const records = new Map();

  for (const f of files) {
    const w = `data/characters/${f.name}`;
    if (f.error) {
      r.err(w, `invalid JSON (${f.error})`);
      continue;
    }
    const c = f.data;
    const fileSlug = f.name.replace(/\.json$/, "");
    records.set(fileSlug, c);
    for (const k of REQUIRED) if (c[k] === undefined || c[k] === null) r.err(w, `missing "${k}"`);
    if (c.slug && c.slug !== fileSlug) r.err(w, `slug "${c.slug}" doesn't match the file name`);
    if (!ctx.loaderSource.includes(`@/data/characters/${f.name}`)) r.err(w, "not imported in lib/characters.ts, so it has no page");

    const p = c.profile ?? {};
    if (p.element && !ELEMENTS.has(p.element)) r.err(w, `unknown element "${p.element}"`);
    if (p.rarity !== 4 && p.rarity !== 5) r.err(w, `rarity must be 4 or 5, got ${p.rarity}`);
    if (!p.portrait_url) r.err(w, "profile.portrait_url missing");
    else if (!ctx.publicFile(p.portrait_url)) r.err(w, `portrait not found in public/: ${p.portrait_url}`);

    const v = c.pull_verdict ?? {};
    for (const k of ["verdict", "verdict_label", "banner_id", "published_at"]) if (!v[k]) r.err(w, `pull_verdict.${k} missing`);
    if (v.published_at && !/^\d{4}-\d{2}-\d{2}$/.test(v.published_at)) r.err(w, `pull_verdict.published_at must be YYYY-MM-DD, got "${v.published_at}"`);
    if (v.short !== undefined && (typeof v.short !== "string" || v.short.length > 55)) {
      r.err(w, `pull_verdict.short is ${String(v.short).length} characters, 55 at most (Home's hero shows it on one line)`);
    } else if (v.short === undefined && p.rarity === 5 && !p.uncertain_or_prerelease && ctx.liveBannerIds?.has(v.banner_id)) {
      r.warn(w, `no short verdict (pull_verdict.short) for a 5-star on a live banner; Home's hero hides its Pull line`);
    }
    // Home's hero shows the short verdict only for the banner it was written for.
    const heroBanner = ctx.heroBanners?.get(heroKey(c.name ?? ""));
    if (heroBanner && v.short && v.banner_id !== heroBanner) {
      r.warn(w, `pull_verdict.short was written for "${v.banner_id}", but she's on "${heroBanner}" now; Home's hero hides its Pull line until the verdict is redone for this banner`);
    }
    if (v.banner_id && !ctx.bannerIds.has(v.banner_id) && !ctx.selectorIds.has(v.banner_id) && !INTERNAL_BANNER_IDS.has(v.banner_id)) {
      r.err(w, `pull_verdict.banner_id "${v.banner_id}" is not a banner, selector or known internal id`);
    }

    const b = c.build ?? {};
    // Pre-release state, mirroring isPreRelease() in lib/characters.ts plus the
    // UNKNOWN tier badge: an unlaunched character honestly has no build data
    // and no tier placement. The state is all-or-nothing — a half-flagged file
    // means a launch update was left half done.
    const preFlags = [p.uncertain_or_prerelease, v.uncertain_or_prerelease, b.uncertain_or_prerelease, c.teams_meta?.uncertain_or_prerelease, c.tier_badge?.uncertain_or_prerelease];
    const preRelease = preFlags.every(Boolean) && c.tier_badge?.tier === "UNKNOWN";
    if (preFlags.some(Boolean) && !preRelease) r.err(w, "half-flagged pre-release state — either set all five uncertain_or_prerelease flags AND tier_badge.tier \"UNKNOWN\" (unlaunched), or clear every flag and fill in the launch data");
    if (preRelease) preReleaseSlugs.add(fileSlug);
    // An unreleased record a step behind the banners (the 4.0 rehearsal):
    // her banner is announced but the verdict says there is none, or her
    // banner has started and the page still says she isn't out.
    const runs = preRelease ? ctx.bannerRuns?.get(heroKey(c.name ?? "")) ?? [] : [];
    const started = runs.find((b) => Date.parse(b.startsAt) <= (ctx.now ?? Date.now()));
    if (started) {
      r.warn(w, `still marked unreleased, but her banner "${started.id}" started ${started.startsAt}: fill in the launch data (role, pull verdict, build, teams, tier) and clear the uncertain_or_prerelease flags`);
    } else if (runs.length && INTERNAL_BANNER_IDS.has(v.banner_id)) {
      r.warn(w, `pull_verdict.banner_id is "${v.banner_id}", but she's on "${runs[0].id}" now: point the verdict at it and reword any "not announced" line`);
    }
    if (!preRelease && (!Array.isArray(b.ranked_weapons) || b.ranked_weapons.length === 0)) r.err(w, "build.ranked_weapons is empty");
    for (const rw of b.ranked_weapons ?? []) if (rw.icon && !ctx.publicFile(rw.icon)) r.err(w, `weapon icon not found in public/: ${rw.icon}`);
    if (!preRelease && (!Array.isArray(b.echo_sets) || b.echo_sets.length === 0)) r.err(w, "build.echo_sets is empty");

    for (const s of c.sources ?? []) {
      const fUrl = s?.file;
      if (typeof fUrl === "string" && /^[a-z][a-z0-9+.-]*:/i.test(fUrl) && !isHttpsUrl(fUrl)) {
        r.err(w, `source URL must use https: ${fUrl}`);
      }
    }
    for (const t of c.teams ?? []) {
      for (const m of t.members ?? []) {
        if (m.slug && !slugs.has(m.slug)) r.warn(w, `team "${t.name}" member slug "${m.slug}" has no character file`);
      }
    }
  }
  return { slugs, preReleaseSlugs, records };
}

// ---------- tier list ----------
// Placement and badges are edited in different files at different times and
// have silently disagreed before (a character missing from the list entirely;
// badge letters a full sync behind). One placement per character, and the
// badge in the character file must equal it.
export function checkTierList(tierList, { slugs, preReleaseSlugs, records }, r) {
  const placement = new Map();
  for (const t of tierList.tiers ?? []) {
    for (const m of t.members ?? []) {
      const w = `tier-list.json ${m.slug ?? m.name ?? "(no slug)"}`;
      if (!m.slug) {
        r.err(w, "member has no slug — add the character file's slug");
        continue;
      }
      if (!slugs.has(m.slug)) r.err(w, `no character file at data/characters/${m.slug}.json — fix the slug or add the character file`);
      if (placement.has(m.slug)) r.err(w, `placed twice (${placement.get(m.slug)} and ${t.tier}) — keep exactly one placement in data/tier-list.json`);
      else placement.set(m.slug, t.tier);
    }
  }
  for (const slug of slugs) {
    if (!placement.has(slug) && !preReleaseSlugs.has(slug)) r.err(`data/characters/${slug}.json`, "has a character file but no tier placement — add them to a tier in data/tier-list.json");
  }
  for (const [slug, c] of records) {
    const placed = placement.get(slug);
    if (!placed) continue; // already reported above
    const badge = c.tier_badge?.tier;
    if (!badge) r.err(`data/characters/${slug}.json`, `tier_badge.tier missing — set it to "${placed}" to match data/tier-list.json`);
    else if (badge !== placed) r.err(`data/characters/${slug}.json`, `tier_badge.tier is "${badge}" but data/tier-list.json places them in "${placed}" — set tier_badge.tier to "${placed}", or move them in the tier list`);
  }
}

/**
 * The community (Prydwen) tier file — modes/valueModes → mode → role → tier →
 * names — may only use the tier keys the tier explorer has rows for; any
 * other key would silently drop those Resonators from the page.
 */
export function checkPrydwenTiers(file, knownTiers, r) {
  const known = new Set(knownTiers);
  for (const group of ["modes", "valueModes"]) {
    for (const [mode, roles] of Object.entries(file[group] ?? {})) {
      for (const [role, tiers] of Object.entries(roles ?? {})) {
        for (const tier of Object.keys(tiers ?? {})) {
          if (!known.has(tier)) r.err(`tier-list-prydwen.json ${group}.${mode}.${role}`, `unknown tier "${tier}" — use one of ${[...known].join(", ")}`);
        }
      }
    }
  }
}

// ---------- codes ----------
const isKuroUrl = (s) => {
  try {
    const u = new URL(s);
    return u.protocol === "https:" && /(^|\.)kurogames\.com$/i.test(u.hostname);
  } catch {
    return false;
  }
};

export function checkCodes(codes, dead, r, now = Date.now()) {
  const deadSet = new Set([...(dead.excluded ?? []), ...(dead.expired ?? [])].map((x) => String(x.code).toUpperCase()));
  for (const c of codes.active ?? []) {
    const w = `codes.json ${c.code}`;
    if (deadSet.has(String(c.code).toUpperCase())) r.err(w, "is active but also listed in codes-excluded.json");
    if (c.expiresAt !== null && c.expiresAt !== undefined && !isDate(c.expiresAt)) r.err(w, `expiresAt is not a date: ${notDate(c.expiresAt)}`);
    if (isDate(c.expiresAt) && Date.parse(c.expiresAt) <= now)
      r.err(w, `is listed active but expired ${c.expiresAt}: move it to codes-excluded.json`);
    // The two-source rule, enforced: an active code needs at least two
    // independent verifiedBy URLs, or one official Kuro Games URL.
    const sources = (Array.isArray(c.verifiedBy) ? c.verifiedBy : []).filter(isHttpsUrl);
    if (!sources.some(isKuroUrl) && sources.length < 2)
      r.err(w, "active codes need at least 2 verifiedBy sources, or 1 official Kuro source (two-source rule)");
  }
  // Re-verification reminder (warning only): the playbook asks for active
  // codes to be re-checked when the list has gone 30 days without a check,
  // which is what codes.json _meta.updatedAt records.
  const checkedAt = Date.parse(codes._meta?.updatedAt ?? "");
  if (!Number.isNaN(checkedAt) && now - checkedAt > 30 * 86_400_000)
    r.warn("codes.json", `active codes were last re-verified on ${codes._meta.updatedAt}, over 30 days ago: re-check they still work`);
}

// ---------- renders ----------
/** Every render needs at least one size on disk: thumbs and hero art index into `sizes`. */
export function checkRenders(file, ctx, r) {
  for (const [slug, rd] of Object.entries(file.renders ?? {})) {
    const w = `renders.json ${slug}`;
    if (!Array.isArray(rd.sizes) || rd.sizes.length === 0) {
      r.err(w, "no sizes — add at least one { file, w, h }");
      continue;
    }
    for (const s of [...rd.sizes, ...(rd.thumbs ?? [])]) {
      if (!(s.w > 0) || !(s.h > 0)) r.err(w, `size ${s.file} needs positive w and h`);
      if (!s.file || !ctx.publicFile(s.file)) r.err(w, `file not found in public/: ${s.file}`);
    }
    // Home's hero framing: px at the 390px design width (lib/hero.ts HeroArt).
    if (rd.hero !== undefined) {
      for (const k of ["x", "y", "w", "tx", "ty", "tw"]) {
        const v = rd.hero?.[k];
        if (typeof v !== "number" || !Number.isFinite(v)) r.err(w, `hero.${k} must be a number`);
        else if ((k === "w" || k === "tw") && v <= 0) r.err(w, `hero.${k} must be above 0`);
      }
    }
  }
}

/** Banner tile invariant (the Dec 23 cropped-face bug): every live/next
    5-star in ctx.bannerCast needs a hero frame and a focus point, and the
    focus point must land inside the 50px tile with an 8px margin:
    px = tx + focusX*tw, py = ty + focusY*tw*(h/w). */
export function checkBannerTiles(file, ctx, r) {
  for (const slug of ctx.bannerCast ?? []) {
    const w = `renders.json ${slug}`;
    const rd = file.renders?.[slug];
    if (!rd) { r.err(w, "banner cast member has no render: add one with hero frame and focus point"); continue; }
    if (!rd.hero) { r.err(w, "banner cast member needs a hero frame (tx/ty/tw) so the tile centres the face"); continue; }
    if (typeof rd.focusX !== "number" || typeof rd.focusY !== "number") { r.err(w, "banner cast member needs focusX and focusY (the face centre, 0..1)"); continue; }
    const big = [...(rd.sizes ?? [])].sort((a, b) => b.w - a.w)[0];
    if (!big) continue; // checkRenders already reports no sizes
    const px = rd.hero.tx + rd.focusX * rd.hero.tw;
    const py = rd.hero.ty + rd.focusY * rd.hero.tw * (big.h / big.w);
    if (px < 8 || px > 42 || py < 8 || py > 42)
      r.err(w, `face focus lands at (${px.toFixed(1)}, ${py.toFixed(1)}) in the 50px tile, outside the 8..42 margin: retune hero tx/ty/tw or fix focusX/focusY`);
  }
}

// ---------- rigs.json: animated character art (scripts/make-rigs.mjs) ----------
const RIG_MAX_BYTES = 3_000_000;
export function checkRigs(file, renders, ctx, r) {
  for (const [slug, rig] of Object.entries(file.rigs ?? {})) {
    const w = `rigs.json ${slug}`;
    if (!renders[slug]) r.err(w, "no still render in renders.json: the art plays over it");
    if (rig.status === "still") {
      if (!rig.reason) r.err(w, "a still entry needs the reason it isn't animated");
      continue;
    }
    if (rig.status !== "live") {
      r.err(w, `unknown status "${rig.status}" (live or still)`);
      continue;
    }
    const quad = (v) => Array.isArray(v) && v.length === 4 && v.every((n) => typeof n === "number" && Number.isFinite(n));
    if (!quad(rig.bleed)) r.err(w, "bleed must be 4 numbers");
    if (!Array.isArray(rig.figures) || rig.figures.length === 0) {
      r.err(w, "no figures");
      continue;
    }
    let bytes = 0;
    for (const f of rig.figures) {
      if (!f.anim) r.err(w, "a figure has no animation to play");
      if (!quad(f.place)) r.err(w, "a figure's place must be 4 numbers");
      for (const url of [f.json, f.atlas, ...(f.pages ?? [])]) {
        if (!url || !ctx.publicFile(url)) r.err(w, `file not found in public/: ${url}`);
        else bytes += ctx.fileSize(url);
      }
    }
    if (bytes > RIG_MAX_BYTES) r.err(w, `the rig is ${(bytes / 1e6).toFixed(2)} MB, over ${RIG_MAX_BYTES / 1e6} MB`);
  }
}

// ---------- redirects: next.config.js must match vercel.json ----------
export function checkRedirects(fromNext, fromVercel, r) {
  const key = (x) => `${x.source} -> ${x.destination} (${x.permanent ? "308" : "307"})`;
  const a = new Set(fromNext.map(key));
  const b = new Set(fromVercel.map(key));
  for (const k of a) if (!b.has(k)) r.err("vercel.json", `missing redirect from next.config.js: ${k}`);
  for (const k of b) if (!a.has(k)) r.err("next.config.js", `missing redirect from vercel.json: ${k}`);
}

// ---------- convene rules: the pull calculator's ceilings ----------
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export function checkConveneRules(file, r) {
  const f = "convene-rules.json";
  const meta = file?._meta ?? {};
  const sources = Array.isArray(meta.sources) ? meta.sources : [];
  if (sources.filter(isHttpsUrl).length < 2) r.err(f, "_meta.sources needs at least two https URLs (two-source rule)");
  for (const s of sources) if (!isHttpsUrl(s)) r.err(f, `_meta.sources has a bad URL: ${s}`);
  if (!DAY.test(meta.checked ?? "") || Number.isNaN(Date.parse(meta.checked))) r.err(f, `_meta.checked must be a YYYY-MM-DD date, got ${meta.checked}`);
  const posInt = (v) => Number.isInteger(v) && v > 0;
  if (!posInt(file?.astritePerPull)) r.err(f, `astritePerPull must be a positive whole number, got ${file?.astritePerPull}`);
  for (const key of ["resonator", "weapon"]) {
    const b = file?.[key];
    if (!b || typeof b !== "object") {
      r.err(f, `${key}: missing`);
      continue;
    }
    if (!posInt(b.hardPity)) r.err(f, `${key}.hardPity must be a positive whole number, got ${b.hardPity}`);
    if (typeof b.featuredChance !== "number" || !(b.featuredChance > 0 && b.featuredChance <= 1)) r.err(f, `${key}.featuredChance must be in (0, 1], got ${b.featuredChance}`);
    if (typeof b.guaranteeAfterLoss !== "boolean") r.err(f, `${key}.guaranteeAfterLoss must be true or false`);
    // Without a guarantee a 50/50 has no ceiling, and the calculator plans on ceilings only.
    if (b.featuredChance < 1 && b.guaranteeAfterLoss !== true) r.err(f, `${key}: a featured chance below 1 needs guaranteeAfterLoss, or there's no worst case to plan on`);
    if (typeof b.tide !== "string" || !b.tide) r.err(f, `${key}.tide must name the Tide that pays for it`);
  }
}

// ---------- reruns: last banner phase of every limited 5-star ----------
export function checkReruns(file, r) {
  const f = "reruns.json";
  const versions = Array.isArray(file?.versions) ? file.versions : [];
  // Phase numbers are 2 × the version's index + 1 or 2; 3.8 Phase 1 is 45 on every surface.
  if (versions.indexOf("3.8") !== 22) r.err(f, `versions must put 3.8 Phase 1 at 45 (3.8 at index 22), got index ${versions.indexOf("3.8")}`);
  const max = versions.length * 2;
  const seen = new Set();
  for (const e of Array.isArray(file?.last) ? file.last : []) {
    const name = e?.name;
    if (typeof name !== "string" || !name) {
      r.err(f, "last: an entry has no name");
      continue;
    }
    if (seen.has(name)) r.err(f, `${name} is listed twice`);
    seen.add(name);
    if (!Number.isInteger(e.phase) || e.phase < 1 || e.phase > max) r.err(f, `${name}: phase ${e.phase} is outside 1–${max}`);
    if (!ELEMENTS.has(e.element)) r.err(f, `${name}: unknown element ${e.element}`);
    if (typeof e.weapon !== "string" || !e.weapon) r.err(f, `${name}: weapon is missing`);
    if (e.pickOne !== undefined && !versions.includes(e.pickOne)) r.err(f, `${name}: pickOne ${e.pickOne} is not in versions`);
  }
  if (!Array.isArray(file?.excluded)) r.err(f, "excluded must be a list of names");
}

// ---------- outfits: Showroom cosmetics catalog ----------
const OUTFIT_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export function checkOutfits(file, ctx, r) {
  const ids = new Set();
  for (const o of file?.items ?? []) {
    const w = `outfits.json ${o?.id ?? o?.name ?? "(no id)"}`;
    if (!o?.id) r.err(w, "missing id");
    else if (ids.has(o.id)) r.err(w, "duplicate id");
    else if (!OUTFIT_ID.test(o.id)) r.err(w, `id must be lowercase words joined by hyphens: ${o.id}`);
    if (o?.id) ids.add(o.id);
    if (o?.image) {
      if (!isSafeSitePath(o.image)) r.err(w, `image must be a path in public/: ${o.image}`);
      else if (ctx?.publicFile && !ctx.publicFile(o.image)) r.err(w, `image not found in public/: ${o.image}`);
    }
    for (const s of o?.sources ?? []) {
      if (!isHttpsUrl(s)) r.err(w, `source is not an https URL: ${s}`);
    }
  }
}
