import { NextResponse } from "next/server";
import { getManifest } from "@/lib/manifest";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const headers = { "Cache-Control": "no-store" }; // holds must never be stale
  const manifest = await getManifest(token);
  if (!manifest) return NextResponse.json({ error: "Not found" }, { status: 404, headers });
  return NextResponse.json(manifest, { headers });
}
