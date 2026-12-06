import { SERVER_OPTIONS, type ServerId, type ServerOption } from "./dates";

export const SERVER_KEY = "wuwa-today:server";
export const DEFAULT_SERVER: ServerId = "asia";

const VALID = new Set<string>(SERVER_OPTIONS.map((o) => o.id));

/** Parse a stored server id. Unknown or missing values return null. */
export function parseServerRegion(raw: string | null): ServerId | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  return VALID.has(trimmed) ? (trimmed as ServerId) : null;
}

/**
 * First-visit default from the browser's IANA time zone when the visitor has
 * not picked a server yet. A player's game server is fixed by their account,
 * not their timezone, so any manual choice in storage always overrides this.
 */
export function inferServerRegion(timeZone: string): ServerId {
  if (timeZone.startsWith("America/")) return "america";
  if (timeZone.startsWith("Europe/") || timeZone.startsWith("Africa/")) return "europe";
  return "asia";
}

export function serverOption(id: ServerId): ServerOption {
  return SERVER_OPTIONS.find((o) => o.id === id) ?? SERVER_OPTIONS[2];
}

export function nextServerRegion(id: ServerId): ServerId {
  const idx = SERVER_OPTIONS.findIndex((o) => o.id === id);
  return SERVER_OPTIONS[(idx + 1) % SERVER_OPTIONS.length].id;
}
