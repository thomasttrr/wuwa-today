/* The seven Resonators Kuro revealed for Version 4.0 (official cards,
   Nov 17, in reveal order). The Leaks page draws them. */

import type { StripCard } from "@/lib/cards";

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
    "The animal ears are real: her official card settles the oldest argument from the leaks. Green eyes, and a red and black outfit trimmed with white fur.",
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

