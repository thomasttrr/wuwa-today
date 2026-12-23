import { eventById } from "@/lib/data";
import { formatServerClock, formatServerDate } from "@/lib/dates";
import type { Guide } from "@/lib/guide";

/* The Unwritten Dreams guide's content, drawn by components/guide/GuidePage.
   The event's end comes from data/events.json; the rest was checked against
   Game8 and GameWith's ending guides on Nov 13, 2026. The dates in the runs
   are the school year's calendar, not real ones. */

const EVENT = eventById("second-coming-solaris-unwritten-dreams");
const CLAIM_BY = `${formatServerDate(EVENT.endsAt)}, ${formatServerClock(EVENT.endsAt!)}`; // "Dec 21, 2026, 11:59"

export const guide: Guide = {
  title: "Unwritten Dreams",
  sub: "Second Coming of Solaris: what each ending needs, and the two runs that collect them all. The event ended December 21, 2026; this page is kept for reference. No story spoilers.",
  quest: { id: "second-coming-solaris-unwritten-dreams", period: "event" },
  facts: [
    { value: "1,200", text: "Astrite from the event in total." },
    { value: "12", text: "endings. One run can't reach them all, so plan on two." },
    { value: "Dec 2", text: "is the school year's last day. Save there, then view an ending, reload and view the next." },
    { value: "14", text: "Union Level, plus the event quest, unlocks it." },
  ],
  sections: [
    {
      id: "how",
      chip: "How it works",
      title: "How a run works",
      intro: "A school-life sim: one school year as a transfer student, with five stats, a badge economy and two rival organizations.",
      kind: "rows",
      rows: [
        {
          lead: "Stats and people",
          text: "You raise five stats (Knowledge, Thinking, Feeling, Aesthetics and Physique) plus Popularity, and each friend's Intimacy from Stranger up to Trusted. Weekends and gifts do most of that work. School Badges, earned mainly from part-time jobs, are the currency: they buy stat boosters and gifts at Roccia's School Store, and two endings need you to hold a lot of them.",
        },
        {
          lead: "The lock point",
          text: "Early on you meet both organizations: the Student Council (Changli) and the Club Association (Cartethyia). At the summer break choice, joining one closes the other's route for that run. Professor Verina's early ambition question points the same way: academics and logic favor Changli's stats, body and aesthetics favor Cartethyia's, and reputation and wealth favor the badge path.",
        },
      ],
      note: "You can't collect everything in one run, so plan on two. Run 1 finishes one companion route; run 2 takes the Joint Route and collects the rest. Twelve endings, not twelve playthroughs.",
    },
    {
      id: "endings",
      chip: "Endings",
      title: "The 12 endings",
      intro: "Names and requirements, grouped the way the game lists them. Stats are checked at the ending choice.",
      kind: "rows",
      rows: [
        { lead: "Academic Titan", tag: "Stat", text: "Knowledge 850 and Thinking 600." },
        { lead: "Investment Warrior", tag: "Stat", text: "Thinking 500." },
        { lead: "Laureate Conductor", tag: "Stat", text: "Aesthetics 850 and Physique 600." },
        { lead: "Ace Mountaineer", tag: "Stat", text: "Physique 500." },
        { lead: "The People's Teacher", tag: "Stat", text: "Feeling 320, and pass Celestial Steed Corp's final evaluation." },
        { lead: "Me and Abby", tag: "Default", text: "No requirements. There's no separate bad ending; this is the fallback." },
        {
          lead: "The Warmth of Fireworks",
          tag: "Companion",
          text: "Changli at Trusted Intimacy, then choose her companion ending. A companion ending plays as an extra scene alongside a main ending, so you don't give up a stat ending to see one.",
        },
        {
          lead: "A Journey of Freedom",
          tag: "Companion",
          text: "Cartethyia at Trusted Intimacy, then choose her companion ending. Same deal: an extra scene on top of your main ending.",
        },
        {
          lead: "Toward Tomorrow",
          tag: "Special",
          text: "Every friend at Trusted Intimacy, and pass Celestial Steed Corp's final evaluation. A run 2 goal: the Joint Route is built for it.",
        },
        {
          lead: "The Real World",
          tag: "2nd run",
          text: "On a repeat run, on Mar 16, choose the replay-only line “Yesterday, on the train…” when you meet Shorekeeper, to get the Handwritten Piano Score. On the final day, in her dialogue, choose “Does that mean… going back to the original world?”, then “I want to go back”. The choice comes back several times; keep choosing it.",
        },
        {
          lead: "The Great Rover",
          tag: "Hidden",
          text: "Hold 2,000,000 School Badges, then on Dec 1 talk to Phoebe and choose “Buy out this school before Celestial Steed Corp does.” The purchase takes the full amount. The plan is below.",
        },
        {
          lead: "School Idol",
          tag: "Hidden",
          text: "Reach 50,000+ Popularity, then on Dec 1 talk to Buling and choose “Use my influence to help with student recruitment.”",
        },
      ],
    },
    {
      id: "run1",
      chip: "Run 1",
      title: "Run 1: one companion",
      intro: "Your first year sets up everything the second year collects.",
      kind: "list",
      rows: [
        {
          lead: "Pick one companion and commit",
          text: "Changli (Student Council, Knowledge and Thinking) or Cartethyia (Club Association, Aesthetics and Physique). Join their organization at the summer split, clear their route nodes and stack their two key stats. The 850 endings don't forgive spread-out stats.",
        },
        {
          lead: "Max your companion to Trusted",
          text: "Gifts plus weekend outings. Finishing their route also earns a carry-over item that starts them at higher Intimacy next run.",
        },
        {
          lead: "Invest in Chisa, Phoebe and Buling",
          text: "Every Trusted friend pays you back in run 2, but these three pay most. Chisa and Phoebe boost badge earning, and once Buling is Trusted you can commission a publicity thread (100,000 Badges) that carries a lot of Popularity over for the School Idol ending.",
        },
        {
          lead: "Finish the year and bank the Memento",
          text: "A finished run grants carry-over Mementos. The Graduation Yearbook alone gives a large stat boost and 200,000 Badges at the start of run 2. Finishing also unlocks Advanced Activities, including the best badge job.",
        },
      ],
    },
    {
      id: "run2",
      chip: "Run 2",
      title: "Run 2: the Joint Route",
      intro: "Only open after a finished run. Six dates on the school calendar decide almost everything.",
      kind: "list",
      rows: [
        {
          lead: "The Piano Score",
          tag: "Mar 16",
          text: "Missable. Meeting Shorekeeper, pick “Yesterday, on the train…”, the replay-only option. Miss it and The Real World is locked for the whole run.",
        },
        {
          lead: "Set the ambition",
          tag: "Mar 18",
          text: "If you're going for The Great Rover this run, answer Verina with “A Distinguished Reputation and Great Wealth”. It points your priorities at Badges and Popularity.",
        },
        {
          lead: "Centennial Festival scratch cards",
          tag: "May 23",
          text: "Open all of them. They're free items, so there's no reason to leave any.",
        },
        {
          lead: "Join both organizations",
          tag: "Jul 6",
          text: "The Joint Route branch: balance both and complete all 9 Journey Nodes, aiming to push every stat toward S rank and reach Trusted with both Changli and Cartethyia. This is also the road to Toward Tomorrow.",
        },
        {
          lead: "The two farewell-day choices",
          tag: "Dec 1",
          text: "Phoebe: buy the school, with the 2,000,000 Badges in hand. Buling: the recruitment choice, with 50,000+ Popularity. Both unlock their hidden endings for the final choice.",
        },
        {
          lead: "Save before you choose",
          tag: "Dec 2",
          text: "Make the save first. Then view an ending, reload and view the next: every ending the run unlocked, from the stat endings you qualify for to both companion scenes and the specials.",
        },
      ],
    },
    {
      id: "rover",
      aliases: ["great-rover"],
      chip: "Great Rover",
      title: "The Great Rover plan",
      intro: "2,000,000 Badges is the event's grind. This is the efficient version.",
      kind: "rows",
      rows: [
        {
          lead: "Spam Cashier Duty",
          text: "The Family Restaurant's advanced job pays the best Badge rate in the event. It unlocks as an Advanced Activity after your first finished run, one more reason this ending is a run 2 job. Work it with Chisa's and Phoebe's Intimacy bonuses on, and use fatigue-reduction items to fit in more shifts. Keep weekends for people.",
        },
        {
          lead: "Hold 2,000,000 from Nov 2",
          text: "Nov 2 is the last free-action day before the final exams. Reach 2,000,000 by then and stop spending: the Dec 1 purchase takes the full amount, so your balance must never dip below it. The shop restocks every Monday; patch your stats with items instead of spending badge time on classes.",
        },
      ],
    },
    {
      id: "rewards",
      chip: "Rewards",
      title: "Rewards",
      intro: "1,200 Astrite in total, from the event's objectives. The headline items, and what each one takes:",
      kind: "rows",
      rows: [
        { lead: "Graduation Season sigil", text: "Complete 14 limited-time tasks." },
        { lead: "Between Classes avatar", text: "The Real World ending." },
        { lead: "Selfie Pose: Salute and Selfie Expression: Cool", text: "Pass Celestial Steed Corp's final evaluation." },
        { lead: "Premium Sealed Tubes and Shell Credit", text: "Each companion ending, Fireworks and Freedom, pays some." },
        { lead: "School Headlines photo frame", text: "The objectives list, as you play." },
        { lead: "Tuners, Echo Modifiers, Sealed Tubes, Shell Credit", text: "The rest of the objectives list." },
      ],
      note: `The mode stays after the event, but the rewards don't. Claim them by ${CLAIM_BY} server time.`,
    },
    {
      id: "mistakes",
      chip: "Mistakes",
      title: "Mistakes that lock endings",
      intro: "Each of these costs a run.",
      kind: "rows",
      rows: [
        { lead: "Wrong organization at the summer split (run 1)", text: "It closes the other companion's route for that run, and there's no way back in." },
        { lead: "Skipping the Mar 16 Shorekeeper line (run 2)", text: "No Piano Score locks you out of “The Real World” for the whole run." },
        { lead: "Dipping below 2,000,000 Badges", text: "One shopping trip in November can quietly cost you The Great Rover." },
        { lead: "Leaving Buling and Popularity until December in-game", text: "School Idol needs 50,000+ Popularity and the Dec 1 in-game choice. December in-game is too late to build either." },
        { lead: "Overwriting your only save after an ending", text: "Without the Dec 2 save, every other ending costs another playthrough." },
        { lead: "Spreading stats evenly on run 1", text: "The 850 endings, and possibly the final evaluation, need stacked stats, not balance." },
      ],
    },
    {
      id: "unknowns",
      chip: "To confirm",
      title: "Still to confirm",
      intro: "Small print that rests on one guide, kept in the open.",
      kind: "rows",
      rows: [
        {
          lead: "Toward Tomorrow's fine print",
          text: "Game8's guide adds that Abby counts toward “every friend” (her Intimacy rises only through certain dialogue choices) and Shorekeeper doesn't. Both guides confirm the core condition, every friend Trusted plus passing the evaluation; the fine print is Game8's alone for now.",
        },
        {
          lead: "The reward splits",
          text: "The per-objective splits come from Game8's objectives list. The 1,200 Astrite total is from Kuro's official event preview.",
        },
        {
          lead: "The “four Abby endings” rumor",
          text: "One Game8 route page mentions four Abby endings. Both complete ending lists show exactly one, Me and Abby, so this page follows the lists.",
        },
      ],
    },
  ],
  sources:
    "Sources: Game8 and GameWith's ending guides, cross-checked Nov 13, 2026 against Kuro's official 3.8 event preview. Times are server time (UTC+8). The event has its own row on [Events](/events#second-coming-solaris-unwritten-dreams).",
};
