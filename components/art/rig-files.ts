/**
 * Downloads a character's rig files: the network side of the animated art. It holds no Rigby2D
 * code, so LiveArt starts these downloads at the same moment as its import() of rig-engine.ts,
 * instead of after it: the player's code and the rig arrive side by side.
 */
import type { LiveFigure, LiveRig } from "@/lib/live-art";

/** One figure's files, downloaded: its skeleton JSON, its atlas text and its decoded pages. */
export interface FigureFiles {
  figure: LiveFigure;
  json: unknown;
  atlasText: string;
  images: HTMLImageElement[];
}

export function checkAborted(signal: AbortSignal) {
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

async function fetchFigure(figure: LiveFigure, signal: AbortSignal): Promise<FigureFiles> {
  const [json, atlasText, images] = await Promise.all([
    fetchOk(figure.json, signal).then((r) => r.json()),
    fetchOk(figure.atlas, signal).then((r) => r.text()),
    Promise.all(figure.pages.map((url) => loadImage(url, signal))),
  ]);
  checkAborted(signal);
  return { figure, json, atlasText, images };
}

/** Every figure's files; aborting `signal` cancels the downloads. */
export function fetchRigFiles(rig: LiveRig, signal: AbortSignal): Promise<FigureFiles[]> {
  return Promise.all(rig.figures.map((f) => fetchFigure(f, signal)));
}
