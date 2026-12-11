/**
 * Return unique, valid HTTP(S) URLs whose hostname matches the configured host.
 * Subdomains are not accepted implicitly.
 */
export function validateUrls(urls: readonly string[], host: string): string[] {
  const normalizedHost = host.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  const unique = new Set<string>();
  for (const value of urls) {
    try {
      const url = new URL(value);
      if ((url.protocol === "https:" || url.protocol === "http:") &&
          !url.username && !url.password &&
          url.hostname.toLowerCase() === normalizedHost) {
        unique.add(url.toString());
      }
    } catch {
      // Ignore malformed URLs.
    }
  }
  return [...unique];
}
