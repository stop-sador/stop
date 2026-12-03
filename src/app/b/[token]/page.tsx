import { notFound } from "next/navigation";
import { getManifest } from "@/lib/manifest";
import { HOLD_LABELS } from "@/lib/manifest-core";
import Contents from "./contents";

export const dynamic = "force-dynamic";

const STOP_LOGO = "https://www.shopatstop.com/cdn/shop/files/Shopatstop-Logo_vector_1068x400.svg";

export default async function ScanPage({ params }: { params: Promise<{ token: string }> }) {
  const m = await getManifest((await params).token);
  if (!m) notFound();

  const holds = [
    ...m.ownCartonItems.map((item) => ({ item, where: "On skid" })),
    ...m.stations.flatMap((s) => s.boxes.flatMap((b) => b.items.map((item) => ({ item, where: b.token })))),
  ].filter((h) => h.item.hold);

  return (
    <main className="mx-auto max-w-xl px-4 pb-16">
      <header className="flex items-center justify-between gap-3 py-4">
        <img src={STOP_LOGO} alt="S.T.O.P. Restaurant Supply" className="h-12 w-auto rounded bg-white p-1.5" />
        {m.logoUrl && (
          <img src={m.logoUrl} alt={m.po.customerName} className="h-12 w-auto max-w-[40%] rounded bg-white object-contain p-1.5" />
        )}
      </header>

      <section className="border-l-4 border-red-stop pl-3">
        <p className="text-sm text-gray-400">PO {m.po.poNumber}</p>
        <h1 className="text-xl font-bold">{m.po.customerName}</h1>
        <p className="text-sm text-gray-400">{[m.po.city, m.po.province].filter(Boolean).join(", ")}</p>
        <p className="mt-2 font-mono text-lg">{m.scanned.token}</p>
        <p className="text-sm text-gray-300">
          Skid {m.skid.skidNumber} of {m.skid.skidCount}
          {m.skid.size && ` · ${m.skid.size}`}
          {m.skid.weightLb != null && ` · ~${m.skid.weightLb} lb`}
        </p>
      </section>

      {holds.length > 0 && (
        <section role="alert" className="mt-4 rounded-lg bg-red-stop p-4">
          <h2 className="text-lg font-black">HOLD - DO NOT SEAL</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {holds.map(({ item, where }) => (
              <li key={item.id}>
                <strong>{where}</strong>: {item.sku} — {HOLD_LABELS[item.hold!.reason]}
                {item.hold!.note && ` (${item.hold!.note})`}
              </li>
            ))}
          </ul>
        </section>
      )}

      <Contents manifest={m} />

      {m.activePos.length > 0 && (
        <section className="mt-8 text-sm">
          <h2 className="font-semibold text-gray-300">Active POs for this customer</h2>
          <ul className="mt-1 text-gray-400">
            {m.activePos.map((p) => (
              <li key={p.poNumber}>
                PO {p.poNumber}
                {p.salesOrders.length > 0 && ` · SO ${p.salesOrders.join(", ")}`}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
