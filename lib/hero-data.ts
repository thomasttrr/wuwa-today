/* Server side of Home's hero: builds the cast from banners.json, the
   character records and renders.json. The page hands the result to the
   client; lib/hero.ts holds the client-safe types and pick logic. */
import fs from "node:fs";
import path from "node:path";
import { bannerMeta, banners, type GameCharacter } from "./data";
import { getCharacterByName, type CharacterRecordLoose } from "./characters";
import { elementColor } from "./elements";
import { fullRender, type FullRender } from "./renders";
import { liveFor } from "./rigs";
import type { HeroArt, HeroChar, HeroPhase } from "./hero";

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** "Yangyang: Xuanling" shows as "Xuanling"; everyone else by their name. */
const shortName = (name: string) => name.split(": ").pop() ?? name;

/** "main DPS" from "Main DPS", "support" from "Support". */
const roleWord = (role: string) => role.charAt(0).toLowerCase() + role.slice(1);

function heroArt(render: FullRender | null, slug: string): HeroArt | null {
  if (!render) return null;
  // No tuned frame: centre the 50px tile on the render's focus point (the
  // face), instead of a fixed offset that cropped faces out of the tile.
  const frame = render.hero ?? {
    w: 620,
    x: Math.round(195 - render.fx * 620),
    y: 50,
    tw: 160,
    tx: Math.round(25 - render.fx * 160),
    ty: Math.round(23 - (render.fy ?? 0.18) * 160 * (render.h / render.w)),
  };
  return { src: render.src, srcSet: render.srcSet, tileSrcSet: render.thumbSrcSet, fx: render.fx, aspect: Math.round((render.w / render.h) * 10_000) / 10_000, ...frame, live: liveFor(slug) };
}

/** Whether a "/images/…" path exists in public/. */
const publicFileExists = (src: string) => fs.existsSync(path.join(process.cwd(), "public", src));

/** A tile's art for a character by name (one not on a banner yet, say):
 *  the render when renders.json tunes its hero frame, else the square
 *  portrait (the default frame is cut for the full-width hero and loses
 *  the face in a small tile). */
export function tileArtFor(
  name: string,
  hasFile: (src: string) => boolean = publicFileExists,
): Pick<HeroChar, "art" | "face"> {
  const slug = getCharacterByName(name)?.slug ?? slugify(name);
  const face = `/images/chars/${slug}.webp`;
  const render = fullRender(slug);
  return { art: render?.hero ? heroArt(render, slug) : null, face: hasFile(face) ? face : null };
}

export function toHeroChar(
  bannerChar: GameCharacter,
  phaseId: string,
  record: CharacterRecordLoose | undefined,
  render: FullRender | null,
  hasFile: (src: string) => boolean = publicFileExists,
): HeroChar {
  const slug = record?.slug ?? slugify(bannerChar.name);
  const name = shortName(bannerChar.name);
  const element = record?.profile.element ?? bannerChar.element;
  const isNew = bannerChar.isNew ?? bannerChar.status === "new";
  const role = record?.profile.role;
  const meta =
    name !== bannerChar.name
      ? `${bannerChar.name}, ${element}, ${bannerChar.weaponType}`
      : `${element}, ${bannerChar.weaponType}, ${isNew ? "new " : ""}${bannerChar.rarity}★${role ? ` ${roleWord(role)}` : ""}`;

  const badge = record?.tier_badge;
  const tier = badge && !badge.uncertain_or_prerelease && badge.tier !== "UNKNOWN" ? badge.tier : null;

  // A verdict written for another banner (an older run) isn't advice for this one.
  const verdict = record?.pull_verdict;
  const pullShort = verdict?.short && verdict.banner_id === phaseId ? verdict.short : null;

  const mates = (record?.teams[0]?.members ?? [])
    .filter((m) => m.slug !== slug)
    .slice(0, 2)
    .map((m) => ({ slug: m.slug, name: m.name }));

  return {
    name,
    slug,
    meta,
    element,
    color: elementColor(element),
    phaseId,
    isNew,
    tier,
    pullShort,
    mates,
    art: heroArt(render, slug),
    // A character with no record may have no portrait either: no broken image.
    face: hasFile(`/images/chars/${slug}.webp`) ? `/images/chars/${slug}.webp` : null,
  };
}

/** The current version's phases in start order (or those of `versions`),
 *  and each one's 5-stars in banner order. */
export function buildHero(versions: readonly string[] = [bannerMeta.version]): { phases: HeroPhase[]; cast: HeroChar[] } {
  const current = banners
    .filter((b) => versions.some((v) => b.id.startsWith(`${v}-`)))
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const phases = current.map((b) => ({ id: b.id, label: b.phase, startsAt: b.startsAt, endsAt: b.endsAt }));
  const cast = current.flatMap((b) =>
    b.characters
      .filter((c) => c.rarity === 5)
      .map((c) => {
        const record = getCharacterByName(c.name);
        return toHeroChar(c, b.id, record, fullRender(record?.slug ?? slugify(c.name)));
      }),
  );
  return { phases, cast };
}
