# Data layer

Game data lives in the JSON files in this folder (plus one file per character in `characters/`). **Updating the site = editing these files. No code changes needed.**

Schemas are not documented here — they are enforced, which cannot drift: the TypeScript types in `lib/` describe the shapes, and `scripts/check-data.mjs` (run by `npm run check`, and before every build) validates the real data against them and names the file and field when something is off. Read those two places for the current schema.

The update procedures are in `../UPDATE_PLAYBOOK.md`. The sources behind every dataset are recorded in `SOURCES.md` in this folder — it is long, so read only the tail for the recent entries.
