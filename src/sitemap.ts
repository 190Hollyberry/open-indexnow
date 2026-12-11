export interface SitemapOptions {
  fetch?: typeof fetch;
  maxSitemaps?: number;
  maxUrls?: number;
  /** Maximum time in milliseconds allowed for each sitemap request. Defaults to 15000. */
  timeoutMs?: number;
  /** Maximum response body size in bytes for each sitemap. Defaults to 5242880 (5 MiB). */
  maxBytesPerSitemap?: number;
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
  const timeoutMs = options.timeoutMs ?? 15_000;
  const maxBytesPerSitemap = options.maxBytesPerSitemap ?? 5 * 1024 * 1024;
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1) {
    throw new Error("timeoutMs must be a positive integer");
  }
  if (!Number.isInteger(maxBytesPerSitemap) || maxBytesPerSitemap < 1) {
    throw new Error("maxBytesPerSitemap must be a positive integer");
  }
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
    const { response } = await fetchSitemapSafely(
      current, fetcher, allowedHosts, timeoutMs
    );
    if (!response.ok) throw new Error(`Could not fetch sitemap ${current}: HTTP ${response.status}`);
    const xml = await readSitemapBody(response, maxBytesPerSitemap);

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

async function fetchSitemapSafely(
  initialUrl: string,
  fetcher: typeof fetch,
  allowedHosts: Set<string>,
  timeoutMs: number
): Promise<{ response: Response }> {
  let current = new URL(initialUrl);
  for (let redirects = 0; redirects <= 5; redirects++) {
    if ((current.protocol !== "https:" && current.protocol !== "http:") ||
        !allowedHosts.has(current.hostname.toLowerCase()) ||
        current.username || current.password) {
      throw new Error(`Sitemap redirect target is not allowed: ${current.hostname}`);
    }
    const response = await fetcher(current.toString(), {
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "manual"
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new Error("Sitemap redirect did not include a Location header");
      if (redirects === 5) throw new Error("Sitemap exceeded the maximum of 5 redirects");
      current = new URL(location, current);
      continue;
    }
    const finalUrl = response.url ? new URL(response.url) : current;
    if ((finalUrl.protocol !== "https:" && finalUrl.protocol !== "http:") ||
        !allowedHosts.has(finalUrl.hostname.toLowerCase()) ||
        finalUrl.username || finalUrl.password) {
      throw new Error(`Sitemap redirected to a host that is not allowed: ${finalUrl.hostname}`);
    }
    return { response };
  }
  throw new Error("Sitemap exceeded the maximum of 5 redirects");
}
function decodeXml(value: string): string {
  const entities: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'"
  };
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (entity, name: string) => {
      if (name[0] !== "#") return entities[name] ?? entity;
      const codePoint = name[1]?.toLowerCase() === "x"
        ? Number.parseInt(name.slice(2), 16)
        : Number.parseInt(name.slice(1), 10);
      if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > 0x10ffff ||
          (codePoint >= 0xd800 && codePoint <= 0xdfff)) return entity;
      return String.fromCodePoint(codePoint);
    });
}

async function readSitemapBody(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let xml = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new Error(`Sitemap response exceeds maxBytesPerSitemap (${maxBytes} bytes)`);
      }
      xml += decoder.decode(value, { stream: true });
    }
    xml += decoder.decode();
    return xml;
  } finally {
    reader.releaseLock();
  }
}
