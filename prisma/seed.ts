// SAMPLE DATA for trying the scan page. SKUs, lines and quantities are made up.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  await db.pOManifest.deleteMany({ where: { poNumber: "SAMPLE-214618" } });
  await db.pOManifest.create({
    data: {
      poNumber: "SAMPLE-214618",
      customerName: "A&W Restaurant #3010",
      city: "Swan River",
      province: "MB",
      salesOrders: ["74043", "74045"],
      skids: {
        create: {
          token: "SAMPLE-SKID1",
          skidNumber: 1,
          size: "48x40",
          weightLb: 188,
          ownItems: {
            create: [{ lineNo: 1, sku: "SAMPLE-BASKET", description: "Sample basket case", quantity: 2, uom: "CS" }],
          },
          boxes: {
            create: [
              {
                token: "SAMPLE-B01",
                boxNumber: 1,
                stockSize: "S-13300",
                station: "KETCHUP",
                weightLb: 22,
                items: { create: [{ lineNo: 1, sku: "SAMPLE-PUMP", description: "Sample condiment pump", quantity: 4 }] },
              },
              {
                token: "SAMPLE-B02",
                boxNumber: 2,
                stockSize: "S-21031",
                station: "BURGER PREP",
                weightLb: 31,
                items: {
                  create: [{ lineNo: 1, sku: "SAMPLE-TURNER", description: "Sample turner", quantity: 6, holdReason: "SHORT", holdNote: "Sample hold" }],
                },
              },
            ],
          },
        },
      },
    },
  });
}

main().finally(() => db.$disconnect());
