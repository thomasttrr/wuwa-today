/**
 * skel41.mjs — Spine 4.1 binary skeletons (.skel) to skeleton JSON in the 4.1 layout.
 *
 * Why: the game's character rigs are Spine 4.1.23 binaries. The animated-art player we
 * vendor (Rigby2D, vendor/rigby2d) reads binaries only from 4.2 on, but its JSON reader
 * reads the 4.1 layout. So the rigs are converted once, on Tom's PC, by `npm run rigs`.
 *
 * Written for this site from three sources only:
 *   - Spine's public JSON format documentation
 *   - the encodings Rigby2D's MIT-licensed 4.2/4.3 reader shares with 4.1 (varints, the
 *     string table, curves)
 *   - our own rig files
 * It contains no code from Esoteric Software's spine-runtimes, and must never gain any
 * (AGENTS.md).
 *
 * Proof it reads correctly. Every read is checked: counts, indices, enum values, booleans,
 * UTF-8, and the bezier count each timeline declares. A file must be read to its last byte.
 * One misread field shifts everything after it, so an exact-length read of every rig is
 * strong evidence the layout is right.
 *
 * Output keeps everything that affects playback. Editor-only data (bone colours, mesh edges,
 * the artist's image and audio folders, the file hash) is dropped unless `editorData` is set.
 * Numbers are written as the shortest decimal that reads back as the same 32-bit float, so
 * the JSON is exact.
 *
 * Usage: node scripts/rigs/skel41.mjs <file.skel> [out.json]
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export class SkelError extends Error {
  constructor(message) {
    super(message);
    this.name = "SkelError";
  }
}

const ENUMS = {
  transform: ["normal", "onlyTranslation", "noRotationOrReflection", "noScale", "noScaleOrReflection"],
  blend: ["normal", "additive", "multiply", "screen"],
  positionMode: ["fixed", "percent"],
  spacingMode: ["length", "fixed", "percent", "proportional"],
  rotateMode: ["tangent", "chain", "chainScale"],
  attachment: ["region", "boundingbox", "mesh", "linkedmesh", "path", "point", "clipping"],
  sequenceMode: ["hold", "once", "loop", "pingpong", "onceReverse", "loopReverse", "pingpongReverse"],
};

/** Bone timelines by type id: JSON name, key fields, and the value a key leaves out. */
const BONE_TIMELINES = [
  ["rotate", ["value"], 0],
  ["translate", ["x", "y"], 0],
  ["translatex", ["value"], 0],
  ["translatey", ["value"], 0],
  ["scale", ["x", "y"], 1],
  ["scalex", ["value"], 1],
  ["scaley", ["value"], 1],
  ["shear", ["x", "y"], 0],
  ["shearx", ["value"], 0],
  ["sheary", ["value"], 0],
];

/** Slot colour timelines by type id (0 is the attachment timeline): JSON name and colour fields with their channel counts. */
const SLOT_TIMELINES = [
  null,
  ["rgba", [["color", 4]]],
  ["rgb", [["color", 3]]],
  ["rgba2", [["light", 4], ["dark", 3]]],
  ["rgb2", [["light", 3], ["dark", 3]]],
  ["alpha", null],
];

const TRANSFORM_MIXES = ["mixRotate", "mixX", "mixY", "mixScaleX", "mixScaleY", "mixShearY"];
const PATH_MIXES = ["mixRotate", "mixX", "mixY"];
const WHITE = "ffffffff";

/** The shortest decimal that reads back as the same 32-bit float. */
export function num(v) {
  if (v === 0) return 0;
  // Every integer up to 2^24 is its own float32, and no shorter decimal reads back as it.
  // (Past 2^24 a shorter one can: -227519552 reads back from -227519550.)
  if (Number.isInteger(v) && v >= -16777216 && v <= 16777216) return v;
  const at = (digits) => {
    const d = Number(v.toPrecision(digits));
    return Math.fround(d) === v ? d : null;
  };
  // Most floats need 6 to 9 digits: try 6 first, then search the side it points to.
  const six = at(6);
  if (six !== null) {
    for (let digits = 1; digits < 6; digits++) {
      const d = at(digits);
      if (d !== null) return d;
    }
    return six;
  }
  return at(7) ?? at(8) ?? Number(v.toPrecision(9));
}

const hex = (bytes) => bytes.map((b) => b.toString(16).padStart(2, "0")).join("");

class Input {
  constructor(bytes) {
    this.bytes = bytes;
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    this.pos = 0;
    this.strings = [];
    this.utf8 = new TextDecoder("utf-8", { fatal: true });
    this.where = "header";
  }

  fail(message) {
    throw new SkelError(`${message} (byte ${this.pos} of ${this.bytes.length}, ${this.where})`);
  }

  need(n) {
    if (this.pos + n > this.bytes.length) this.fail(`needs ${n} byte(s) past the end`);
  }

  u8() {
    this.need(1);
    return this.bytes[this.pos++];
  }

  i8() {
    const b = this.u8();
    return b > 127 ? b - 256 : b;
  }

  bool() {
    const b = this.u8();
    if (b > 1) this.fail(`a boolean byte is ${b}`);
    return b === 1;
  }

  u16() {
    this.need(2);
    const v = this.view.getUint16(this.pos);
    this.pos += 2;
    return v;
  }

  i32() {
    this.need(4);
    const v = this.view.getInt32(this.pos);
    this.pos += 4;
    return v;
  }

  f32() {
    this.need(4);
    const v = this.view.getFloat32(this.pos);
    if (!Number.isFinite(v)) this.fail("a float is not finite");
    this.pos += 4;
    return v;
  }

  /** A varint: 7 bits per byte, low bits first, at most 5 bytes. Returns the 32-bit int. */
  varint() {
    let v = 0;
    for (let shift = 0; shift <= 28; shift += 7) {
      const b = this.u8();
      v |= (b & 0x7f) << shift;
      if (!(b & 0x80)) return v;
    }
    return this.fail("a varint is longer than 5 bytes");
  }

  /** A zig-zag varint (signed values). */
  zigzag() {
    const v = this.varint();
    return (v >>> 1) ^ -(v & 1);
  }

  /** A count. Every counted item takes at least one byte, so the bytes left bound it. */
  count(what = "count", max = this.bytes.length - this.pos) {
    const v = this.varint();
    if (v < 0 || v > max) this.fail(`${what} ${v} is out of range 0..${max}`);
    return v;
  }

  /** An index into a list of `length` items. */
  index(length, what) {
    const v = this.varint();
    if (v < 0 || v >= length) this.fail(`${what} index ${v} is out of range 0..${length - 1}`);
    return v;
  }

  choice(kind) {
    const v = this.varint();
    const list = ENUMS[kind];
    if (v < 0 || v >= list.length) this.fail(`${kind} value ${v} is unknown`);
    return list[v];
  }

  /** A string: varint byte count + 1 (0 = null), then UTF-8. */
  string() {
    const n = this.count("string length");
    if (n === 0) return null;
    if (n === 1) return "";
    this.need(n - 1);
    let s;
    try {
      s = this.utf8.decode(this.bytes.subarray(this.pos, this.pos + n - 1));
    } catch {
      this.fail("a string is not UTF-8");
    }
    this.pos += n - 1;
    return s;
  }

  /** A name: a string that must be present. */
  name(what) {
    const s = this.string();
    if (s === null) this.fail(`${what} has no name`);
    return s;
  }

  /** A string from the string table: varint index + 1 (0 = null). */
  ref() {
    const i = this.varint();
    if (i < 0 || i > this.strings.length) this.fail(`string reference ${i} is out of range 0..${this.strings.length}`);
    return i === 0 ? null : this.strings[i - 1];
  }

  refName(what) {
    const s = this.ref();
    if (s === null) this.fail(`${what} has no name`);
    return s;
  }

  /** An RGBA8888 colour as "rrggbbaa". */
  color() {
    return (this.i32() >>> 0).toString(16).padStart(8, "0");
  }

  floats(n) {
    const out = new Array(n);
    for (let i = 0; i < n; i++) out[i] = num(this.f32());
    return out;
  }

  shorts() {
    const n = this.count("short array length");
    const out = new Array(n);
    for (let i = 0; i < n; i++) out[i] = this.u16();
    return out;
  }
}

function newStats() {
  return {
    version: null,
    bones: 0,
    slots: 0,
    ik: 0,
    transform: 0,
    path: 0,
    skins: 0,
    attachments: {},
    sequences: 0,
    events: 0,
    animations: [],
    timelines: {},
    keys: 0,
    beziers: 0,
    stepped: 0,
    /** Bezier segments whose value is equal at both ends but whose handles leave it: Rigby2D holds these still. */
    flatBeziers: 0,
    /** Animations whose stored timeline count differs from the timelines read: { animation, hint, counted }. */
    hintMismatches: [],
  };
}

const bump = (map, key, by = 1) => {
  map[key] = (map[key] ?? 0) + by;
};

/**
 * Converts a Spine 4.1 binary skeleton to skeleton JSON (4.1 layout).
 * Returns { json, stats }. Throws SkelError when the file does not read exactly.
 */
export function convertSkel41(input, { editorData = false } = {}) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  const r = new Input(bytes);
  const stats = newStats();

  // Header: an 8-byte hash, the version, the bounds, then editor-only settings.
  r.need(8);
  r.pos = 8;
  const version = r.string();
  if (!/^4\.1\./.test(version ?? "")) r.fail(`version "${version}" is not 4.1.x`);
  stats.version = version;
  const skeleton = { spine: version };
  if (editorData) skeleton.hash = hex([...bytes.subarray(0, 8)]);
  for (const key of ["x", "y", "width", "height"]) skeleton[key] = num(r.f32());
  const nonessential = r.bool();
  if (nonessential) {
    const fps = num(r.f32());
    const images = r.string();
    const audio = r.string();
    if (editorData) Object.assign(skeleton, { fps, images, audio });
  }

  r.where = "string table";
  for (let i = 0, n = r.count("string count"); i < n; i++) r.strings.push(r.string());

  // Bones.
  r.where = "bones";
  const bones = [];
  for (let i = 0, n = r.count("bone count"); i < n; i++) {
    const b = { name: r.name("a bone") };
    if (i > 0) b.parent = bones[r.index(i, "parent bone")].name;
    const [rotation, x, y, scaleX, scaleY, shearX, shearY, length] = Array.from({ length: 8 }, () => r.f32());
    const transform = r.choice("transform");
    const skin = r.bool();
    const color = nonessential ? r.color() : null;
    if (length) b.length = num(length);
    if (rotation) b.rotation = num(rotation);
    if (x) b.x = num(x);
    if (y) b.y = num(y);
    if (scaleX !== 1) b.scaleX = num(scaleX);
    if (scaleY !== 1) b.scaleY = num(scaleY);
    if (shearX) b.shearX = num(shearX);
    if (shearY) b.shearY = num(shearY);
    if (transform !== "normal") b.transform = transform;
    if (skin) b.skin = true;
    if (editorData && color) b.color = color;
    bones.push(b);
  }
  stats.bones = bones.length;
  const boneName = (what) => bones[r.index(bones.length, what)].name;
  const boneList = (what) => Array.from({ length: r.count(`${what} count`) }, () => boneName(what));

  // Slots.
  r.where = "slots";
  const slots = [];
  for (let i = 0, n = r.count("slot count"); i < n; i++) {
    const s = { name: r.name("a slot"), bone: boneName("slot bone") };
    const color = r.color();
    const dark = r.i32();
    const attachment = r.ref();
    const blend = r.choice("blend");
    if (color !== WHITE) s.color = color;
    if (dark !== -1) {
      if (dark >>> 24) r.fail(`slot ${s.name} has a dark colour with a top byte`);
      s.dark = dark.toString(16).padStart(6, "0");
    }
    if (attachment !== null) s.attachment = attachment;
    if (blend !== "normal") s.blend = blend;
    slots.push(s);
  }
  stats.slots = slots.length;
  const slotName = (what) => slots[r.index(slots.length, what)].name;

  // IK constraints.
  r.where = "ik constraints";
  const ik = [];
  for (let i = 0, n = r.count("ik count"); i < n; i++) {
    const c = { name: r.name("an ik constraint"), order: r.count("order") };
    if (r.bool()) c.skin = true;
    c.bones = boneList("ik bone");
    c.target = boneName("ik target");
    const mix = r.f32();
    const softness = r.f32();
    const bend = r.i8();
    if (bend !== 1 && bend !== -1) r.fail(`ik constraint ${c.name} bends ${bend}`);
    const [compress, stretch, uniform] = [r.bool(), r.bool(), r.bool()];
    if (mix !== 1) c.mix = num(mix);
    if (softness) c.softness = num(softness);
    if (bend < 0) c.bendPositive = false;
    if (compress) c.compress = true;
    if (stretch) c.stretch = true;
    if (uniform) c.uniform = true;
    ik.push(c);
  }
  stats.ik = ik.length;

  // Transform constraints. Offsets and mixes are always written, so no reader default can differ.
  r.where = "transform constraints";
  const transforms = [];
  for (let i = 0, n = r.count("transform count"); i < n; i++) {
    const c = { name: r.name("a transform constraint"), order: r.count("order") };
    if (r.bool()) c.skin = true;
    c.bones = boneList("transform bone");
    c.target = boneName("transform target");
    if (r.bool()) c.local = true;
    if (r.bool()) c.relative = true;
    for (const key of ["rotation", "x", "y", "scaleX", "scaleY", "shearY"]) c[key] = num(r.f32());
    for (const key of TRANSFORM_MIXES) c[key] = num(r.f32());
    transforms.push(c);
  }
  stats.transform = transforms.length;

  // Path constraints.
  r.where = "path constraints";
  const paths = [];
  for (let i = 0, n = r.count("path count"); i < n; i++) {
    const c = { name: r.name("a path constraint"), order: r.count("order") };
    if (r.bool()) c.skin = true;
    c.bones = boneList("path bone");
    c.target = slotName("path target slot");
    c.positionMode = r.choice("positionMode");
    c.spacingMode = r.choice("spacingMode");
    c.rotateMode = r.choice("rotateMode");
    for (const key of ["rotation", "position", "spacing", ...PATH_MIXES]) c[key] = num(r.f32());
    paths.push(c);
  }
  stats.path = paths.length;

  // Skins: the default skin first (when it has attachments), then the named skins.
  const skins = [];
  r.where = "default skin";
  const defaultSlots = r.count("default skin slot count");
  if (defaultSlots > 0) skins.push({ name: "default", attachments: readSkinAttachments(defaultSlots) });
  for (let i = 0, n = r.count("skin count"); i < n; i++) {
    r.where = `skin ${i}`;
    const skin = { name: r.refName("a skin") };
    r.where = `skin ${skin.name}`;
    const own = {
      bones: boneList("skin bone"),
      ik: Array.from({ length: r.count("skin ik count") }, () => ik[r.index(ik.length, "skin ik")].name),
      transform: Array.from({ length: r.count("skin transform count") }, () => transforms[r.index(transforms.length, "skin transform")].name),
      path: Array.from({ length: r.count("skin path count") }, () => paths[r.index(paths.length, "skin path")].name),
    };
    for (const [key, list] of Object.entries(own)) if (list.length) skin[key] = list;
    skin.attachments = readSkinAttachments(r.count("skin slot count"));
    skins.push(skin);
  }
  stats.skins = skins.length;

  function readSkinAttachments(slotCount) {
    const out = {};
    for (let i = 0; i < slotCount; i++) {
      const slot = slotName("skin slot");
      const entries = (out[slot] ??= {});
      for (let j = 0, n = r.count("slot attachment count"); j < n; j++) {
        const key = r.refName("a skin attachment");
        entries[key] = readAttachment(key);
      }
    }
    return out;
  }

  function readVertices(vertexCount) {
    if (!r.bool()) return r.floats(vertexCount * 2);
    const out = [];
    for (let v = 0; v < vertexCount; v++) {
      const n = r.count("vertex bone count", bones.length);
      if (n === 0) r.fail("a weighted vertex has no bones");
      out.push(n);
      for (let k = 0; k < n; k++) out.push(r.index(bones.length, "vertex bone"), num(r.f32()), num(r.f32()), num(r.f32()));
    }
    return out;
  }

  function readSequence() {
    if (!r.bool()) return null;
    const [count, start, digits, setup] = [r.count("sequence count"), r.count("sequence start"), r.count("sequence digits"), r.count("sequence setup")];
    stats.sequences++;
    const s = { count };
    if (start !== 1) s.start = start;
    if (digits) s.digits = digits;
    if (setup) s.setup = setup;
    return s;
  }

  function readAttachment(key) {
    const name = r.ref() ?? key;
    const typeId = r.u8();
    const type = ENUMS.attachment[typeId];
    if (!type) r.fail(`attachment ${key} has unknown type ${typeId}`);
    bump(stats.attachments, type);
    const a = {};
    if (type !== "region") a.type = type;
    if (name !== key) a.name = name;
    const editorColor = () => {
      if (!nonessential) return;
      const color = r.color();
      if (editorData) a.color = color;
    };
    switch (type) {
      case "region": {
        const p = r.ref() ?? name;
        const [rotation, x, y, scaleX, scaleY, width, height] = Array.from({ length: 7 }, () => r.f32());
        const color = r.color();
        const sequence = readSequence();
        if (p !== name) a.path = p;
        if (x) a.x = num(x);
        if (y) a.y = num(y);
        if (scaleX !== 1) a.scaleX = num(scaleX);
        if (scaleY !== 1) a.scaleY = num(scaleY);
        if (rotation) a.rotation = num(rotation);
        a.width = num(width);
        a.height = num(height);
        if (color !== WHITE) a.color = color;
        if (sequence) a.sequence = sequence;
        break;
      }
      case "boundingbox": {
        a.vertexCount = r.count("vertex count");
        a.vertices = readVertices(a.vertexCount);
        editorColor();
        break;
      }
      case "mesh": {
        const p = r.ref() ?? name;
        const color = r.color();
        const vertexCount = r.count("vertex count");
        const uvs = r.floats(vertexCount * 2);
        const triangles = r.shorts();
        for (const t of triangles) if (t >= vertexCount) r.fail(`mesh ${key} has triangle index ${t} of ${vertexCount} vertices`);
        const vertices = readVertices(vertexCount);
        const hull = r.count("hull", vertexCount);
        const sequence = readSequence();
        let edges = null;
        let width = 0;
        let height = 0;
        if (nonessential) {
          edges = r.shorts();
          width = r.f32();
          height = r.f32();
        }
        if (p !== name) a.path = p;
        if (color !== WHITE) a.color = color;
        Object.assign(a, { uvs, triangles, vertices, hull });
        if (editorData && edges) a.edges = edges;
        if (width) a.width = num(width);
        if (height) a.height = num(height);
        if (sequence) a.sequence = sequence;
        break;
      }
      case "linkedmesh": {
        const p = r.ref() ?? name;
        const color = r.color();
        const skin = r.ref();
        const parent = r.refName(`linked mesh ${key} parent`);
        const timelines = r.bool();
        const sequence = readSequence();
        let width = 0;
        let height = 0;
        if (nonessential) {
          width = r.f32();
          height = r.f32();
        }
        if (p !== name) a.path = p;
        if (color !== WHITE) a.color = color;
        if (skin !== null) a.skin = skin;
        a.parent = parent;
        if (!timelines) a.timelines = false;
        if (width) a.width = num(width);
        if (height) a.height = num(height);
        if (sequence) a.sequence = sequence;
        break;
      }
      case "path": {
        const closed = r.bool();
        const constantSpeed = r.bool();
        const vertexCount = r.count("vertex count");
        const vertices = readVertices(vertexCount);
        const lengths = r.floats(Math.floor(vertexCount / 3));
        editorColor();
        if (closed) a.closed = true;
        if (!constantSpeed) a.constantSpeed = false;
        Object.assign(a, { lengths, vertexCount, vertices });
        break;
      }
      case "point": {
        const [rotation, x, y] = [r.f32(), r.f32(), r.f32()];
        if (x) a.x = num(x);
        if (y) a.y = num(y);
        if (rotation) a.rotation = num(rotation);
        editorColor();
        break;
      }
      case "clipping": {
        a.end = slotName(`clipping ${key} end slot`);
        a.vertexCount = r.count("vertex count");
        a.vertices = readVertices(a.vertexCount);
        editorColor();
        break;
      }
    }
    return a;
  }

  // Events.
  r.where = "events";
  const eventData = [];
  const events = {};
  for (let i = 0, n = r.count("event count"); i < n; i++) {
    const name = r.refName("an event");
    const e = { name, int: r.zigzag(), float: r.f32(), string: r.string(), audio: r.string(), volume: 1, balance: 0 };
    if (e.audio !== null) {
      e.volume = r.f32();
      e.balance = r.f32();
    }
    eventData.push(e);
    const out = {};
    if (e.int) out.int = e.int;
    if (e.float) out.float = num(e.float);
    if (e.string !== null) out.string = e.string;
    if (e.audio !== null) {
      out.audio = e.audio;
      if (e.volume !== 1) out.volume = num(e.volume);
      if (e.balance) out.balance = num(e.balance);
    }
    events[name] = out;
  }
  stats.events = eventData.length;

  /**
   * The keys of a curve timeline. `values()` reads one key's values after its time and
   * returns [fields, raw values]. The curve between two keys is stored after the second
   * key's values, and belongs on the first key in JSON. `tail(key)` reads fields stored
   * after the curve (IK keys).
   */
  function curveKeys(kind, frameCount, values, tail) {
    const bezierCount = r.count("bezier count");
    const keys = [];
    let beziers = 0;
    let prev = null;
    let prevValues = null;
    for (let f = 0; f < frameCount; f++) {
      const time = r.f32();
      const [fields, raw] = values();
      const key = time ? { time: num(time), ...fields } : fields;
      if (prev) beziers += curve(prev, prevValues, raw);
      if (tail) tail(key);
      keys.push(key);
      prev = key;
      prevValues = raw;
    }
    if (beziers !== bezierCount) r.fail(`${kind} timeline declares ${bezierCount} bezier curve(s) but has ${beziers}`);
    stats.keys += keys.length;
    return keys;
  }

  /** Reads the curve from `key` to the next key. Returns how many bezier curves it holds (one per value). */
  function curve(key, from, to) {
    const type = r.u8();
    if (type === 0) return 0;
    if (type === 1) {
      key.curve = "stepped";
      stats.stepped++;
      return 0;
    }
    if (type !== 2) r.fail(`curve type ${type} is unknown`);
    const raw = Array.from({ length: from.length * 4 }, () => r.f32());
    for (let i = 0; i < from.length; i++) {
      const v1 = from[i];
      const flat = Math.abs(to[i] - v1) <= 1e-9;
      if (flat && (Math.abs(raw[i * 4 + 1] - v1) > 1e-3 || Math.abs(raw[i * 4 + 3] - v1) > 1e-3)) stats.flatBeziers++;
    }
    key.curve = raw.map(num);
    stats.beziers++;
    return from.length;
  }

  /** Reads numeric key fields, leaving out values equal to `def`. */
  const numericValues = (fields, def) => () => {
    const raw = fields.map(() => r.f32());
    const out = {};
    fields.forEach((f, i) => {
      if (raw[i] !== def) out[f] = num(raw[i]);
    });
    return [out, raw];
  };

  /** Reads all mixes of a constraint key (always written). */
  const mixValues = (fields) => () => {
    const raw = fields.map(() => r.f32());
    const out = {};
    fields.forEach((f, i) => (out[f] = num(raw[i])));
    return [out, raw];
  };

  const channelValues = (groups) => () => {
    const out = {};
    const raw = [];
    for (const [field, n] of groups) {
      const b = Array.from({ length: n }, () => r.u8());
      out[field] = hex(b);
      raw.push(...b.map((x) => Math.fround(x / 255)));
    }
    return [out, raw];
  };

  const alphaValue = () => {
    const v = Math.fround(r.u8() / 255);
    return [v ? { value: num(v) } : {}, [v]];
  };

  function readAnimation(name) {
    r.where = `animation ${name}`;
    const hint = r.count("timeline count");
    let timelines = 0;
    const anim = {};
    const add = (kind) => {
      timelines++;
      bump(stats.timelines, kind);
    };

    // Slot timelines.
    for (let i = 0, n = r.count("slot timeline count"); i < n; i++) {
      const slot = slotName("animated slot");
      const own = ((anim.slots ??= {})[slot] ??= {});
      for (let j = 0, nn = r.count("timelines of one slot"); j < nn; j++) {
        const type = r.u8();
        const frameCount = r.count("frame count");
        if (frameCount === 0) r.fail("a timeline has no keys");
        if (type === 0) {
          add("attachment");
          own.attachment = Array.from({ length: frameCount }, () => {
            const time = r.f32();
            const att = r.ref();
            const key = time ? { time: num(time) } : {};
            if (att !== null) key.name = att;
            return key;
          });
          stats.keys += frameCount;
          continue;
        }
        const spec = SLOT_TIMELINES[type];
        if (!spec) r.fail(`slot timeline type ${type} is unknown`);
        const [kind, groups] = spec;
        add(kind);
        own[kind] = curveKeys(kind, frameCount, groups ? channelValues(groups) : alphaValue);
      }
    }

    // Bone timelines.
    for (let i = 0, n = r.count("bone timeline count"); i < n; i++) {
      const bone = boneName("animated bone");
      const own = ((anim.bones ??= {})[bone] ??= {});
      for (let j = 0, nn = r.count("timelines of one bone"); j < nn; j++) {
        const type = r.u8();
        const spec = BONE_TIMELINES[type];
        if (!spec) r.fail(`bone timeline type ${type} is unknown`);
        const [kind, fields, def] = spec;
        const frameCount = r.count("frame count");
        if (frameCount === 0) r.fail("a timeline has no keys");
        add(kind);
        own[kind] = curveKeys(kind, frameCount, numericValues(fields, def));
      }
    }

    // IK constraint timelines.
    for (let i = 0, n = r.count("ik timeline count"); i < n; i++) {
      const c = ik[r.index(ik.length, "animated ik constraint")];
      const frameCount = r.count("frame count");
      if (frameCount === 0) r.fail("a timeline has no keys");
      add("ik");
      (anim.ik ??= {})[c.name] = curveKeys(
        "ik",
        frameCount,
        () => {
          const [mix, softness] = [r.f32(), r.f32()];
          const out = {};
          if (mix !== 1) out.mix = num(mix);
          if (softness) out.softness = num(softness);
          return [out, [mix, softness]];
        },
        (key) => {
          const bend = r.i8();
          if (bend !== 1 && bend !== -1) r.fail(`an ik key bends ${bend}`);
          if (bend < 0) key.bendPositive = false;
          if (r.bool()) key.compress = true;
          if (r.bool()) key.stretch = true;
        },
      );
    }

    // Transform constraint timelines.
    for (let i = 0, n = r.count("transform timeline count"); i < n; i++) {
      const c = transforms[r.index(transforms.length, "animated transform constraint")];
      const frameCount = r.count("frame count");
      if (frameCount === 0) r.fail("a timeline has no keys");
      add("transform");
      (anim.transform ??= {})[c.name] = curveKeys("transform", frameCount, mixValues(TRANSFORM_MIXES));
    }

    // Path constraint timelines.
    for (let i = 0, n = r.count("path timeline count"); i < n; i++) {
      const c = paths[r.index(paths.length, "animated path constraint")];
      const own = ((anim.path ??= {})[c.name] ??= {});
      for (let j = 0, nn = r.count("timelines of one path constraint"); j < nn; j++) {
        const type = r.u8();
        const frameCount = r.count("frame count");
        if (frameCount === 0) r.fail("a timeline has no keys");
        if (type === 0 || type === 1) {
          const kind = type === 0 ? "position" : "spacing";
          add(`path ${kind}`);
          own[kind] = curveKeys(kind, frameCount, numericValues(["value"], 0));
        } else if (type === 2) {
          add("path mix");
          own.mix = curveKeys("path mix", frameCount, mixValues(PATH_MIXES));
        } else r.fail(`path timeline type ${type} is unknown`);
      }
    }

    // Attachment timelines: deform and sequence keys, per skin, slot and attachment.
    for (let i = 0, n = r.count("attachment timeline skin count"); i < n; i++) {
      const skin = skins[r.index(skins.length, "animated skin")];
      for (let j = 0, nn = r.count("attachment timeline slot count"); j < nn; j++) {
        const slot = slotName("animated attachment slot");
        for (let k = 0, nnn = r.count("attachment timeline count"); k < nnn; k++) {
          const attName = r.refName("an animated attachment");
          const att = skin.attachments[slot]?.[attName];
          if (!att) r.fail(`skin ${skin.name} has no attachment ${attName} in slot ${slot}`);
          const type = r.u8();
          const frameCount = r.count("frame count");
          if (frameCount === 0) r.fail("a timeline has no keys");
          const own = ((((anim.attachments ??= {})[skin.name] ??= {})[slot] ??= {})[attName] ??= {});
          if (type === 0) {
            add("deform");
            own.deform = readDeform(att, frameCount);
          } else if (type === 1) {
            add("sequence");
            own.sequence = readSequenceKeys(frameCount);
          } else r.fail(`attachment timeline type ${type} is unknown`);
        }
      }
    }

    // Draw order keys.
    const drawOrderCount = r.count("draw order count");
    if (drawOrderCount) {
      add("drawOrder");
      anim.drawOrder = Array.from({ length: drawOrderCount }, () => {
        const time = r.f32();
        const key = time ? { time: num(time) } : {};
        const n = r.count("draw order offset count", slots.length);
        if (n) key.offsets = Array.from({ length: n }, () => ({ slot: slotName("draw order slot"), offset: r.varint() }));
        return key;
      });
      stats.keys += drawOrderCount;
    }

    // Event keys.
    const eventCount = r.count("event key count");
    if (eventCount) {
      add("events");
      anim.events = Array.from({ length: eventCount }, () => {
        const time = r.f32();
        const e = eventData[r.index(eventData.length, "event")];
        const key = time ? { time: num(time), name: e.name } : { name: e.name };
        const int = r.zigzag();
        const float = r.f32();
        if (int !== e.int) key.int = int;
        if (float !== e.float) key.float = num(float);
        if (r.bool()) key.string = r.string();
        if (e.audio !== null) {
          const [volume, balance] = [r.f32(), r.f32()];
          if (volume !== e.volume) key.volume = num(volume);
          if (balance !== e.balance) key.balance = num(balance);
        }
        return key;
      });
      stats.keys += eventCount;
    }

    if (hint !== timelines) stats.hintMismatches.push({ animation: name, hint, counted: timelines });
    return anim;
  }

  /** Values a deform key may set: two per vertex, or two per bone weight when weighted. */
  function deformLength(att) {
    if (att.type === "linkedmesh") return Infinity;
    const count = att.type === "mesh" || !att.type ? att.uvs.length / 2 : att.vertexCount;
    const v = att.vertices;
    if (v.length <= count * 2) return v.length;
    let weights = 0;
    for (let i = 0; i < v.length; i += 1 + v[i] * 4) weights += v[i];
    return weights * 2;
  }

  /** Deform keys: the time and curve come before each later key's values. */
  function readDeform(att, frameCount) {
    const limit = deformLength(att);
    const bezierCount = r.count("bezier count");
    const keys = [];
    let beziers = 0;
    let time = r.f32();
    for (let f = 0; ; f++) {
      const key = time ? { time: num(time) } : {};
      const end = r.count("deform length");
      if (end) {
        const start = r.varint();
        if (start < 0 || start + end > limit) r.fail(`a deform key sets values ${start}..${start + end} of ${limit}`);
        if (start) key.offset = start;
        key.vertices = r.floats(end);
      }
      keys.push(key);
      if (f === frameCount - 1) break;
      time = r.f32();
      beziers += curve(key, [0], [1]);
    }
    if (beziers !== bezierCount) r.fail(`deform timeline declares ${bezierCount} bezier curve(s) but has ${beziers}`);
    stats.keys += keys.length;
    return keys;
  }

  function readSequenceKeys(frameCount) {
    stats.keys += frameCount;
    return Array.from({ length: frameCount }, () => {
      const time = r.f32();
      const modeAndIndex = r.i32();
      const delay = r.f32();
      const mode = ENUMS.sequenceMode[modeAndIndex & 0xf];
      if (!mode) r.fail(`sequence mode ${modeAndIndex & 0xf} is unknown`);
      const key = time ? { time: num(time) } : {};
      if (mode !== "hold") key.mode = mode;
      if (modeAndIndex >> 4) key.index = modeAndIndex >> 4;
      if (delay) key.delay = num(delay);
      return key;
    });
  }

  // Animations.
  r.where = "animations";
  const animations = {};
  for (let i = 0, n = r.count("animation count"); i < n; i++) {
    r.where = `animation ${i}`;
    const name = r.name("an animation");
    if (Object.hasOwn(animations, name)) r.fail(`animation ${name} appears twice`);
    animations[name] = readAnimation(name);
    stats.animations.push(name);
  }

  if (r.pos !== bytes.length) {
    r.where = "end of file";
    r.fail(`${bytes.length - r.pos} byte(s) are left over`);
  }

  const json = { skeleton, bones, slots };
  if (ik.length) json.ik = ik;
  if (transforms.length) json.transform = transforms;
  if (paths.length) json.path = paths;
  json.skins = skins;
  if (eventData.length) json.events = events;
  json.animations = animations;
  return { json, stats };
}

// CLI: node scripts/rigs/skel41.mjs <file.skel> [out.json]
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [file, out] = process.argv.slice(2);
  if (!file) {
    console.error("usage: node scripts/rigs/skel41.mjs <file.skel> [out.json]");
    process.exit(2);
  }
  const { json, stats } = convertSkel41(readFileSync(file));
  const text = JSON.stringify(json);
  if (out) writeFileSync(out, text);
  console.log(JSON.stringify({ ...stats, jsonBytes: Buffer.byteLength(text) }, null, 2));
}
