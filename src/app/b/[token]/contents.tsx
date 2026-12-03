"use client";

import { useState } from "react";
import { HOLD_LABELS, matchesSearch, type Item, type Manifest } from "@/lib/manifest-core";

const ON_SKID = "__ON_SKID__";

export default function Contents({ manifest: m }: { manifest: Manifest }) {
  const allBoxes = m.stations.flatMap((s) => s.boxes);
  const scannedBox = allBoxes.find((b) => b.token === m.scanned.token);
  // A box scan opens on that box; a skid scan opens on OWN CARTON when there is any.
  const first = scannedBox?.station ?? (m.ownCartonItems.length ? ON_SKID : m.stations[0]?.station ?? ON_SKID);

  const [station, setStation] = useState(first);
  const [boxToken, setBoxToken] = useState(scannedBox?.token ?? "");
  const [query, setQuery] = useState("");

  const boxes = m.stations.find((s) => s.station === station)?.boxes ?? [];
  const box = boxes.find((b) => b.token === boxToken) ?? boxes[0];

  const searching = query.trim() !== "";
  const results = [
    { title: "OWN CARTON - ON SKID", items: m.ownCartonItems },
    ...allBoxes.map((b) => ({ title: `${b.token} · ${b.station}`, items: b.items })),
  ]
    .map((g) => ({ ...g, items: g.items.filter((i) => matchesSearch(i, query)) }))
    .filter((g) => g.items.length > 0);

  const tab = (on: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-red-stop" : "bg-white/10 text-gray-300"}`;
  const held = (items: Item[]) => items.some((i) => i.hold);

  return (
    <div className="mt-5">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search SKU or description"
        aria-label="Search SKU or description"
        className="w-full rounded-lg bg-white px-3 py-3 text-base text-black"
      />

      {searching ? (
        <>
          {results.length === 0 && <p className="mt-4 text-gray-400">No match on this skid.</p>}
          {results.map((g) => (
            <section key={g.title} className="mt-4">
              <h3 className="text-sm font-semibold text-gray-300">{g.title}</h3>
              <Items items={g.items} />
            </section>
          ))}
        </>
      ) : (
        <>
          <nav aria-label="Stations" className="mt-3 flex gap-2 overflow-x-auto pb-1">
            <button className={tab(station === ON_SKID)} onClick={() => setStation(ON_SKID)}>
              {held(m.ownCartonItems) && "⚠ "}OWN CARTON ({m.ownCartonItems.length})
            </button>
            {m.stations.map((s) => (
              <button key={s.station} className={tab(station === s.station)} onClick={() => setStation(s.station)}>
                {s.boxes.some((b) => held(b.items)) && "⚠ "}
                {s.station}
              </button>
            ))}
          </nav>

          {station === ON_SKID ? (
            <Items items={m.ownCartonItems} empty="Nothing sits loose on this skid." />
          ) : (
            box && (
              <>
                <nav aria-label="Cartons" className="mt-2 flex gap-2 overflow-x-auto pb-1">
                  {boxes.map((b) => (
                    <button key={b.token} className={tab(b.token === box.token)} onClick={() => setBoxToken(b.token)}>
                      {held(b.items) && "⚠ "}Box {b.boxNumber}
                    </button>
                  ))}
                </nav>
                <p className="mt-2 text-sm text-gray-400">
                  <a className="underline" href={`/b/${box.token}`}>{box.token}</a> · {box.stockSize}
                  {box.weightLb != null && ` · ${box.weightLb} lb`}
                </p>
                <Items items={box.items} empty="No lines in this box." />
              </>
            )
          )}
        </>
      )}
    </div>
  );
}

function Items({ items, empty }: { items: Item[]; empty?: string }) {
  if (items.length === 0) return <p className="mt-4 text-gray-400">{empty}</p>;
  return (
    <ul className="mt-2 space-y-2">
      {items.map((i) => (
        <li key={i.id} className={`flex gap-3 rounded-lg bg-white/5 p-3 ${i.hold ? "ring-2 ring-red-stop" : ""}`}>
          {i.imageUrl ? (
            <img src={i.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded bg-white object-contain" />
          ) : (
            <div className="h-14 w-14 shrink-0 rounded bg-white/10" />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-mono text-sm">{i.sku}</p>
            <p className="text-sm text-gray-300">{i.description}</p>
            {i.hold && <p className="text-sm font-bold text-red-400">HOLD: {HOLD_LABELS[i.hold.reason]}</p>}
          </div>
          <p className="shrink-0 font-bold">
            {i.quantity} <span className="text-xs font-normal text-gray-400">{i.uom}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
