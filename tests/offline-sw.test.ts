import fs from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { ASSETS_CACHE, IMAGES_CACHE, PAGES_CACHE, SHELL_CACHE } from "@/lib/offline";

/* Improvement #10, offline (Tom, Dec 2026: "pages you've visited"): the
   service worker in public/sw.js saves each page you open and serves the
   saved copy with no signal; a page you never opened gets /offline. It's
   plain JS (the browser loads it as is), so these tests run it in a VM
   with a fake network and fake caches. */

const ORIGIN = "https://wuwa-today.vercel.app";
const src = fs.readFileSync("public/sw.js", "utf8");

type FakeReq = { url: string; method: string; mode: string; headers: Headers };
const req = (path: string, over: Partial<FakeReq> = {}): FakeReq => ({
  url: path.startsWith("http") ? path : ORIGIN + path,
  method: "GET",
  mode: "no-cors",
  headers: new Headers(),
  ...over,
});
const nav = (path: string) => req(path, { mode: "navigate" });

function load(pages: Record<string, string> = {}, customFetch?: (url: URL) => Response | Promise<Response>) {
  const handlers: Record<string, (e: unknown) => void> = {};
  const net = { online: true, hits: [] as string[] };
  const stores = new Map<string, Map<string, Response>>();
  const keyOf = (r: string | { url: string }) => (typeof r === "string" ? new URL(r, ORIGIN).href : r.url);
  const store = (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name)!;
    return {
      put: async (r: string | { url: string }, res: Response) => {
        m.delete(keyOf(r));
        m.set(keyOf(r), res);
      },
      match: async (r: string | { url: string }) => m.get(keyOf(r))?.clone(),
      keys: async () => [...m.keys()].map((url) => ({ url })),
      delete: async (r: string | { url: string }) => m.delete(keyOf(r)),
    };
  };
  const caches = {
    open: async (name: string) => store(name),
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (r: string | { url: string }) => {
      for (const m of stores.values()) if (m.has(keyOf(r))) return m.get(keyOf(r))!.clone();
      return undefined;
    },
  };
  const fetch = async (r: string | FakeReq) => {
    const url = new URL(typeof r === "string" ? r : r.url, ORIGIN);
    net.hits.push(url.pathname);
    if (!net.online) throw new TypeError("Failed to fetch");
    if (customFetch) return customFetch(url);
    const body = pages[url.pathname];
    return body === undefined ? new Response("missing", { status: 404 }) : new Response(body, { status: 200 });
  };
  const self = {
    location: { origin: ORIGIN },
    addEventListener: (type: string, fn: (e: unknown) => void) => {
      handlers[type] = fn;
    },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  };
  vm.runInNewContext(src, { self, caches, fetch, URL, Response, Promise, console });

  const life = async (type: "install" | "activate") => {
    let p: Promise<unknown> = Promise.resolve();
    handlers[type]({ waitUntil: (x: Promise<unknown>) => (p = x) });
    await p;
  };
  /** The response, or null when the worker leaves the request to the browser. */
  const get = async (r: FakeReq): Promise<Response | null> => {
    let p: Promise<Response> | null = null;
    handlers.fetch({ request: r, respondWith: (x: Promise<Response>) => (p = x) });
    return p ? await p : null;
  };
  const cached = (name: string) => [...(stores.get(name)?.keys() ?? [])].map((u) => new URL(u).pathname);
  return { net, stores, life, get, cached, caches };
}

const OFFLINE_HTML = '<link rel="stylesheet" href="/_next/static/css/a.css"><script src="/_next/static/chunks/b.js" async></script><img src="/icons/icon-192.png">';

describe("installing", () => {
  it("saves /offline and the scripts and styles it needs, in a cache nothing trims", async () => {
    const sw = load({ "/offline": OFFLINE_HTML, "/_next/static/css/a.css": "css", "/_next/static/chunks/b.js": "js" });
    await sw.life("install");
    expect(sw.cached(SHELL_CACHE).sort()).toEqual(["/_next/static/chunks/b.js", "/_next/static/css/a.css", "/offline"]);
  });
});

describe("activating", () => {
  it("drops caches from an older worker and keeps its own", async () => {
    const sw = load();
    await (await sw.caches.open("pages-v0")).put("/x", new Response("old"));
    await (await sw.caches.open(PAGES_CACHE)).put("/y", new Response("new"));
    await sw.life("activate");
    expect([...sw.stores.keys()]).toEqual([PAGES_CACHE]);
  });
});

describe("pages", () => {
  it("come from the network when online, and each is saved by its path", async () => {
    const sw = load({ "/news": "news page" });
    const res = await sw.get(nav("/news?from=menu#latest"));
    expect(await res!.text()).toBe("news page");
    expect(sw.cached(PAGES_CACHE)).toEqual(["/news"]);
  });

  it("come from the saved copy with no signal", async () => {
    const sw = load({ "/news": "news page" });
    await sw.get(nav("/news"));
    sw.net.online = false;
    expect(await (await sw.get(nav("/news")))!.text()).toBe("news page");
  });

  it("you never opened show /offline with no signal", async () => {
    const sw = load({ "/offline": OFFLINE_HTML });
    await sw.life("install");
    sw.net.online = false;
    expect(await (await sw.get(nav("/banners")))!.text()).toBe(OFFLINE_HTML);
  });

  it("that don't exist aren't saved", async () => {
    const sw = load();
    expect((await sw.get(nav("/nope")))!.status).toBe(404);
    expect(sw.cached(PAGES_CACHE)).toEqual([]);
  });

  it("never caches redirected or non-basic responses", async () => {
    const fakeRes = (over: Record<string, unknown>) => {
      const base = new Response("body", { status: 200 });
      return Object.create(base, {
        ok: { value: true },
        status: { value: 200 },
        redirected: { value: false, ...("redirected" in over ? { value: over.redirected } : {}) },
        type: { value: "basic", ...("type" in over ? { value: over.type } : {}) },
        clone: { value: () => base.clone() },
        text: { value: () => base.text() },
      }) as Response;
    };
    const sw = load({}, (url) => {
      if (url.pathname === "/redirected") return fakeRes({ redirected: true });
      if (url.pathname === "/_next/static/chunks/opaque.js") return fakeRes({ type: "opaque" });
      if (url.pathname === "/search-index.json") return fakeRes({ type: "cors" });
      return new Response("ok", { status: 200 });
    });
    await sw.get(nav("/redirected"));
    await sw.get(req("/_next/static/chunks/opaque.js"));
    await sw.get(req("/search-index.json"));
    expect(sw.cached(PAGES_CACHE)).toEqual([]);
    expect(sw.cached(ASSETS_CACHE)).toEqual([]);
  });
});

describe("files", () => {
  it("serves built scripts from the cache once fetched (their names change each build)", async () => {
    const sw = load({ "/_next/static/chunks/c.js": "js" });
    await sw.get(req("/_next/static/chunks/c.js"));
    sw.net.online = false;
    expect(await (await sw.get(req("/_next/static/chunks/c.js")))!.text()).toBe("js");
  });

  it("serves pictures from the cache first and keeps the newest 150", async () => {
    const pics = Object.fromEntries(Array.from({ length: 151 }, (_, i) => [`/images/p${i}.webp`, `pic ${i}`]));
    const sw = load(pics);
    for (let i = 0; i < 151; i++) await sw.get(req(`/images/p${i}.webp`));
    const kept = sw.cached(IMAGES_CACHE);
    expect(kept).toHaveLength(150);
    expect(kept).not.toContain("/images/p0.webp");
    const before = sw.net.hits.length;
    await sw.get(req("/images/p150.webp"));
    expect(sw.net.hits.length).toBe(before);
  });

  it("fetches the search index fresh, falling back to the saved one", async () => {
    const sw = load({ "/search-index.json": "[1]" });
    await sw.get(req("/search-index.json"));
    expect(sw.cached(ASSETS_CACHE)).toContain("/search-index.json");
    sw.net.online = false;
    expect(await (await sw.get(req("/search-index.json")))!.text()).toBe("[1]");
  });
});

describe("what it leaves alone", () => {
  it("Next.js page data, other sites, and anything but GET", async () => {
    const sw = load();
    expect(await sw.get(req("/news.txt?_rsc=abc"))).toBeNull();
    expect(await sw.get(req("/news", { headers: new Headers({ RSC: "1" }) }))).toBeNull();
    expect(await sw.get(req("https://www.youtube.com/watch?v=x"))).toBeNull();
    expect(await sw.get(req("/news", { method: "POST", mode: "navigate" }))).toBeNull();
  });
});

describe("the cache names", () => {
  it("match lib/offline, which the offline page reads", () => {
    for (const name of [SHELL_CACHE, PAGES_CACHE, ASSETS_CACHE, IMAGES_CACHE]) expect(src).toContain(`"${name}"`);
  });
});
