/**
 * still-check.js — how closely a character's still picture matches its animation's first frame,
 * measured in the real page.
 *
 * Use: open a page with the character's animated art and `?art=check,nomip` (the animation stays
 * on its setup pose over the picture; nomip: no mipmaps, so the GPU samples the textures as
 * directly as it can), then paste this whole file into the browser console. It returns (and logs)
 * the numbers below, in 0..255 colour levels.
 *
 * It reads the animation's own pixels from WebGL right after a frame is drawn (premultiplied, as
 * drawn), draws the picture the page shows (its chosen srcset file, at its place) into a canvas of
 * the same size, premultiplies it, blurs both by one pixel so anti-aliasing doesn't count, and
 * compares them where either has colour:
 *   mean      all four channels, every pixel where either is visible
 *   solid     colour only, where both are nearly opaque: a colour or blend shift
 *   edge      all channels where the animation is part-clear (alpha 10% to 90%): halos and fringes
 *   edgeBias  the picture's colour minus the animation's in that band: below 0, a dark fringe
 *   p99       the 99th percentile of each pixel's largest channel gap
 * The pass bar for a picture drawn from its rig (make-stills.mjs, set by Tom 2026-12-09): every
 * number no worse than the best of the live characters, whose pictures are the wiki's (mean 2.79,
 * solid 2.61, edge 9.49, |edgeBias| 0.99, p99 30.67). The GPU itself shimmers by a level or two,
 * so the stricter "mean at most 1" applies to the drawing code against a GPU frame read at the
 * canvas's exact size, not to this page check.
 */
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let box = null;
  for (let i = 0; i < 150 && !box; i++) {
    box = document.querySelector('[data-live="check"]');
    if (!box) await wait(100);
  }
  if (!box) throw new Error('no animated art in check mode: open the page with ?art=check,nomip and scroll it into view');
  const cv = box.querySelector("canvas");
  const img = box.querySelector("img");
  if (!cv || !img) throw new Error("the art box has no canvas or no picture");
  await img.decode();
  const gl = cv.getContext("webgl");

  // The animation, read in the frame that drew it (the buffer is cleared once shown).
  const W = cv.width;
  const H = cv.height;
  const live = await new Promise((resolve) => {
    const raf = window.requestAnimationFrame;
    const drawElements = gl.drawElements;
    let drew = 0;
    gl.drawElements = function (...a) {
      drew++;
      return drawElements.apply(this, a);
    };
    window.requestAnimationFrame = (cb) =>
      raf.call(window, (t) => {
        drew = 0;
        cb(t);
        if (!drew) return;
        const px = new Uint8Array(W * H * 4);
        gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
        window.requestAnimationFrame = raf;
        gl.drawElements = drawElements;
        resolve(px);
      });
  });

  // The picture where the page shows it, in the canvas's pixels.
  const c = new OffscreenCanvas(W, H);
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  const cr = cv.getBoundingClientRect();
  const ir = img.getBoundingClientRect();
  const fit = getComputedStyle(img).objectFit;
  let [x, y, w, h] = [ir.left, ir.top, ir.width, ir.height];
  if (fit === "contain" || fit === "cover") {
    const k = (fit === "contain" ? Math.min : Math.max)(ir.width / img.naturalWidth, ir.height / img.naturalHeight);
    const [ox, oy] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    w = img.naturalWidth * k;
    h = img.naturalHeight * k;
    x = ir.left + (ir.width - w) * (isNaN(ox) ? 0.5 : ox);
    y = ir.top + (ir.height - h) * (isNaN(oy) ? 0.5 : oy);
  }
  const sx = W / cr.width;
  const sy = H / cr.height;
  ctx.drawImage(img, (x - cr.left) * sx, (y - cr.top) * sy, w * sx, h * sy);
  const still = ctx.getImageData(0, 0, W, H).data;

  // Both premultiplied, 0..255, top row first; then a 3x3 box blur.
  const A = new Float32Array(W * H * 4);
  const B = new Float32Array(W * H * 4);
  for (let yy = 0; yy < H; yy++) {
    for (let xx = 0; xx < W; xx++) {
      const i = (yy * W + xx) * 4;
      const j = ((H - 1 - yy) * W + xx) * 4; // readPixels starts at the bottom row
      for (let k = 0; k < 4; k++) A[i + k] = live[j + k];
      const a = still[i + 3] / 255;
      for (let k = 0; k < 3; k++) B[i + k] = still[i + k] * a;
      B[i + 3] = still[i + 3];
    }
  }
  const blur = (src) => {
    const tmp = new Float32Array(src.length);
    const out = new Float32Array(src.length);
    for (let yy = 0; yy < H; yy++)
      for (let xx = 0; xx < W; xx++)
        for (let k = 0; k < 4; k++) {
          let s = 0;
          for (let d = -1; d <= 1; d++) s += src[(yy * W + Math.min(W - 1, Math.max(0, xx + d))) * 4 + k];
          tmp[(yy * W + xx) * 4 + k] = s / 3;
        }
    for (let yy = 0; yy < H; yy++)
      for (let xx = 0; xx < W; xx++)
        for (let k = 0; k < 4; k++) {
          let s = 0;
          for (let d = -1; d <= 1; d++) s += tmp[(Math.min(H - 1, Math.max(0, yy + d)) * W + xx) * 4 + k];
          out[(yy * W + xx) * 4 + k] = s / 3;
        }
    return out;
  };
  const a = blur(A);
  const b = blur(B);

  let n = 0, sum = 0, ns = 0, solid = 0, ne = 0, edge = 0, bias = 0;
  const worst = [];
  for (let i = 0; i < a.length; i += 4) {
    const aa = a[i + 3];
    const ba = b[i + 3];
    if (Math.max(aa, ba) <= 2) continue;
    let s = 0, m = 0;
    for (let k = 0; k < 4; k++) {
      const d = Math.abs(a[i + k] - b[i + k]);
      s += d;
      m = Math.max(m, d);
    }
    n++;
    sum += s / 4;
    worst.push(m);
    if (aa >= 242 && ba >= 242) {
      ns++;
      solid += (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3;
    }
    if (aa > 25.5 && aa < 229.5) {
      ne++;
      edge += s / 4;
      bias += (b[i] - a[i] + b[i + 1] - a[i + 1] + b[i + 2] - a[i + 2]) / 3;
    }
  }
  worst.sort((p, q) => p - q);
  const r2 = (v) => Math.round(v * 100) / 100;
  const result = {
    page: location.pathname,
    src: img.currentSrc.replace(location.origin, ""),
    canvas: `${W}x${H}`,
    pixels: n,
    mean: r2(sum / n),
    solid: r2(solid / ns),
    edge: r2(edge / ne),
    edgeBias: r2(bias / ne),
    p99: r2(worst[Math.floor(worst.length * 0.99)]),
  };
  console.log("[still-check]", JSON.stringify(result));
  return result;
})();
