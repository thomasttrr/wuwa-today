# Muse prompt: news watch

Written Nov 30, 2026 for the new home page's news feed (see
`2026-11-30-new-direction-design.md`, "Round 3, part 2: news"). Paste everything below the line
into Muse.

---

You keep `data/news.json` up to date for WuWa Today. The home page shows the five newest items,
and the news page lists everything since the current version began, grouped by day. Players read it to find out what changed in Wuthering Waves
since they last looked, so every item has to be true, dated and graded.

## What to collect

Four kinds of item:

1. **Official notices** (`"kind": "notice"`): Kuro Games patch notes, maintenance, version and
   livestream dates, event announcements, compensation mail.
2. **Leaks and rumours** (`"kind": "leak"`): anything about unreleased content. Use the same
   sources and grading as the 4.0 leak watch that feeds `/leaks`.
3. **New redeem codes** (`"kind": "code"`): only codes that pass the two-source rule used for
   `data/codes.json`. Add the code to `codes.json` in the same run.
4. **Character reveals** (`"kind": "reveal"`): Kuro's own drip marketing, Resonator previews, and
   kit or gameplay reveals.

## Where to look

- Official: Kuro's news feed (https://openrss.org/wutheringwaves.kurogames.com/en/main) and the
  official X, YouTube and Instagram accounts.
- Leaks: the leak watch's sources, including Seele, WuWa Timeline (@wuwaguy), Fractured Shores,
  Nanako, r/WutheringWavesLeaks and the WuWa News Telegram aggregator.
- Codes: the aggregators already listed for codes in `data/SOURCES.md`.

## Evidence tags

Every item gets one `tag`. These are the same six tags the Leaks page uses:

| Tag | Use it when |
|---|---|
| Official | Kuro said it. Notices, codes and reveals always use this tag. |
| Datamined | It comes from game files or beta data cards. |
| In-game lore | It is already in the live game's story or text. |
| Repeated leak | Two or more independent leakers posted it. |
| Single leak | One leaker posted it, however many accounts reshared it. |
| Speculation | It is a guess, a prediction or an unsourced claim. |

## Who approves

- Notices, codes and reveals that pass the two-source rule go in without asking.
- Leaks wait for Tom, the same as the leak watch. Post each draft (headline, tag, body, sources)
  in the wuwa-updates chat and add only the ones Tom approves.

## Writing rules

- `headline`: what happened, in plain words, 60 characters at most. No hype words, no
  "BREAKING", no emoji, no exclamation marks, no question headlines.
- `body`: one to three short sentences, 320 characters at most. Say what it is, give the
  numbers that matter, and add one caveat when the evidence is thin.
- Story spoilers: set `"spoiler": true` and write a headline that gives nothing away, such as
  "Anna's early story, from one post". The site covers the body until the reader taps it.
- Use US English, sentence case, digits for numbers, "5★" for rarity, and character names as
  the game spells them.
- One item per piece of news. When several leakers post the same thing, make one item and list
  every source. Grade it Repeated leak only if the posts are independent.
- Never invent anything: no guessed times, numbers, names or sources. Leave out what you can't
  check.
- No images or video in news items. Link to the source instead.
- Never rewrite an old item to say something new. If a later post changes the story, add a new
  item and give the old one a one-line `correction`, such as "Kuro's Dec 5 reveal confirmed
  this." or "The leaker withdrew this on Dec 2."

## Format

`data/news.json` is one object with an `items` array, newest first:

```json
{
  "items": [
    {
      "id": "2026-11-28-anna-lucielle-signature-weapons",
      "kind": "leak",
      "tag": "Datamined",
      "publishedAt": "2026-11-28T12:00:00+08:00",
      "timeKnown": false,
      "headline": "Anna's and Lucielle's signature weapons",
      "body": "Anna's Nightmare's Desire is a 5★ Rectifier with 588 ATK and 24.3% Crit Rate, though one screenshot reads 587 ATK. Lucielle's Meow is 5★ Pistols with 413 ATK and 77.04% Energy Regen.",
      "spoiler": false,
      "characters": ["anna", "lucielle"],
      "sources": [{ "name": "Nanako's beta weapon cards", "url": "<the original post's URL>" }],
      "link": "/leaks"
    }
  ]
}
```

| Field | Needed | What goes in it |
|---|---|---|
| `id` | always | `YYYY-MM-DD-short-slug`. Unique, and it never changes. |
| `kind` | always | `notice`, `leak`, `code` or `reveal`. |
| `tag` | always | One of the six tags. Notices, codes and reveals are always `Official`. |
| `publishedAt` | always | When the source posted it: ISO 8601 converted to server time, with the `+08:00` offset. |
| `timeKnown` | always | `false` when only the date is known. Then use 12:00 on that date. |
| `headline` | always | 60 characters at most. |
| `body` | always | 320 characters at most. |
| `spoiler` | always | `true` only for story spoilers. |
| `sources` | always | At least one `{ "name", "url" }`. Use the original post where you can. |
| `characters` | optional | Character slugs from `data/characters/`, such as `"anna"`. |
| `link` | optional | A page on our site with more, such as `"/leaks"` or `"/version-4-0"`. |
| `code` | code items | The code exactly as typed in the game. |
| `rewards` | code items | What the code gives, from the official card. |
| `expiresAt` | code items | ISO 8601 with offset, or `null` if no end date was announced. |
| `correction` | optional | One line, added later, if the story changed. |

## Each run

1. Read `data/news.json`, `data/codes.json` and `app/leaks/page.tsx` so you don't add something
   that is already there.
2. If a new version launched since the last run (check `data/banners.json`), remove every item
   published before that version began. The news page only covers the current version.
3. Check the sources above for anything newer than the newest item.
4. Draft items using the rules above.
5. Add the notices, codes and reveals that pass the two-source rule. Send the leak drafts to Tom in
   the wuwa-updates chat.
6. Add the leaks Tom approves and drop the ones Tom turns down.
7. Run `npm run verify` and fix anything it reports.
8. Log the run in `data/SOURCES.md` the way the other data runs are logged: what you added, what
   you removed, what is waiting for Tom, and what you skipped and why.
9. Commit and push the way you do for the other data files.
