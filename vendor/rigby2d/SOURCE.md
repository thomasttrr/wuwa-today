# Vendored: Rigby2D runtime (unmodified)

- Source: https://github.com/jaisurya-dev-art/rigby2d
- Commit: `2eedc879a895f5d6421a97aac537bd41c5bfac79` (2026-12-08, "Roadmap: support banner")
- Fetched: 2026-12-08
- Licence: MIT OR Apache-2.0, at our option (we use MIT). © 2026 jaisurya-dev-art. Both licence
  files are in this folder. The MIT text ships as `public/licenses/rigby2d.txt`, and the site
  footer credits it.

## What is here

- **Upstream files:** `src/` holds the import closure of the five modules the site uses: 18 files,
  271,572 bytes before minifying. The five modules are:
  - the JSON reader (`src/core/interop.js`)
  - the pose (`src/core/pose.js`)
  - the draw output (`src/core/draw.js`)
  - the atlas reader (`src/core/atlas.js`)
  - the WebGL renderer (`src/webgl/renderer.js`)
- **How they were copied:** each file was exported with `git show <commit>:<path>`, so its bytes are
  exactly upstream's, with LF line endings. `.gitattributes` keeps them LF on Windows checkouts.
- **Ours, not upstream:**
  - `package.json` marks the folder as ES modules for Node (used by `scripts/make-rigs.mjs` and
    the tests).
  - `SHA256SUMS` lists each upstream file's hash.
  - this file.
- **Where it loads:** only by dynamic `import()` from `components/art/rig-engine.ts`, so it is never
  in a page's first download.

## Review (2026-12-08)

- **What it can reach:** ESLint's scope analysis over all 18 files finds only two globals beyond
  JavaScript's built-ins, `TextEncoder` and `TextDecoder` (`core/machinedata.js`). `globalThis` is
  used once, to test for WebGL 2 (`webgl/renderer.js`). So the code has no route to the network,
  storage or the page.
- **No hidden code:** no `eval`, `new Function`, timers, workers or dynamic `import()`. The only
  `fetch` is inside a doc comment in `core/scene.js`.
- **Read in full:** `webgl/renderer.js`, the one file that receives a browser object (the WebGL
  context). The other 17 files were checked by the scans above, not read line by line.
- **Kept checked:** `tests/rig-guard.test.ts` re-runs the hash, scope and pattern checks on every
  `npm test`.

## Rules

- **Never edit these files.** "Rigby2D" is a trademark of its project, and modified copies must
  not carry its name. Put fixes and adapters in `components/art/rig-engine.ts`.
- **To update:**
  1. Export the same file list at the newer commit with `git show`.
  2. Regenerate `SHA256SUMS` and update this file.
  3. Run `npm run verify`. The guard test lists any new global or risky call for review.
  4. Run the `?art=check` sweep.
- **Why it is vendored and not installed from npm:** the npm build (`@rigby2d/pixi-js`) needs PixiJS 8.
  A pinned copy also protects the site from breaking changes while Rigby2D is in public beta.
