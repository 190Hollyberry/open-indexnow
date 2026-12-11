# Usage

## Configure a client

The IndexNow key is a site-verification token. Publish a UTF-8 text file containing exactly that key at the HTTPS `keyLocation` URL before submitting URLs. Submission requests have a 15-second timeout by default; configure `timeoutMs` to change the per-request limit.

```ts
import { IndexNowClient } from "open-indexnow";

const client = new IndexNowClient({
  host: "example.com",
  key: process.env.INDEXNOW_KEY!,
  keyLocation: "https://example.com/INDEXNOW_KEY.txt"
});

// Each submission request has a 15-second timeout by default; set timeoutMs to override it.\nconst result = await client.submit([
  "https://example.com/",
  "https://example.com/new-page"
]);
if (result.rejected > 0) console.error(result.batches);
```

## Discover URLs from a sitemap

```ts
import { discoverSitemapUrls, validateUrls, findUnseenUrls } from "open-indexnow";

const discovered = await discoverSitemapUrls("https://example.com/sitemap.xml");
const sameHost = validateUrls(discovered, "example.com");

// Load this snapshot from your own database or durable storage.
const previouslySubmitted = ["https://example.com/"];
const changed = findUnseenUrls(sameHost, previouslySubmitted);
```

Sitemap indexes are followed recursively. Set `maxSitemaps` and `maxUrls` to bound work on large sitemap trees. Each request also has a 15-second timeout by default, and each sitemap response is streamed with a 5 MiB size limit by default. Override these with `timeoutMs` and `maxBytesPerSitemap` when needed. For safety, sitemap documents are fetched only from the root sitemap's hostname by default. If your sitemap index intentionally references another trusted host, pass it explicitly with `allowedSitemapHosts: ["example.com", "static.example.net"]`. Redirects are followed manually, and each destination is checked against the same allowlist before another request is made.

## Incremental submissions

Use `findUnseenUrls(currentUrls, previouslySeenUrls)` to calculate the difference between the latest discovery and a prior snapshot. Persist the returned URLs in your own database or deployment storage only after the corresponding submission succeeds. The helper does not maintain hidden state or assume a storage provider. It detects URLs that are new to the snapshot; detecting content changes at an existing URL requires your own last-modified, content-hash, or CMS event tracking.

## Result handling

Each batch result includes the URLs, success flag, HTTP status when available, and an error message on failure. HTTP 200 means the endpoint received the submission. HTTP 202 is also treated as accepted while key verification is pending. Neither response guarantees crawling or indexing.

## Safety and operational notes

- Never commit the IndexNow key or environment files.
- Only submit URLs on the configured host.
- Keep sitemap count, URL count, response-size, and timeout limits in place for externally supplied sitemap URLs.
- Treat sitemap URLs as untrusted input in server-side deployments. Use a network-level egress policy if the service may process arbitrary user-supplied URLs; hostname allowlists alone are not a complete defense against DNS rebinding or access to private network addresses.
- Retry transient network errors with a bounded backoff in your application.
- Check the current IndexNow protocol documentation and provider-specific limits before production deployment.


## IndexNow key requirements

Use a key containing 8–128 characters, with letters, numbers, or hyphens only. Host the exact key as a UTF-8 text file at the configured HTTPS `keyLocation` before submitting URLs. A key file placed below the host root can restrict which URL paths it authorizes; use a root-level key file when submitting URLs across the entire host.
