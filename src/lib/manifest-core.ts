// Pure logic (no database imports) so it can be tested on its own.

export type HoldReason = "SHORT" | "SUBSTITUTE" | "NOT_ON_PO" | "CONFIRM";

export interface Item {
  id: string;
  lineNo: number;
  sku: string;
  description: string;
  quantity: number;
  uom: string;
  station: string | null;
  hold: { reason: HoldReason; note: string | null } | null;
  imageUrl: string | null;
}

export interface Box {
  token: string;
  boxNumber: number;
  stockSize: string;
  station: string;
  weightLb: number | null;
  items: Item[];
}

export interface Manifest {
  scanned: { type: "skid" | "box"; token: string };
  po: { poNumber: string; customerName: string; city: string | null; province: string | null; salesOrders: string[] };
  skid: { token: string; skidNumber: number; skidCount: number; size: string | null; weightLb: number | null };
  logoUrl: string | null;
  ownCartonItems: Item[];
  stations: { station: string; boxes: Box[] }[];
  activePos: { poNumber: string; salesOrders: string[] }[];
  holdCount: number;
}

export const HOLD_LABELS: Record<HoldReason, string> = {
  SHORT: "Short",
  SUBSTITUTE: "Substitute",
  NOT_ON_PO: "Not on customer PO (CHECK)",
  CONFIRM: "Needs confirmation",
};

export function normalizeToken(raw: string): string | null {
  const t = raw.trim().toUpperCase();
  return /^[A-Z0-9-]{3,40}$/.test(t) ? t : null;
}

export function activeHold(i: { holdReason: HoldReason | null; holdNote: string | null; holdClearedAt: Date | null }) {
  return i.holdReason && !i.holdClearedAt ? { reason: i.holdReason, note: i.holdNote } : null;
}

/** EXACT beats NAME_PREFIX; among prefixes the longest wins. Case-insensitive. */
export function matchLogo(
  customerName: string,
  logos: { matchType: "EXACT" | "NAME_PREFIX"; prefix: string; blobUrl: string }[],
): string | null {
  const name = customerName.trim().toLowerCase();
  const exact = logos.find((l) => l.matchType === "EXACT" && l.prefix.trim().toLowerCase() === name);
  if (exact) return exact.blobUrl;
  const best = logos
    .filter((l) => l.matchType === "NAME_PREFIX" && l.prefix.trim() && name.startsWith(l.prefix.trim().toLowerCase()))
    .sort((a, b) => b.prefix.trim().length - a.prefix.trim().length)[0];
  return best?.blobUrl ?? null;
}

export function groupByStation(boxes: Box[]): Manifest["stations"] {
  const map = new Map<string, Box[]>();
  for (const b of [...boxes].sort((a, c) => a.boxNumber - c.boxNumber)) {
    map.set(b.station, [...(map.get(b.station) ?? []), b]);
  }
  return [...map].sort(([a], [c]) => a.localeCompare(c)).map(([station, list]) => ({ station, boxes: list }));
}

export function matchesSearch(item: Item, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || item.sku.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
}
