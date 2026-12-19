import { describe, expect, it } from "vitest";
import { diffSnaps } from "../scripts/style-snap/diff.mjs";

const a = { "body>main>h1": { color: "rgb(0, 0, 0)", "font-size": "48px" } };

describe("diffSnaps", () => {
  it("finds nothing between equal snaps", () => expect(diffSnaps(a, structuredClone(a))).toEqual([]));

  it("reports a changed prop", () =>
    expect(diffSnaps(a, { "body>main>h1": { color: "rgb(1, 1, 1)", "font-size": "48px" } })).toEqual([
      { path: "body>main>h1", prop: "color", before: "rgb(0, 0, 0)", after: "rgb(1, 1, 1)" },
    ]));

  it("reports a missing element once", () =>
    expect(diffSnaps(a, {})).toEqual([{ path: "body>main>h1", prop: "*", before: "present", after: null }]));

  it("reports an extra element once", () =>
    expect(diffSnaps({}, a)).toEqual([{ path: "body>main>h1", prop: "*", before: null, after: "present" }]));

  it("lets geometry drift by up to 2px, but not style", () => {
    const b = { "body>p": { width: "58.2188px", rect: "339,259,51,14", margin: "0px 0px 0px 235.719px", padding: "4px" } };
    expect(diffSnaps(b, { "body>p": { width: "57.7344px", rect: "339,259,52,14", margin: "0px 0px 0px 235.297px", padding: "4px" } })).toEqual([]);
    expect(diffSnaps(b, { "body>p": { ...b["body>p"], width: "61px" } })).toHaveLength(1);
    expect(diffSnaps(b, { "body>p": { ...b["body>p"], padding: "5px" } })).toHaveLength(1);
  });

  it("ignores how auto margins are written when the box stays put", () => {
    const b = { "body>s": { margin: "0px", rect: "7,7488,640,1398" } };
    expect(diffSnaps(b, { "body>s": { margin: "0px 7px", rect: "7,7488,640,1398" } })).toEqual([]);
    expect(diffSnaps(b, { "body>s": { margin: "0px 7px", rect: "14,7488,640,1398" } }).map((d) => d.prop).sort()).toEqual(["margin", "rect"]);
  });

  it("ignores noise", () =>
    expect(diffSnaps(a, { "body>main>h1": { color: "red", "font-size": "48px" } }, new Set(["body>main>h1|color"]))).toEqual([]));
});

describe("a snapshot run", () => {
  it("counts a file only the second run has as a difference", async () => {
    const fs = await import("node:fs");
    const os = await import("node:os");
    const path = await import("node:path");
    const { diffRuns } = await import("../scripts/style-snap/diff.mjs");
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "snap-"));
    try {
      for (const r of ["a", "b"]) fs.mkdirSync(path.join(root, r));
      fs.writeFileSync(path.join(root, "a", "home@375x812.json"), JSON.stringify(a));
      fs.writeFileSync(path.join(root, "b", "home@375x812.json"), JSON.stringify(a));
      expect(diffRuns("a", "b", undefined, root).total).toBe(0);
      fs.writeFileSync(path.join(root, "b", "news@375x812.json"), JSON.stringify(a));
      const res = diffRuns("a", "b", undefined, root);
      expect(res.total).toBe(1);
      expect(res.lines.join("\n")).toMatch(/news@375x812\.json: extra in b/);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("starts every capture from empty storage", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("scripts/style-snap/snap.html", "utf8");
    // A saved hero pick or tick from an earlier check would change the page.
    expect(src).toMatch(/localStorage\.clear\(\);\s*sessionStorage\.clear\(\);[\s\S]*?f\.src = route/);
  });
});

describe("a capture", () => {
  // A hidden tab or pane pauses CSS transitions, so a capture there read the
  // start of every fade (the 4.0 header stayed pink). Settled styles only.
  it("turns off transitions and animations in the page before measuring", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("scripts/style-snap/snap.html", "utf8");
    expect(src).toMatch(/transition:\s*none !important;\s*animation:\s*none !important/);
    expect(src).toMatch(/contentDocument\.head\.append\(/);
    expect(src.indexOf("contentDocument.head.append(")).toBeLessThan(src.indexOf("walk(f.contentDocument)"));
  });
});

describe("serve.mjs local hardening", () => {
  it("binds only to 127.0.0.1 and validates loopback Host/Origin and path containment", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const { isLocalHost, isLocalOrigin, resolveWithin, safeSnapName } = await import("../scripts/style-snap/serve.mjs");

    const src = fs.readFileSync("scripts/style-snap/serve.mjs", "utf8");
    expect(src).toContain('.listen(port, "127.0.0.1"');

    expect(isLocalHost("127.0.0.1:4320", 4320)).toBe(true);
    expect(isLocalHost("localhost:4320", 4320)).toBe(true);
    expect(isLocalHost("evil.example:4320", 4320)).toBe(false);
    expect(isLocalHost("localhost:9999", 4320)).toBe(false);
    expect(isLocalHost(undefined, 4320)).toBe(false);

    expect(isLocalOrigin(undefined, 4320)).toBe(true);
    expect(isLocalOrigin("http://127.0.0.1:4320", 4320)).toBe(true);
    expect(isLocalOrigin("http://localhost:4320", 4320)).toBe(true);
    expect(isLocalOrigin("https://evil.example", 4320)).toBe(false);

    const root = path.resolve("out");
    expect(resolveWithin(root, "/index.html")).toBe(path.join(root, "index.html"));
    expect(resolveWithin(root, "/../../etc/passwd")).toBeNull();
    expect(resolveWithin(root, "..\\secret.txt")).toBeNull();

    expect(safeSnapName("before", false)).toBe("before");
    expect(safeSnapName("home@375x812", true)).toBe("home@375x812");
    expect(safeSnapName("../evil", false)).toBe("evil");
    expect(safeSnapName("..", false)).toBe("");
  });
});
