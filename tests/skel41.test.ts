/* The Spine 4.1 converter (scripts/rigs/skel41.mjs). A tiny hand-built file runs everywhere.
   The game's own rigs run where 3d-stuff/ exists (Tom's PC): the 82 formation rigs always, the
   42 gacha-splash rigs too with RIGS_ALL=1 (about 12 s more). Each must read to its last byte
   and convert to JSON that Rigby2D reads without a warning. */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { convertSkel41, num, SkelError } from "../scripts/rigs/skel41.mjs";
import { readSkeletonJson } from "../vendor/rigby2d/src/core/interop.js";

/** Writes the binary encodings a .skel file uses (big-endian floats, 7-bit varints). */
function bytes() {
  const out: number[] = [];
  const w = {
    u8: (...v: number[]) => (out.push(...v), w),
    varint: (v: number) => {
      do {
        let b = v & 0x7f;
        v >>>= 7;
        if (v) b |= 0x80;
        out.push(b);
      } while (v);
      return w;
    },
    f32: (v: number) => {
      const d = new DataView(new ArrayBuffer(4));
      d.setFloat32(0, v);
      out.push(...new Uint8Array(d.buffer));
      return w;
    },
    i32: (v: number) => {
      const d = new DataView(new ArrayBuffer(4));
      d.setInt32(0, v);
      out.push(...new Uint8Array(d.buffer));
      return w;
    },
    str: (s: string) => {
      const e = new TextEncoder().encode(s);
      w.varint(e.length + 1);
      out.push(...e);
      return w;
    },
    done: () => Uint8Array.from(out),
  };
  return w;
}

/** One bone, one slot, and an "idle" loop that turns the bone 10 degrees in a second. */
const tiny = () =>
  bytes()
    .u8(1, 2, 3, 4, 5, 6, 7, 8) // hash
    .str("4.1.23")
    .f32(-10).f32(0).f32(20).f32(40) // bounds
    .u8(0) // no editor-only data
    .varint(0) // string table
    .varint(1).str("root").f32(0).f32(0).f32(0).f32(1).f32(1).f32(0).f32(0).f32(0).varint(0).u8(0)
    .varint(1).str("body").varint(0).i32(-1).i32(-1).varint(0).varint(0)
    .varint(0).varint(0).varint(0) // IK, transform and path constraints
    .varint(0).varint(0) // default skin slots, named skins
    .varint(0) // events
    .varint(1).str("idle").varint(1) // one animation; timeline count hint
    .varint(0) // slot timelines
    .varint(1).varint(0).varint(1) // bone timelines: root has one
    .u8(0).varint(2).varint(0) // rotate, 2 keys, 0 bezier curves
    .f32(0).f32(0) // key 0
    .f32(1).f32(10).u8(0) // key 1, then the linear curve between them
    .varint(0).varint(0).varint(0).varint(0) // IK, transform, path, attachment timelines
    .varint(0).varint(0) // draw order, event keys
    .done();

describe("skel41 converter", () => {
  it("converts a hand-built 4.1 file, leaving out what Rigby2D defaults", () => {
    const { json, stats } = convertSkel41(tiny());
    expect(json).toEqual({
      skeleton: { spine: "4.1.23", x: -10, y: 0, width: 20, height: 40 },
      bones: [{ name: "root" }],
      slots: [{ name: "body", bone: "root" }],
      skins: [],
      animations: { idle: { bones: { root: { rotate: [{}, { time: 1, value: 10 }] } } } },
    });
    expect(stats.keys).toBe(2);
    const { skeleton, warnings } = readSkeletonJson(json, "tiny");
    expect(warnings).toEqual([]);
    expect(skeleton.animations.map((a: { name: string; duration: number }) => [a.name, a.duration])).toEqual([["idle", 1]]);
  });

  it("rejects a file with bytes left over or missing", () => {
    const file = tiny();
    expect(() => convertSkel41(Uint8Array.from([...file, 0]))).toThrow(SkelError);
    expect(() => convertSkel41(file.subarray(0, file.length - 1))).toThrow(SkelError);
  });

  it("rejects other Spine versions", () => {
    const file = tiny();
    file[11] = "2".charCodeAt(0); // after the 8-byte hash and the length byte: "4.1.23" -> "4.2.23"
    expect(() => convertSkel41(file)).toThrow(/not 4\.1/);
  });

  it("writes each float32 as the shortest decimal that reads back the same", () => {
    expect(num(Math.fround(0.1))).toBe(0.1);
    expect(num(Math.fround(1 / 3))).toBe(0.33333334);
    expect(num(Math.fround(-1234.5))).toBe(-1234.5);
    expect(num(0)).toBe(0);
  });
});

const SOURCE = "3d-stuff";
const all = process.env.RIGS_ALL === "1";
function skelFiles(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) skelFiles(p, out);
    else if (e.name.endsWith(".skel")) out.push(p);
  }
  return out;
}
const rigs = fs.existsSync(SOURCE) ? skelFiles(SOURCE).filter((f) => all || f.includes("spine-formation")) : [];

describe.skipIf(rigs.length === 0)("the game's rigs (3d-stuff/)", () => {
  it.each(rigs.map((f) => [path.relative(SOURCE, f).split(path.sep).join("/"), f]))("%s", (_name, file) => {
    const { json } = convertSkel41(fs.readFileSync(file));
    expect(readSkeletonJson(json, "rig").warnings).toEqual([]);
  });
});
