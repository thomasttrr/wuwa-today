import { eventById, statusFromDates } from "@/lib/data";
import { formatServerDay } from "@/lib/dates";
import type { Guide } from "@/lib/guide";

/* The Lahai-Roi Blocks guide's content, drawn by components/guide/GuidePage.
   The event's dates come from data/events.json; the rest was checked against
   Game8's guide and Kuro's 3.8 notice on Nov 13, 2026. */

const EVENT = eventById("lahai-roi-blocks-turnabout");
const OPENS = formatServerDay(EVENT.startsAt); // "Nov 19"
const OPENED = statusFromDates(EVENT) === "upcoming" ? `opens ${OPENS}` : `opened ${OPENS}`;

export const guide: Guide = {
  title: "Lahai-Roi Blocks",
  sub: `Startorch Academy's block puzzle is back as ${EVENT.name}, and this time the pieces rotate.`,
  quest: { id: "lahai-roi-blocks-turnabout", period: "event" },
  facts: [
    { value: "400", text: "Astrite, the headline reward. Clear Hard on every stage." },
    { value: "4,000", text: "points clears Hard. 3,000 clears Easy." },
    { value: "14", text: "Union Level unlocks it." },
    { value: "0", text: "attempt limits or star ratings. If the board jams, go again." },
  ],
  sections: [
    {
      id: "how",
      aliases: ["new"],
      chip: "How it plays",
      title: "How a stage plays",
      intro: "Four rules explain the whole event.",
      kind: "list",
      rows: [
        {
          lead: "You get a random set of blocks",
          text: "Each set is a handful of geometric pieces. Drag them onto the grid, and turn them first if they fit better another way.",
        },
        {
          lead: "Complete a line to break it",
          text: "Fill a whole row or a whole column and that line breaks: it clears off the board and scores points. Clearing space is the whole game. The board is small, and every piece you place works toward a line or toward a jam.",
        },
        {
          lead: "Place the whole set to draw the next one",
          text: "New blocks only come once every piece of the set is on the board. A piece you can't place isn't one you can skip. It's the problem.",
        },
        {
          lead: "Hit the target before the board jams",
          text: "Easy needs 3,000 points and Hard needs 4,000. The run ends when a new piece fits nowhere. Game8's guide says you usually get one reset of your moves after your first clog, once a stage run. Treat it as a safety net, not a plan: it is still to be confirmed.",
        },
      ],
      note: "New this run: the pieces rotate. The 3.2 original made you place every block the way it came, and rotation was the standing request. Kuro's 3.8 notice confirms it and teases “more hidden mechanics in store than meets the eye”, so if a stage surprises you in a way this page doesn't cover, that's why.",
    },
    {
      id: "tips",
      chip: "Tips",
      title: "Tips for Hard",
      intro: "From Game8's event guide: the scoring habits that beat the jam.",
      kind: "rows",
      rows: [
        {
          lead: "Break two lines with one piece",
          tag: "Scoring",
          text: "A piece that finishes a row and a column at once scores far more than two separate breaks. Set those crossings up on purpose near the target, above all on Hard.",
        },
        {
          lead: "Chain your breaks",
          tag: "Scoring",
          text: "Breaking lines on back-to-back placements builds a combo and raises your score rate. When a break opens space, place the next piece to break again, not just to fit.",
        },
        {
          lead: "Never leave a 1×1 hole",
          tag: "Board care",
          text: "The one-cell block is rare. A board dotted with one-cell holes is the classic jam: those holes almost never fill, and every other piece routes around them until nothing fits.",
        },
        {
          lead: "Think in lines, not space",
          tag: "Board care",
          text: "“Where does this fit?” is the wrong question. “Which line does this finish, or set up?” is the right one. A tidy board that completes nothing still jams.",
        },
      ],
    },
    {
      id: "rewards",
      chip: "Rewards",
      title: "Rewards",
      intro: "From Kuro's official 3.8 notice.",
      kind: "rows",
      rows: [
        { lead: "Astrite ×400", text: "The headline reward, and the reason to clear Hard on every stage." },
        { lead: "Premium Resonance Potion", text: "Character EXP." },
        { lead: "Premium Energy Core", text: "Weapon EXP." },
        { lead: "Premium Sealed Tube", text: "Echo EXP." },
        { lead: "Forgery Advanced Supply (Lahai-Roi)", text: "Weapon and skill materials." },
      ],
      note: "Neither Kuro's notice nor Game8's guide gives counts for anything but the Astrite, so this page lists what's confirmed instead of guessing.",
    },
    {
      id: "unknowns",
      chip: "To confirm",
      title: "Still to confirm",
      intro: "Two details rest on one source each.",
      kind: "rows",
      rows: [
        {
          lead: "The one-time reset",
          text: "Only Game8's event guide mentions the reset of your moves after your first clog.",
        },
        {
          lead: "Rotation",
          text: `Kuro's 3.8 notice confirms it, but Game8's guide hadn't added it when this page was checked on Nov 13. The event ${OPENED}, and this page hasn't been rechecked against the live event yet.`,
        },
      ],
    },
  ],
  sources:
    "Sources: Game8's Lahai-Roi Blocks guide and Kuro's official 3.8 Update Content notice, cross-checked Nov 13, 2026. Times are server time (UTC+8). The event has its own row on [Events](/events#lahai-roi-blocks-turnabout).",
};
