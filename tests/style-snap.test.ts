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

  it("ignores noise", () =>
    expect(diffSnaps(a, { "body>main>h1": { color: "red", "font-size": "48px" } }, new Set(["body>main>h1|color"]))).toEqual([]));
});
