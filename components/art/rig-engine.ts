/**
 * Plays a character's animated art on a canvas: the WebGL side of components/art/LiveArt.tsx.
 *
 * This is the only site module that imports the vendored Rigby2D runtime (vendor/rigby2d, MIT),
 * and LiveArt loads it with a dynamic import() only when an animation is about to start, so
 * neither is ever in a page's first download. Rigby2D's files stay unmodified
 * (vendor/rigby2d/SOURCE.md): what this site needs on top of them lives here.
 */
import { parseAtlas } from "../../vendor/rigby2d/src/core/atlas.js";
import { atlasLookup, geometryCache } from "../../vendor/rigby2d/src/core/draw.js";
import { readSkeletonJson } from "../../vendor/rigby2d/src/core/interop.js";
import { Pose } from "../../vendor/rigby2d/src/core/pose.js";
import { WebGLRenderer } from "../../vendor/rigby2d/src/webgl/renderer.js";
import { bufferSize, projection, type LiveFigure, type LiveRig } from "@/lib/live-art";
import { createSoftMotion } from "./soft-motion";

/**
 * The canvas first shows the rig's setup pose, which is the still picture's pose, so it can fade
 * in over the still without a seam. It holds that pose while it fades in (LiveArt's FADE_MS),
 * then eases into the idle loop.
 */
const HOLD_S = 0.35;
const EASE_S = 1.2;
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export interface RigOptions {
  /** Cancels loading. */
  signal: AbortSignal;
  /** Frame cap: 60 or 30. */
  fps: number;
  /** Mipmapped textures: smoother when the art is drawn smaller than its texture, as on phones. */
  mipmaps: boolean;
  /** Stay on the setup pose, to check the rig's alignment with the still picture. */
  freeze: boolean;
  /** The chest area's soft secondary motion, for figures that have it (off: ?art=nosoft). */
  soft: boolean;
  /** The first frame is on the canvas: time to show it. */
  onFirstFrame: () => void;
  /** The GPU dropped the context: go back to the still picture. */
  onLost: () => void;
}

export interface RigPlayer {
  /** Starts or resumes the loop where it stopped. */
  play(): void;
  /** Stops the loop; the last frame stays on the canvas. */
  pause(): void;
  /** Matches the drawing buffer to the canvas's CSS size. */
  resize(): void;
  /** Frees the textures and the GPU context. */
  dispose(): void;
}

/** A texture as Rigby2D's renderer takes it (what its createTexture returns). */
type Texture = { texture: WebGLTexture; width: number; height: number; pma: boolean };

function checkAborted(signal: AbortSignal) {
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
}

async function fetchOk(url: string, signal: AbortSignal): Promise<Response> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

/** Downloads and decodes an image; aborting cancels the download. */
async function loadImage(url: string, signal: AbortSignal): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = "async";
  const cancel = () => img.removeAttribute("src");
  signal.addEventListener("abort", cancel, { once: true });
  try {
    img.src = url;
    await img.decode();
  } finally {
    signal.removeEventListener("abort", cancel);
  }
  checkAborted(signal);
  return img;
}

/**
 * Uploads an atlas page premultiplied: filtering premultiplied texels is what keeps a see-through
 * edge from picking up a dark or light fringe on the page's colour. Rigby2D's own createTexture
 * uploads straight alpha, so the page is uploaded here and handed to its renderer in the shape
 * that createTexture returns.
 */
function uploadPage(gl: WebGLRenderingContext, image: HTMLImageElement, mipmaps: boolean): Texture {
  const texture = gl.createTexture();
  if (!texture) throw new Error("no texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const pow2 = (n: number) => n > 0 && (n & (n - 1)) === 0;
  const mip = mipmaps && pow2(width) && pow2(height);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { texture, width, height, pma: true };
}

/** A figure's files, downloaded and read. */
async function loadFigure(figure: LiveFigure, signal: AbortSignal) {
  const [json, atlasText, images] = await Promise.all([
    fetchOk(figure.json, signal).then((r) => r.json()),
    fetchOk(figure.atlas, signal).then((r) => r.text()),
    Promise.all(figure.pages.map((url) => loadImage(url, signal))),
  ]);
  checkAborted(signal);
  // scripts/make-rigs.mjs only ships rigs that Rigby2D reads without a warning.
  const { skeleton: sk, warnings } = readSkeletonJson(json, "rig");
  if (warnings.length) throw new Error(`Rigby2D: ${warnings[0]}`);
  const anim = sk.animations.find((a) => a.name === figure.anim);
  if (!anim || !(anim.duration > 0)) throw new Error(`the rig has no "${figure.anim}" loop`);
  const atlas = parseAtlas(atlasText);
  const byFile = new Map(figure.pages.map((url, i) => [url.slice(url.lastIndexOf("/") + 1), images[i]]));
  return { figure, sk, anim, atlas, byFile };
}

/**
 * Loads a character's figures and readies them on `canvas` (one WebGL context for all of them).
 * Throws (and holds no GPU context) if anything fails.
 */
export async function createRigPlayer(canvas: HTMLCanvasElement, rig: LiveRig, opts: RigOptions): Promise<RigPlayer> {
  const { signal } = opts;
  const loaded = await Promise.all(rig.figures.map((f) => loadFigure(f, signal)));

  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    // A software-rendered context would burn the CPU: keep the still picture instead.
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) throw new Error("no WebGL");
  const textures: Texture[] = [];
  let renderer: WebGLRenderer | null = null;
  const release = () => {
    if (gl.isContextLost()) return;
    for (const t of textures) gl.deleteTexture(t.texture);
    renderer?.dispose();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  let lookups: ReturnType<typeof atlasLookup>[];
  try {
    renderer = new WebGLRenderer(gl);
    lookups = loaded.map(({ atlas, byFile }) => {
      const pages = new Map<string, Texture>();
      for (const page of atlas.pages) {
        const image = byFile.get(page.name);
        if (!image) throw new Error(`atlas page ${page.name} is not among the rig's files`);
        const texture = uploadPage(gl, image, opts.mipmaps);
        textures.push(texture);
        pages.set(page.name, texture);
      }
      return atlasLookup(atlas, (page: { name: string }) => pages.get(page.name) ?? null);
    });
  } catch (e) {
    release();
    throw e;
  }
  const draws = renderer;

  // Each figure keeps its own pose and place in its own loop.
  const figures = loaded.map(({ figure, sk, anim }, i) => ({
    sk,
    anim,
    // At rest on the setup pose, so the first frame still matches the still picture exactly.
    soft: figure.soft && opts.soft && !opts.freeze ? createSoftMotion(sk, new Pose(sk), figure.soft) : null,
    lookup: lookups[i],
    pose: new Pose(sk),
    cache: geometryCache(),
    matrix: projection(figure.place, rig.bleed),
    clock: 0, // seconds into the loop
  }));
  const interval = 1000 / opts.fps;
  let raf = 0;
  let played = 0; // seconds drawn so far, for the ease-in
  let prev = -1; // when the last frame was drawn; -1 = none since play()
  let due = 0; // the earliest time the next frame may be drawn
  let shown = false;
  let lost = false;
  let disposed = false;

  /** Draws a frame; `dt` (seconds since the last) moves the soft motion on. */
  const draw = (dt = 0) => {
    const mix = opts.freeze ? 0 : smooth((played - HOLD_S) / EASE_S);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const f of figures) {
      f.pose.reset(f.sk);
      if (mix > 0) f.pose.apply(f.sk, f.anim, f.clock, mix);
      f.pose.updateWorld(f.sk);
      if (f.soft) {
        f.soft.step(f.pose, dt);
        f.soft.apply(f.pose);
      }
      draws.beginMatrix(f.matrix);
      draws.drawSkeleton(f.sk, f.pose, f.lookup, { cache: f.cache });
      draws.end();
    }
    if (!shown) {
      shown = true;
      opts.onFirstFrame();
    }
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now < due - 1) return;
    // Frame cap without drift: draws keep to the cap on average, and a long stall doesn't bunch them.
    due = (now - due > interval ? now : due) + interval;
    let dt = 0;
    if (prev >= 0) {
      dt = Math.min(now - prev, 100) / 1000;
      played += dt;
      for (const f of figures) f.clock = (f.clock + dt) % f.anim.duration;
    }
    prev = now;
    draw(dt);
  };

  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const onLost = () => {
    if (lost || disposed) return;
    lost = true;
    pause();
    opts.onLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const player: RigPlayer = {
    play() {
      if (raf || lost || disposed) return;
      prev = -1;
      due = 0;
      raf = requestAnimationFrame(frame);
    },
    pause,
    resize() {
      if (lost || disposed) return;
      const size = bufferSize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio || 1);
      if (size.width === canvas.width && size.height === canvas.height) return;
      canvas.width = size.width;
      canvas.height = size.height;
      // A new size clears the canvas: repaint it now if the loop is paused.
      if (!raf && shown) draw();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      pause();
      canvas.removeEventListener("webglcontextlost", onLost);
      release();
    },
  };
  player.resize();
  return player;
}
