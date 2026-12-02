/* The 4.0 preview's data: the seven official cards (Kuro, Nov 17, in reveal
   order, five minutes apart) and the tab's sections. Copy from the old
   /version-4-0 page, facts unchanged, rewritten to the site's copy rules. */

import type { StripCard } from "@/lib/cards";
import type { IndexRow } from "@/lib/split-index";

export const PREVIEW_40_INDEX: IndexRow[] = [
  { id: "embers", label: "Embers of the Everbright" },
  { id: "trailer", label: "The trailer" },
  { id: "seven", label: "The seven", count: 7 },
  { id: "drip", label: "Playable drip" },
  { id: "gameplay", label: "Gameplay reveal" },
  { id: "confirmed", label: "Confirmed so far" },
  { id: "next", label: "What happens next" },
];

const card = (
  name: string,
  element: string | null,
  tagline: string,
  time: string,
  alt: string,
  notes: string,
  mark: string,
): StripCard => ({
  name,
  art: `/images/leaks/official-card-${name.toLowerCase()}.webp`,
  alt,
  element,
  lines: [
    { label: "Tagline", text: tagline },
    { label: "Revealed", text: `Nov 17, ${time} ET` },
    { label: "Notes", text: notes },
    { label: "Tacet Mark", text: mark },
  ],
});

export const SEVEN: StripCard[] = [
  card(
    "Anna",
    "Fusion",
    "Roses & Desires",
    "10:05 PM",
    "Official character card art of Anna: long blonde hair, red wide-brim hat, red black and white outfit with roses, holding a slender sword",
    "The face of the version and the first drip. Her design leaked months ahead of the reveal (a full 3D model, renders, even a Garry's Mod port), and her official card matches it detail for detail: the red wide-brim hat, the roses, the dark markings running down her leg. She is the only one of the seven whose design was public before Kuro said a word.",
    "Outer right thigh, visible on her card exactly where the leaked renders put it",
  ),
  card(
    "April",
    null,
    "Truth & Illusion",
    "10:10 PM",
    "Official character card art of April: pale pink hair, white and teal maid-style dress, holding a camera-like device",
    "Pale pink hair and a maid-style white and teal dress, with a camera-like device raised in one hand: the most playful design of the seven.",
    "Right eye",
  ),
  card(
    "Gordia",
    null,
    "Silent & Honed",
    "10:15 PM",
    "Official character card art of Gordia: black hair, military cap, black and red uniform with a red cape, holding a whip",
    "Black hair under a military cap, a black and red uniform with a sweeping red cape, and a whip carried like a dress accessory.",
    "Inner right thigh",
  ),
  card(
    "Lucielle",
    "Spectro",
    "Future & Falsehoods",
    "10:20 PM",
    "Official character card art of Lucielle: long blonde hair, animal ears, green eyes, red and black outfit with white fur trim",
    "The animal ears are real: her official card settles the oldest argument in her leak file. Green eyes, and a red and black outfit trimmed with white fur.",
    "Not visible on her card",
  ),
  card(
    "Cairn",
    null,
    "Blood Debts & Purifying Rain",
    "10:25 PM",
    "Official character card art of Cairn: white-haired man, black mask over the lower face, dark outfit, one glowing blue arm",
    "The only man in the reveal set: white hair, a black mask over the lower face, and one arm glowing blue to the shoulder.",
    "Right shoulder",
  ),
  card(
    "Iya",
    null,
    "UFOs & Sparkles",
    "10:30 PM",
    "Official character card art of Iya: long light-blue hair, white and blue outfit, ring and sparkle motifs",
    "Light-blue hair and a white and blue outfit built around rings and sparkles; she floats inside a halo-like ring on her card. Her name is styled I.YA on the art itself.",
    "Not visible on her card",
  ),
  card(
    "Simulsys",
    null,
    "Bones & Bygones",
    "10:35 PM",
    "Official character card art of Simulsys: long blonde hair, elegant black and white gown",
    "The last drip of the night: long blonde hair and an elegant black and white gown. The most formal design of the seven, and the least leaked beforehand.",
    "Upper left thigh",
  ),
];

/** The two five-stars' full drip art, posted a day apart. */
export interface Drip {
  name: string;
  slug: string;
  date: string;
  quote: string;
  art: string;
  alt: string;
  w: number;
  h: number;
  element: string;
  note: string;
}

export const DRIPS: Drip[] = [
  {
    name: "Anna",
    slug: "anna",
    date: "Nov 18",
    quote: "The night is long, and your desires are like wine.",
    art: "/images/leaks/official-drip-anna.webp",
    alt: "Official playable drip art of Anna: seated on a balcony railing among thorny vines, red roses and red drapery, red wide-brim hat and white and red gothic dress",
    w: 720,
    h: 844,
    element: "Fusion",
    note: "A day after the teaser card, Kuro gave Anna the full playable drip: new art, her five stars on show, and an animated version minutes later. She is the first of the seven with a confirmed rarity. Her element and weapon followed on November 20, in her Resonator Preview: Fusion, with a Rectifier, though her gameplay swings it like a scythe.",
  },
  {
    name: "Lucielle",
    slug: "lucielle",
    date: "Nov 19",
    quote: "Relax! From here on out, leave it all to me!",
    art: "/images/leaks/official-drip-lucielle.webp",
    alt: "Official playable drip art of Lucielle: long blonde hair and cat ears, seated at a desert outpost beside a large dragon-like mount, holding a long rifle, cactus and hanging gold coins under a sunset sky",
    w: 1280,
    h: 720,
    element: "Spectro",
    note: "A day after Anna's, Kuro gave Lucielle the same full playable drip. The post names her a cat-eared Goldrunner from Buffalo Rock, working to become a leader everyone can depend on. An animated version five minutes later carried her lore: a deep affinity with Tacetites. She has communed with Remnant Creatures since she was young, gives them shape with Tacetite dust, and fights beside them as comrades; the big creature beside her in the art is one of them. Her element and weapon class came on November 20: Spectro, with Pistols.",
  },
];
