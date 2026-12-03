// Validates an order file before anything is written to the database.
export interface ImportItem {
  qty: number; section: number; stationCode: string; sku: string; mfrPart: string;
  description: string; bin: string | null; station?: string; hold?: [string, string];
}
export interface ImportOrder {
  poNumber: string; customerName: string; city?: string; province?: string; salesOrders: string[];
  skids: {
    token: string; skidNumber: number; size?: string; weightLb?: number; own: ImportItem[];
    boxes: { token: string; boxNumber: number; stockSize: string; station: string; weightLb?: number; items: ImportItem[] }[];
  }[];
}

const SIZES = ["S-13300", "S-21031", "S-25347", "S-19871"];
const HOLDS = ["SHORT", "SUBSTITUTE", "NOT_ON_PO", "CONFIRM"];

export function validateOrder(o: ImportOrder): string[] {
  const errors: string[] = [];
  const tokens = new Set<string>();
  const token = (t: string) => {
    if (!/^[A-Z0-9-]{3,40}$/.test(t) || tokens.has(t)) errors.push(`bad or duplicate token ${t}`);
    tokens.add(t);
  };
  const items = (where: string, list: ImportItem[]) => {
    for (const i of list) {
      if (!i.sku || !i.description || !Number.isInteger(i.qty) || i.qty < 1) errors.push(`${where}: incomplete line ${i.sku}`);
      if (i.hold && !HOLDS.includes(i.hold[0])) errors.push(`${where}: unknown hold ${i.hold[0]}`);
    }
  };
  if (!o.poNumber || !o.customerName || !o.skids?.length) return ["missing PO number, customer or skids"];
  for (const s of o.skids) {
    token(s.token);
    items(s.token, s.own);
    for (const b of s.boxes) {
      token(b.token);
      if (!b.station) errors.push(`${b.token}: no station`);
      if (!SIZES.includes(b.stockSize)) errors.push(`${b.token}: unknown carton ${b.stockSize}`);
      if ((b.weightLb ?? 0) > 40) errors.push(`${b.token}: over 40 lb`);
      if (!b.items.length) errors.push(`${b.token}: empty box`);
      items(b.token, b.items);
    }
  }
  return errors;
}
