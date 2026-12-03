// Usage: npm run import -- data/PO-26-214618.json
// Refuses to overwrite an existing PO, so cleared holds are never lost.
import { readFileSync } from "node:fs";
import { PrismaClient, type HoldReason } from "@prisma/client";
import { validateOrder, type ImportItem, type ImportOrder } from "../src/lib/import-core.ts";

const order: ImportOrder = JSON.parse(readFileSync(process.argv[2], "utf8"));
const errors = validateOrder(order);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const line = (i: ImportItem, n: number) => ({
  lineNo: n + 1,
  sku: i.sku,
  description: i.description,
  quantity: i.qty,
  station: i.station ?? null,
  stationCode: i.stationCode,
  sectionNo: i.section,
  mfrPart: i.mfrPart,
  binLocation: i.bin,
  holdReason: (i.hold?.[0] as HoldReason | undefined) ?? null,
  holdNote: i.hold?.[1] ?? null,
});

const db = new PrismaClient();
try {
  await db.pOManifest.create({
    data: {
      poNumber: order.poNumber,
      customerName: order.customerName,
      city: order.city,
      province: order.province,
      salesOrders: order.salesOrders,
      skids: {
        create: order.skids.map((s) => ({
          token: s.token,
          skidNumber: s.skidNumber,
          size: s.size,
          weightLb: s.weightLb,
          ownItems: { create: s.own.map(line) },
          boxes: {
            create: s.boxes.map((b) => ({
              token: b.token,
              boxNumber: b.boxNumber,
              stockSize: b.stockSize,
              station: b.station,
              weightLb: b.weightLb,
              items: { create: b.items.map((i, n) => line({ ...i, station: b.station }, n)) },
            })),
          },
        })),
      },
    },
  });
  console.log(`Imported PO ${order.poNumber}`);
} finally {
  await db.$disconnect();
}
