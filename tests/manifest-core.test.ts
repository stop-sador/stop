import { test } from "node:test";
import assert from "node:assert/strict";
import { activeHold, groupByStation, matchLogo, normalizeToken, type Box } from "../src/lib/manifest-core.ts";

test("tokens are normalised and junk is rejected", () => {
  assert.equal(normalizeToken(" 214618-skid1 "), "214618-SKID1");
  assert.equal(normalizeToken("../etc"), null);
});

test("cleared holds disappear", () => {
  const base = { holdReason: "SHORT" as const, holdNote: null };
  assert.ok(activeHold({ ...base, holdClearedAt: null }));
  assert.equal(activeHold({ ...base, holdClearedAt: new Date() }), null);
});

test("logo: prefix covers all stores, longest prefix and exact win", () => {
  const logos = [
    { matchType: "NAME_PREFIX" as const, prefix: "A&W", blobUrl: "aw" },
    { matchType: "NAME_PREFIX" as const, prefix: "A&W Restaurant #30", blobUrl: "long" },
    { matchType: "EXACT" as const, prefix: "A&W #1", blobUrl: "exact" },
  ];
  assert.equal(matchLogo("a&w #2009", logos), "aw");
  assert.equal(matchLogo("A&W Restaurant #3010", logos), "long");
  assert.equal(matchLogo("A&W #1", logos), "exact");
  assert.equal(matchLogo("Other", logos), null);
});

test("boxes group by station in box order", () => {
  const box = (boxNumber: number, station: string): Box => ({ token: `B${boxNumber}`, boxNumber, station, stockSize: "S", weightLb: null, items: [] });
  const g = groupByStation([box(3, "KETCHUP"), box(2, "BURGER PREP"), box(1, "KETCHUP")]);
  assert.deepEqual(g.map((s) => [s.station, s.boxes.map((b) => b.boxNumber)]), [["BURGER PREP", [2]], ["KETCHUP", [1, 3]]]);
});
