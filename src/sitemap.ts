export interface SitemapOptions {
  fetch?: typeof fetch;
  maxSitemaps?: number;
  maxUrls?: number;
  /** Hosts permitted to serve sitemap documents. Defaults to the root sitemap host. */
  allowedSitemapHosts?: readonly string[];
}

/** Discover unique loc: URLs from a sitemap or sitemap index (XML). */
export async function discoverSitemapUrls(
  sitemapUrl: string,
  options: SitemapOptions = {}
): Promise<string[]> {
  const root = new URL(sitemapUrl);
  if (root.protocol !== "https:" && root.protocol !== "http:") {
    throw new Error("sitemapUrl must use HTTP or HTTPS");
  }
  const fetcher = options.fetch ?? fetch;
  const maxSitemaps = options.maxSitemaps ?? 100;
  const maxUrls = options.maxUrls ?? 50_000;
  if (!Number.isInteger(maxSitemaps) || maxSitemaps < 1) {
    throw new Error("maxSitemaps must be a positive integer");
  }
  if (!Number.isInteger(maxUrls) || maxUrls < 1) {
    throw new Error("maxUrls must be a positive integer");
  }
  const allowedHosts = new Set((options.allowedSitemapHosts ?? [root.hostname])
    .map(host => host.toLowerCase()));
  if (!allowedHosts.has(root.hostname.toLowerCase())) {
    throw new Error("The root sitemap host is not in allowedSitemapHosts");
  }

  const queue = [root.toString()];
  const visited = new Set<string>();
  const found = new Set<string>();

  while (queue.length && visited.size < maxSitemaps && found.size < maxUrls) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    const response = await fetcher(current);
    if (!response.ok) throw new Error(`Could not fetch sitemap ${current}: HTTP ${response.status}`);
    // Check the final URL too, so redirects cannot silently leave the allowlist.
    const finalUrl = response.url ? new URL(response.url) : new URL(current);
    if (!allowedHosts.has(finalUrl.hostname.toLowerCase())) {
      throw new Error(`Sitemap redirected to a host that is not allowed: ${finalUrl.hostname}`);
    }
    const xml = await response.text();

    for (const match of xml.matchAll(/<(?:[\w.-]+:)?sitemap\b[^>]*>[\s\S]*?<(?:[\w.-]+:)?loc[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?loc>/gi)) {
      const loc = decodeXml(match[1]!.trim());
      try {
        const child = new URL(loc, current);
        if ((child.protocol === "https:" || child.protocol === "http:") &&
            allowedHosts.has(child.hostname.toLowerCase())) queue.push(child.toString());
      } catch { /* malformed location */ }
    }
    for (const match of xml.matchAll(/<(?:[\w.-]+:)?url\b[^>]*>[\s\S]*?<(?:[\w.-]+:)?loc[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?loc>/gi)) {
      const loc = decodeXml(match[1]!.trim());
      try {
        const page = new URL(loc, current);
        if (page.protocol === "https:" || page.protocol === "http:") found.add(page.toString());
      } catch { /* malformed location */ }
      if (found.size >= maxUrls) break;
    }
  }
  return [...found].slice(0, maxUrls);
}

function decodeXml(value: string): string {
  return value.replace(/&amp;/g, "&").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
}
