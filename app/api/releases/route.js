import { NextResponse } from "next/server";
import { getReleases } from "../../lib/releases";

export const dynamic = "force-dynamic";

export async function GET() {
  const releases = await getReleases();
  if (!releases.length) {
    return NextResponse.json(
      { error: "Unable to load releases right now." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(releases, {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
