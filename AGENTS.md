# AGENTS.md — wuwa-today

The few rules for this repo that code and tests cannot enforce. Everything
else an agent needs is in the code, the types, `scripts/check-data.mjs`, the
test suite, `ARCHITECTURE.md` (data flow, invariants, fragile areas) and
`DESIGN.md` (visual principles). This file is kept short on purpose
(context audit, Dec 2026).

## Trust

- A redeem code ships only when two independent sources confirm it, or Kuro
  Games announces it. check-data enforces the source count; the judgment is
  yours: **when in doubt, leave it out** and record why in
  `data/codes-excluded.json`.
- Leaks are never presented as fact, and estimates are always labelled
  estimated. If a number is not verified, it does not ship.
- If wrong data does ship, fix it and publish a correction note. Never
  silently delete something readers may already have acted on.

## What needs Tom

Automatic: code checks, banner/event data refreshes, rebuilds.
Needs Tom's approval first: newsletter sends, monetization changes
(affiliate links, sponsors), design changes, anything involving money or
accounts.

## Working rules

- `data/SOURCES.md` is a 147 KB append-only provenance log. Read only the
  tail (the recent entries) unless a task needs an old one; never load the
  whole file.
- Before writing Next.js code, read `node_modules/next/dist/docs/` — this
  repo's Next 16 APIs differ from older training data.
- Run `npm run verify` before every commit, and `npm run build` before
  every push to main. Both must pass.
- The site has two clocks: the build clock decides structure, the view
  clock decides labels (see `ARCHITECTURE.md`). A change that looks right
  in dev can still be stale live until the next rebuild — check which clock
  owns the thing you changed.
- The animated character art uses no code from Esoteric Software (Spine's
  maker): never install an `@esotericsoftware/*` package or copy code from
  `EsotericSoftware/spine-runtimes`, in the site or the scripts. Rigby2D in
  `vendor/rigby2d/` stays unmodified (its `SOURCE.md`). A test guards the
  packages and the vendored bytes; copying by hand is on you.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
