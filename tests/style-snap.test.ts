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
