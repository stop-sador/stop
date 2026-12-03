import { db } from "./db";
import { activeHold, groupByStation, matchLogo, normalizeToken, type Box, type Item, type Manifest } from "./manifest-core";

const lines = { orderBy: { lineNo: "asc" } } as const;
const skidInclude = {
  manifest: { include: { skids: { select: { id: true } } } },
  ownItems: lines,
  boxes: { include: { items: lines } },
} as const;

/** Resolves a skid token or a box token. Returns null if neither exists. */
export async function getManifest(rawToken: string): Promise<Manifest | null> {
  const token = normalizeToken(rawToken);
  if (!token) return null;

  let type: "skid" | "box" = "skid";
  let skid = await db.pOSkid.findUnique({ where: { token }, include: skidInclude });
  if (!skid) {
    const box = await db.stationBox.findUnique({ where: { token }, select: { skidId: true } });
    if (!box) return null;
    type = "box";
    skid = await db.pOSkid.findUnique({ where: { id: box.skidId }, include: skidInclude });
    if (!skid) return null;
  }

  const po = skid.manifest;
  const skus = [...new Set([...skid.ownItems, ...skid.boxes.flatMap((b) => b.items)].map((i) => i.sku))];
  const [products, logos, activePos] = await Promise.all([
    db.shopifyProductCache.findMany({ where: { sku: { in: skus } } }),
    db.customerLogo.findMany(),
    db.pOManifest.findMany({
      where: { customerName: po.customerName, status: { not: "CLOSED" } },
      select: { poNumber: true, salesOrders: true },
      orderBy: { poNumber: "asc" },
    }),
  ]);
  const images = new Map(products.map((p) => [p.sku, p.imageUrl]));

  const toItem = (i: (typeof skid.ownItems)[number]): Item => ({
    id: i.id,
    lineNo: i.lineNo,
    sku: i.sku,
    description: i.description,
    quantity: i.quantity,
    uom: i.uom,
    station: i.station,
    hold: activeHold(i),
    imageUrl: images.get(i.sku) ?? null,
  });

  const ownCartonItems = skid.ownItems.map(toItem);
  const boxes: Box[] = skid.boxes.map((b) => ({
    token: b.token,
    boxNumber: b.boxNumber,
    stockSize: b.stockSize,
    station: b.station,
    weightLb: b.weightLb,
    items: b.items.map(toItem),
  }));

  return {
    scanned: { type, token },
    po: {
      poNumber: po.poNumber,
      customerName: po.customerName,
      city: po.city,
      province: po.province,
      salesOrders: po.salesOrders,
    },
    skid: {
      token: skid.token,
      skidNumber: skid.skidNumber,
      skidCount: po.skids.length,
      size: skid.size,
      weightLb: skid.weightLb,
    },
    logoUrl: matchLogo(po.customerName, logos),
    ownCartonItems,
    stations: groupByStation(boxes),
    activePos,
    holdCount: [...ownCartonItems, ...boxes.flatMap((b) => b.items)].filter((i) => i.hold).length,
  };
}
