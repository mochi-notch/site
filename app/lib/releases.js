const GITHUB_REPO = "mochi-notch/mochi";
const GITHUB_RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`;
const GITHUB_RELEASES_ATOM = `https://github.com/${GITHUB_REPO}/releases.atom`;
export const GITHUB_RELEASES_LATEST_PAGE = `https://github.com/${GITHUB_REPO}/releases/latest`;

export function parseNumericVersion(tag) {
  if (typeof tag !== "string") return null;
  const raw = tag.startsWith("v") ? tag.slice(1) : tag;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const nums = parts.map((part) => (/^(0|[1-9][0-9]*)$/.test(part) ? Number(part) : NaN));
  if (nums.some(Number.isNaN)) return null;
  return nums;
}

function compareVersions(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

export function pickLatestRelease(releases) {
  let best = null;
  let bestVer = null;
  for (const rel of releases) {
    if (!rel || rel.draft || rel.prerelease || typeof rel.tag_name !== "string" || !rel.tag_name.startsWith("v")) {
      continue;
    }
    const ver = parseNumericVersion(rel.tag_name);
    if (!ver) continue;
    if (!bestVer || compareVersions(bestVer, ver) < 0) {
      best = rel;
      bestVer = ver;
    }
  }
  return best;
}

export function pickDmgAsset(release) {
  if (!release || !Array.isArray(release.assets)) return null;
  const dmgNames = [
    `Mochi-${release.tag_name}-arm64.dmg`,
    `Mochi-${release.tag_name}-universal.dmg`,
  ];
  for (const name of dmgNames) {
    const match = release.assets.find((asset) => asset?.name === name);
    if (match) return match;
  }
  return (
    release.assets.find((asset) => typeof asset?.name === "string" && asset.name.endsWith(".dmg")) ||
    release.assets.find((asset) => asset?.name === `Mochi-${release.tag_name}-arm64.zip`) ||
    release.assets.find((asset) => asset?.name === `Mochi-${release.tag_name}-universal.zip`) ||
    null
  );
}

function normalizeRelease(raw) {
  return {
    tag_name: raw.tag_name,
    name: raw.name || raw.tag_name,
    body: raw.body || "",
    prerelease: Boolean(raw.prerelease),
    draft: Boolean(raw.draft),
    published_at: raw.published_at || null,
    html_url: raw.html_url || `https://github.com/${GITHUB_REPO}/releases/tag/${raw.tag_name}`,
    assets: Array.isArray(raw.assets)
      ? raw.assets.map((asset) => ({
          id: asset.id ?? null,
          name: asset.name,
          size: asset.size ?? null,
          browser_download_url: asset.browser_download_url,
        }))
      : [],
  };
}

function decodeXmlEntities(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripHtmlTags(html) {
  return decodeXmlEntities(html)
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/(p|li|h[1-6]|div)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function probeAsset(url) {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function fetchReleasesFromAtomFallback() {
  const res = await fetch(GITHUB_RELEASES_ATOM, {
    headers: { Accept: "application/atom+xml, application/xml" },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return [];
  const xml = await res.text();
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
  const parsed = [];

  for (const entry of entries) {
    const idMatch = entry.match(/<id>[^<]*\/([^/<]+)<\/id>/);
    const linkMatch = entry.match(/<link[^>]+href="([^"]+)"/);
    const tagMatch = idMatch?.[1] || linkMatch?.[1]?.split("/").pop();
    if (!tagMatch || !tagMatch.startsWith("v") || !parseNumericVersion(tagMatch)) {
      continue;
    }
    const titleMatch = entry.match(/<title[^>]*>([\s\S]*?)<\/title>/);
    const updatedMatch = entry.match(/<updated>([\s\S]*?)<\/updated>/);
    const contentMatch = entry.match(/<content[^>]*>([\s\S]*?)<\/content>/);
    const htmlUrl = linkMatch?.[1] || `https://github.com/${GITHUB_REPO}/releases/tag/${tagMatch}`;

    // Probe candidate assets only for the top few releases to keep latency tiny.
    const assets = [];
    if (parsed.length < 3) {
      const candidates = [
        `Mochi-${tagMatch}-arm64.dmg`,
        `Mochi-${tagMatch}-arm64.dmg.sha256`,
        `Mochi-${tagMatch}-arm64.zip`,
        `Mochi-${tagMatch}-arm64.zip.sha256`,
        `Mochi-${tagMatch}-universal.dmg`,
        `Mochi-${tagMatch}-universal.dmg.sha256`,
        `Mochi-${tagMatch}-universal.zip`,
        `Mochi-${tagMatch}-universal.zip.sha256`,
      ];
      const base = `https://github.com/${GITHUB_REPO}/releases/download/${tagMatch}`;
      const results = await Promise.all(
        candidates.map(async (name) => {
          const url = `${base}/${name}`;
          return (await probeAsset(url)) ? { id: null, name, size: null, browser_download_url: url } : null;
        }),
      );
      for (const item of results) {
        if (item) assets.push(item);
      }
    }

    parsed.push({
      tag_name: tagMatch,
      name: titleMatch ? decodeXmlEntities(titleMatch[1].trim()) : tagMatch,
      body: contentMatch ? stripHtmlTags(contentMatch[1]) : "",
      prerelease: false,
      draft: false,
      published_at: updatedMatch ? updatedMatch[1].trim() : null,
      html_url: htmlUrl,
      assets,
    });
  }

  return parsed;
}

export async function getReleases() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "mochi-site-releases",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(GITHUB_RELEASES_API, {
      headers,
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json)) {
        return json
          .filter((rel) => !rel.draft && !rel.prerelease && parseNumericVersion(rel.tag_name))
          .map(normalizeRelease);
      }
    }
  } catch {
    // Fall through to Atom feed fallback.
  }

  try {
    return await fetchReleasesFromAtomFallback();
  } catch {
    return [];
  }
}
