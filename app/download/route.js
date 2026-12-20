import { NextResponse } from "next/server";
import {
  GITHUB_RELEASES_LATEST_PAGE,
  getReleases,
  pickDmgAsset,
  pickLatestRelease,
} from "../lib/releases";

export const dynamic = "force-dynamic";

export async function GET() {
  const releases = await getReleases();
  const latest = pickLatestRelease(releases);
  const dmg = pickDmgAsset(latest);
  const target = dmg?.browser_download_url || latest?.html_url || GITHUB_RELEASES_LATEST_PAGE;

  return NextResponse.redirect(target, {
    status: 307,
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
