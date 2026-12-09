/**
 * Soft secondary motion for a figure's chest area: the animated art's follow-through.
 *
 * The game's formation rigs skin the chest to the same spine bones as the rest of the torso, so
 * in the idle loop it moves exactly as rigidly as the ribcage. This adds a damped spring per soft
 * area (two, one each side) that the torso's own motion drives: as the upper spine bobs and sways
 * in the loop, the soft area lags a little, overshoots and settles. The offset reaches the mesh
 * through Rigby2D's per-vertex deform offsets (Pose.deform), faded smoothly to nothing at each
 * area's radius, so no bone, weight, image or vendored file changes.
 *
 * Which figures get it, and where each area is, comes from data/soft-motion.json (see
 * scripts/rigs/soft-motion.mjs); figures without an entry are left exactly as they were.
 * Pure maths on Rigby2D's skeleton and pose objects, so it runs in tests as in the browser.
 */

/**
 * Where a figure's soft areas are: the setup pose, in the rig's own world units (Y up). Bones and
 * slots are by index, which is safe: an entry is keyed by its rig's content-named file.
 */
export interface SoftSpec {
  /** The bone the areas ride on: the upper spine. Its motion drives the springs. */
  anchor: number;
  /** Bones whose weight lets a vertex move (the spine, what it carries on the chest); others (arms, hair) hold it. */
  bones: number[];
  /** Centre of each soft area. */
  centers: [number, number][];
  /** Each area's radius: the motion fades to nothing there. */
  radius: number;
  /** Slots that never move, though skinned to the spine: arms, hands and hair over the chest. */
  hold?: number[];
}

/** The spring's feel. Tuned by eye on the idle loops (scripts/rigs/soft-motion.mjs prints it). */
export const SOFT = {
  /** Natural frequency, Hz: low enough that the idle loop's slow bob gives a visible follow-through. */
  hz: 1.3,
  /** Damping ratio: under 1, so it overshoots once or twice and settles (in about 1.5 s) instead of stopping dead. */
  damping: 0.24,
  /**
   * How much of the anchor's movement the soft area is left behind by. Above 1 on purpose: the idle
   * loops move the torso so gently (about 1% of the figure's height) that a plain spring lags it by
   * under half a pixel. At 7 the lag is about a quarter of the torso's own travel.
   */
  inertia: 7,
  /** The largest offset, as a fraction of the radius; reached softly (tanh), never as a hard stop. */
  limit: 0.14,
  /** Sideways motion, relative to up and down. */
  sideways: 0.65,
  /** The two sides' frequencies differ by this fraction, so they don't move as one rigid piece. */
  spread: 0.06,
  /** Simulation step, seconds: fixed, so 30 and 60 fps (and slow frames) move the same. */
  step: 1 / 120,
} as const;

// Minimal shapes of the Rigby2D objects used here (vendor/rigby2d/src/core).
type Affine = { a: number; b: number; c: number; d: number; tx: number; ty: number };
type Weight = { bone: number; x: number; y: number; weight: number };
type Mesh = { type: string; name: string; parent?: string; deform?: boolean; weights?: Weight[][]; vertices?: number[] };
type Skeleton = {
  bones: { name: string }[];
  slots: { bone: number; attachments: Mesh[] }[];
  meshSource(slot: number, att: Mesh): Mesh | null;
};
type PoseLike = { world: Affine[]; deform?: Map<string, ArrayLike<number> & { length: number }> };

/** 1 at the centre, 0 at and beyond the radius, smooth at both. */
export function bump(r: number): number {
  if (r >= 1) return 0;
  const s = 1 - r * r;
  return s * s;
}

/** A soft offset, capped smoothly at `max`. */
export function softCap(x: number, y: number, max: number): [number, number] {
  const len = Math.hypot(x, y);
  if (len < 1e-9 || max <= 0) return [0, 0];
  const k = (max * Math.tanh(len / max)) / len;
  return [x * k, y * k];
}

/** One area's damped spring: `o` is how far the soft area sits from where the torso holds it. */
export interface Spring {
  hz: number;
  o: [number, number];
  v: [number, number];
  last: [number, number] | null;
  rest: number;
}

export function spring(hz: number): Spring {
  return { hz, o: [0, 0], v: [0, 0], last: null, rest: 0 };
}

/**
 * Moves a spring on by `dt` seconds, its anchor now at `p` (world units): the spring runs the
 * elapsed time in fixed steps, then the anchor's move over that time is partly left behind
 * (inertia). Taking the move as of now, after the steps, is what keeps 30 and 60 fps alike.
 */
export function stepSpring(s: Spring, p: [number, number], dt: number, radius: number, feel = SOFT): void {
  if (!s.last) {
    s.last = [p[0], p[1]];
    return;
  }
  if (dt > 0) {
    const w = 2 * Math.PI * s.hz;
    const k = w * w;
    const c = 2 * feel.damping * w;
    s.rest = Math.min(s.rest + dt, 0.25); // a long stall catches up a quarter second at most
    // (A hair under a whole step still counts: 1/30 s is four steps, not three and a remainder.)
    while (s.rest >= feel.step * (1 - 1e-6)) {
      s.rest -= feel.step;
      for (let i = 0; i < 2; i++) {
        s.v[i] += (-k * s.o[i] - c * s.v[i]) * feel.step;
        s.o[i] += s.v[i] * feel.step;
      }
    }
  }
  s.o[0] -= (p[0] - s.last[0]) * feel.inertia;
  s.o[1] -= (p[1] - s.last[1]) * feel.inertia;
  s.last[0] = p[0];
  s.last[1] = p[1];
  // A runaway (a huge jump in the loop) can't wind the spring up beyond a few limits.
  const hard = 3 * feel.limit * radius;
  const len = Math.hypot(s.o[0], s.o[1]);
  if (len > hard) {
    s.o[0] *= hard / len;
    s.o[1] *= hard / len;
  }
}

/** The offset a spring gives its area now: sideways damped, capped softly. */
export function springOffset(s: Spring, radius: number, feel = SOFT): [number, number] {
  return softCap(s.o[0] * feel.sideways, s.o[1], feel.limit * radius);
}

interface Target {
  key: string;
  length: number;
  /** Per moved weight entry: its index into the deform array (x; y is next), its bone, and its factor per area. */
  k: Int32Array;
  bone: Int32Array;
  f: Float32Array;
  own: Float32Array;
}

export interface SoftMotion {
  /** Advances the springs by `dt` seconds from the pose's current world transforms. */
  step(pose: PoseLike, dt: number): void;
  /** Writes the current offsets into the pose's mesh deform (call after updateWorld, before drawing). */
  apply(pose: PoseLike): void;
  /** Back to rest: every area where the torso holds it. */
  reset(): void;
  /** How many mesh vertices move (for tests and the check script). */
  readonly vertices: number;
}

const invApply = (m: Affine, x: number, y: number, out: [number, number]) => {
  const det = m.a * m.d - m.b * m.c || 1e-12;
  out[0] = (m.d * x - m.c * y) / det;
  out[1] = (-m.b * x + m.a * y) / det;
};

/**
 * Readies a figure's soft areas on its skeleton, from `setup` (a pose at the setup pose with world
 * transforms computed). Returns null when the spec doesn't fit the rig (a bone is missing) or
 * nothing would move, so a stale entry leaves the figure as it was.
 */
export function createSoftMotion(sk: Skeleton, setup: PoseLike, spec: SoftSpec, feel = SOFT): SoftMotion | null {
  const isBone = (b: number) => Number.isInteger(b) && b >= 0 && b < sk.bones.length;
  const anchor = spec.anchor;
  const allowed = new Set(spec.bones);
  if (!isBone(anchor) || !spec.bones.every(isBone) || !spec.centers.length || !(spec.radius > 0)) return null;
  const R = spec.radius;
  const n = spec.centers.length;
  const am = setup.world[anchor];
  // Each centre in the anchor's own space, so it rides along with the spine.
  const local = spec.centers.map(([x, y]) => {
    const out: [number, number] = [0, 0];
    invApply(am, x - am.tx, y - am.ty, out);
    return out;
  });

  const hold = new Set(spec.hold ?? []);
  const targets: Target[] = [];
  const seen = new Set<string>();
  let moved = 0;
  sk.slots.forEach((slot, si) => {
    if (hold.has(si)) return;
    for (const att of slot.attachments ?? []) {
      if (att.type !== "mesh" && att.type !== "linkedmesh") continue;
      const source = sk.meshSource(si, att);
      if (!source) continue;
      const key = `${si}/${att.type === "linkedmesh" && att.deform ? att.parent : att.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const ks: number[] = [];
      const bones: number[] = [];
      const fs: number[] = [];
      let length = 0;
      const take = (x: number, y: number, frac: number, entries: [number, number][]) => {
        if (frac <= 0) return;
        const f = spec.centers.map(([cx, cy]) => bump(Math.hypot(x - cx, y - cy) / R));
        if (Math.max(...f) < 0.004) return;
        // Where two areas overlap, a vertex follows a blend of their springs, never their sum.
        const sum = f.reduce((a, b) => a + b, 0);
        for (let j = 0; j < f.length; j++) f[j] *= frac / Math.max(1, sum);
        moved++;
        for (const [k, b] of entries) {
          ks.push(k);
          bones.push(b);
          fs.push(...f);
        }
      };
      if (source.weights) {
        let k = 0;
        for (const v of source.weights) {
          let x = 0;
          let y = 0;
          let frac = 0;
          const entries: [number, number][] = [];
          for (const w of v) {
            const m = setup.world[w.bone];
            x += (m.a * w.x + m.c * w.y + m.tx) * w.weight;
            y += (m.b * w.x + m.d * w.y + m.ty) * w.weight;
            if (allowed.has(w.bone)) frac += w.weight;
            entries.push([k, w.bone]);
            k += 2;
          }
          take(x, y, Math.min(1, frac), entries);
        }
        length = k;
      } else if (source.vertices) {
        const b = slot.bone;
        const m = setup.world[b];
        const verts = source.vertices;
        for (let i = 0; i + 1 < verts.length; i += 2) {
          take(m.a * verts[i] + m.c * verts[i + 1] + m.tx, m.b * verts[i] + m.d * verts[i + 1] + m.ty, allowed.has(b) ? 1 : 0, [[i, b]]);
        }
        length = verts.length;
      }
      if (ks.length) {
        targets.push({ key, length, k: Int32Array.from(ks), bone: Int32Array.from(bones), f: Float32Array.from(fs), own: new Float32Array(length) });
      }
    }
  });
  if (!targets.length) return null;

  const springs = spec.centers.map((_, j) => spring(feel.hz * (1 + feel.spread * (n > 1 ? (j / (n - 1)) * 2 - 1 : 0))));
  const at: [number, number] = [0, 0];
  const d: [number, number] = [0, 0];
  const offsets = spec.centers.map((): [number, number] => [0, 0]);

  return {
    vertices: moved,
    step(pose, dt) {
      const m = pose.world[anchor];
      for (let j = 0; j < n; j++) {
        const [lx, ly] = local[j];
        at[0] = m.a * lx + m.c * ly + m.tx;
        at[1] = m.b * lx + m.d * ly + m.ty;
        stepSpring(springs[j], at, dt, R, feel);
      }
    },
    apply(pose) {
      let any = false;
      for (let j = 0; j < n; j++) {
        offsets[j] = springOffset(springs[j], R, feel);
        if (offsets[j][0] !== 0 || offsets[j][1] !== 0) any = true;
      }
      const deform = pose.deform;
      if (!any || !deform) return;
      for (const t of targets) {
        const own = t.own;
        for (let e = 0; e < t.k.length; e++) {
          let x = 0;
          let y = 0;
          for (let j = 0; j < n; j++) {
            const f = t.f[e * n + j];
            x += offsets[j][0] * f;
            y += offsets[j][1] * f;
          }
          // An offset in the bone's own space moves the vertex by (x, y) in world space whatever
          // its weights, since a vertex's weights add up to 1.
          invApply(pose.world[t.bone[e]], x, y, d);
          own[t.k[e]] = d[0];
          own[t.k[e] + 1] = d[1];
        }
        const prev = deform.get(t.key);
        if (prev && prev.length === t.length) {
          // On top of the rig's own deform, at its precision: vertices this leaves alone stay exact.
          const sum = Float64Array.from(prev);
          for (let i = 0; i < t.length; i++) sum[i] += own[i];
          deform.set(t.key, sum);
        } else {
          deform.set(t.key, own);
        }
      }
    },
    reset() {
      for (const s of springs) Object.assign(s, spring(s.hz));
    },
  };
}
