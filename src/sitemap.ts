export interface SitemapOptions {
  fetch?: typeof fetch;
  maxSitemaps?: number;
  maxUrls?: number;
}

/** Discover unique loc: URLs from a sitemap or sitemap index (XML). */
export async function discoverSitemapUrls(
  sitemapUrl: string,
  options: SitemapOptions = {}
): Promise<string[]> {
  const fetcher = options.fetch ?? fetch;
  const maxSitemaps = options.maxSitemaps ?? 100;
  const maxUrls = options.maxUrls ?? 50_000;
  const queue = [new URL(sitemapUrl).toString()];
  const visited = new Set<string>();
  const found = new Set<string>();

  while (queue.length && visited.size < maxSitemaps && found.size < maxUrls) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    const response = await fetcher(current);
    if (!response.ok) throw new Error(`Could not fetch sitemap ${current}: HTTP ${response.status}`);
    const xml = await response.text();

    for (const match of xml.matchAll(/<(?:[\\w.-]+:)?sitemap\\b[^>]*>[\\s\\S]*?<(?:[\\w.-]+:)?loc[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?loc>/gi)) {
      const loc = decodeXml(match[1]!.trim());
      try { queue.push(new URL(loc, current).toString()); } catch { /* malformed location */ }
    }
    for (const match of xml.matchAll(/<(?:[\\w.-]+:)?url\\b[^>]*>[\\s\\S]*?<(?:[\\w.-]+:)?loc[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?loc>/gi)) {
      const loc = decodeXml(match[1]!.trim());
      try { found.add(new URL(loc, current).toString()); } catch { /* malformed location */ }
      if (found.size >= maxUrls) break;
    }
  }
  return [...found];
}

function decodeXml(value: string): string {
  return value.replace(/&amp;/g, "&").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
}
