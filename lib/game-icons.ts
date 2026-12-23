/* Icons for what a Resonator page lists: weapons, echo sets and build
   materials, all from public/images. Server side: it checks the files. */

import fs from "node:fs";
import path from "node:path";

const exists = (src: string) => fs.existsSync(path.join(process.cwd(), "public", src));

/** "Daybreaker's Spine" to "daybreakers-spine", "Lux & Umbra" to "lux-umbra". */
const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** A material's base name to its item icon (Game8 item pages, checked by eye).
 *  A tiered row ("LF / MF / HF / FF Howler Core") shows its top tier's icon.
 *  Bloom of Hearkening has none: its old file held Bloodleaf Viburnum's art. */
export const MATERIAL_ICONS: Record<string, string> = {
  "Howler Core": "/images/items/ff-howler-core.png",
  "Wing Polarizer": "/images/items/layered-wing-polarizer.png",
  "Forged Empyrean's Sigh": "/images/items/forged-empyreans-sigh.png",
  "Blade Blossom": "/images/items/blade-blossom.png",
  "Miasmic Branch": "/images/items/miasmic-branch.png",
  "Remnant of the Wheel": "/images/items/remnant-of-the-wheel.png",
  "Shell Credits": "/images/items/shell-credit.png",
  "Exoswarm Core": "/images/items/ff-exoswarm-core.png",
  Combustor: "/images/items/reverb-combustor.png",
  "Dreamless Feather": "/images/items/dreamless-feather.png",
  "Forget-Me-Not": "/images/items/forget-me-not.png",
  Rimewisp: "/images/items/rimewisp.png",
  "Mech Core": "/images/items/ff-mech-core.png",
  String: "/images/items/melodic-string.png",
  "Suncoveter's Reach": "/images/items/suncoveters-reach.png",
  "We Who Question": "/images/items/we-who-question.png",
  "Reverie Lily": "/images/items/reverie-lily.png",
  "Abyssal Husk": "/images/items/abyssal-husk.png",
  "Afterlife": "/images/items/afterlife.png",
  "Arithmetic Shell": "/images/items/arithmetic-shell.png",
  "Autopuppet Kernel": "/images/items/ff-autopuppet-kernel.png",
  "Bamboo Iris": "/images/items/bamboo-iris.png",
  "Belle Poppy": "/images/items/belle-poppy.png",
  "\"Blood and Marrow\"": "/images/items/blood-and-marrow.png",
  "Cagebreaker's Slough": "/images/items/cagebreakers-slough.png",
  "To Tomorrow": "/images/items/to-tomorrow.png",
  "Warborn Core": "/images/items/ff-warborn-core.png",
  "Rain-Etched Stone series": "/images/items/storm-etched-stone.png",
  "Blazing Bone": "/images/items/blazing-bone.png",
  "Blighted Crown of Puppet King": "/images/items/blighted-crown-of-puppet-king.png",
  "Bloodleaf Viburnum": "/images/items/bloodleaf-viburnum.png",
  "Burning Judgement": "/images/items/burning-judgment.png",
  "Burning Judgment": "/images/items/burning-judgment.png",
  "Cadence Seed / Bud / Leaf / Blossom": "/images/items/cadence-blossom.png",
  "Carved Crystal": "/images/items/ff-carved-crystal.png",
  "Cleansing Conch": "/images/items/cleansing-conch.png",
  "Cloudperch Seed": "/images/items/cloudperch-seed.png",
  "Coriolus": "/images/items/coriolus.png",
  "Curse of the Abyss": "/images/items/curse-of-the-abyss.png",
  "Dream of Stars": "/images/items/dream-of-stars.png",
  "Edelschnee": "/images/items/edelschnee.png",
  "Elegy Tacet Core": "/images/items/elegy-tacet-core.png",
  "Exoswarm Pendant": "/images/items/intact-exoswarm-pendant.png",
  "Firecracker Jewelweed": "/images/items/firecracker-jewelweed.png",
  "Flowborne Dream": "/images/items/flowborne-dream.png",
  "Gemini Spore": "/images/items/gemini-spore.png",
  "Gold in Memory": "/images/items/gold-in-memory.png",
  "Gold-Dissolving Feather": "/images/items/gold-dissolving-feather.png",
  "Golden Fleece": "/images/items/golden-fleece.png",
  "Group Abomination Tacet Core": "/images/items/group-abomination-tacet-core.png",
  "Helix": "/images/items/presto-helix.png",
  "Hidden Thunder Tacet Core": "/images/items/hidden-thunder-tacet-core.png",
  "Iris": "/images/items/iris.png",
  "Lanternberry": "/images/items/lanternberry.png",
  "Loong's Pearl": "/images/items/loongs-pearl.png",
  "Luminous Calendula": "/images/items/luminous-calendula.png",
  "Metallic Drip": "/images/items/heterized-metallic-drip.png",
  "Monument Bell": "/images/items/monument-bell.png",
  "Moss Amber": "/images/items/moss-amber.png",
  "Mysterious Code": "/images/items/mysterious-code.png",
  "Nightmare Flashdrive": "/images/items/nightmare-flashdrive.png",
  "Nova": "/images/items/nova.png",
  "Our Choice": "/images/items/our-choice.png",
  "Past Reveries": "/images/items/past-reveries.png",
  "Pavo Plum": "/images/items/pavo-plum.png",
  "Pecok Flower": "/images/items/pecok-flower.png",
  "Phlogiston": "/images/items/flawless-phlogiston.png",
  "Platinum Core": "/images/items/platinum-core.png",
  "Polygon Core": "/images/items/ff-polygon-core.png",
  "Rage Tacet Core": "/images/items/rage-tacet-core.png",
  "Redbell": "/images/items/redbell.png",
  "Ring": "/images/items/tailored-ring.png",
  "Roaring Rock Fist": "/images/items/roaring-rock-fist.png",
  "Seaside Cendrelis": "/images/items/seaside-cendrelis.png",
  "Sentinel's Dagger": "/images/items/sentinels-dagger.png",
  "Skyward Glazed Heart": "/images/items/skyward-glazed-heart.png",
  "Sliverglow Bloom": "/images/items/sliverglow-bloom.png",
  "Solidarity's Loneflame": "/images/items/solidaritys-loneflame.png",
  "Sound-Keeping Tacet Core": "/images/items/sound-keeping-tacet-core.png",
  "Stone Rose": "/images/items/stone-rose.png",
  "Strife Tacet Core": "/images/items/strife-tacet-core.png",
  "Summer Flower": "/images/items/summer-flower.png",
  "Sword Acorus": "/images/items/sword-acorus.png",
  "Terraspawn Fungus": "/images/items/terraspawn-fungus.png",
  "The Netherworld's Stare": "/images/items/the-netherworlds-stare.png",
  "Thundering Tacet Core": "/images/items/thundering-tacet-core.png",
  "Tidal Residuum": "/images/items/ff-tidal-residuum.png",
  "Topological Confinement": "/images/items/topological-confinement.png",
  "Truth in Lies": "/images/items/truth-in-lies.png",
  "Unending Destruction": "/images/items/unending-destruction.png",
  "Unfading Glory": "/images/items/unfading-glory.png",
  "Violet Coral": "/images/items/violet-coral.png",
  "Waveworn Residue 210 / 226 / 235 / 239": "/images/items/waveworn-residue-239.png",
  "Waveworn Shard": "/images/items/ff-waveworn-shard.png",
  "When Irises Bloom": "/images/items/when-irises-bloom.png",
  "Whisperin Core": "/images/items/ff-whisperin-core.png",
  "Wintry Bell": "/images/items/wintry-bell.png",
};

/** The icon for a material row, tiered or not; null when there's none. */
export function materialIcon(name: string): string | null {
  if (Object.hasOwn(MATERIAL_ICONS, name)) return MATERIAL_ICONS[name];
  // "Broken / Monowing / Polywing / Layered Wing Polarizer": the last tier, less its own word.
  const last = name.split(" / ").pop()!.trim().split(/\s+/);
  const base = last.slice(1).join(" ");
  return name.includes(" / ") && Object.hasOwn(MATERIAL_ICONS, base) ? MATERIAL_ICONS[base] : null;
}

/** A weapon's icon from its name; null when public/ has no file for it. */
export function weaponIcon(name: string): string | null {
  const src = `/images/weapons/${slug(name)}.png`;
  return exists(src) ? src : null;
}

/** The Sonata sets the site's builds name. /images/echoes/ holds single
 *  echoes' art too, so only these names may take an icon from it. */
export const SONATA_SETS: ReadonlySet<string> = new Set([
  "Celestial Light",
  "Chromatic Foam",
  "Crown of Valor",
  "Dream of the Lost",
  "Empyrean Anthem",
  "Eternal Radiance",
  "Flamewing's Shadow",
  "Flaming Clawprint",
  "Flash of Electric Reflection",
  "Flower of Tinged Yearning",
  "Freezing Frost",
  "Frosty Resolve",
  "Gusts of Welkin",
  "Halo of Starry Radiance",
  "Havoc Eclipse",
  "Heart of Evil's Purge",
  "Heart of Sworn Vigil",
  "Lamp of Nether Road",
  "Law of Harmony",
  "Lingering Tunes",
  "Midnight Veil",
  "Molten Rift",
  "Moonlit Clouds",
  "Pact of Neonlight Leap",
  "Reel of Spliced Memories",
  "Rejuvenating Glow",
  "Rite of Gilded Revelation",
  "Shadow of Shattered Dreams",
  "Sierra Gale",
  "Song of Feathered Trace",
  "Sound of True Name",
  "Thread of Severed Fate",
  "Thorns of Ambition",
  "Vow for Tomorrow",
  "Tidebreaking Courage",
  "Trailblazing Star",
  "Void Thunder",
  "Windward Pilgrimage",
  "Wishes of Quiet Snowfall",
]);

/** The sets a build line names, in order. Parts joined by " + " are read
 *  one by one; inside a part, " or " separates choices unless the words
 *  around it make one set's name, so a set called "X or Y" stays whole.
 *  Anything that isn't a set (a stat, an echo) is dropped. */
export function setNames(line: string, sets: ReadonlySet<string> = SONATA_SETS): string[] {
  const out: string[] = [];
  for (const raw of line.split(/\s+\+\s+/)) {
    const words = raw.replace(/\s*\([^)]*\)/g, "").trim().split(/\s+or\s+/);
    for (let i = 0; i < words.length; ) {
      let j = words.length;
      while (j > i && !sets.has(words.slice(i, j).join(" or "))) j--;
      if (j > i) out.push(words.slice(i, j).join(" or "));
      i = Math.max(j, i + 1);
    }
  }
  return out;
}

/** One icon per set a build names: "Crown of Valor + Lamp of Nether Road" gets
 *  two, "Law of Harmony (3pc) + Energy Regen (2pc)" one, since Energy Regen
 *  is a stat, not a set. */
export function echoSetIcons(name: string): { name: string; src: string }[] {
  return setNames(name)
    .map((part) => ({ name: part, src: `/images/echoes/${slug(part)}.webp` }))
    .filter((i) => exists(i.src));
}
