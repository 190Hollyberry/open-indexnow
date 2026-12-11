# Usage

## Configure a client

The IndexNow key is a site-verification token. Publish a UTF-8 text file containing exactly that key at the HTTPS `keyLocation` URL before submitting URLs.

```ts
import { IndexNowClient } from "open-indexnow";

const client = new IndexNowClient({
  host: "example.com",
  key: process.env.INDEXNOW_KEY!,
  keyLocation: "https://example.com/INDEXNOW_KEY.txt"
});

const result = await client.submit([
  "https://example.com/",
  "https://example.com/new-page"
]);
if (result.rejected > 0) console.error(result.batches);
```

## Discover URLs from a sitemap

```ts
import { discoverSitemapUrls, validateUrls } from "open-indexnow";

const discovered = await discoverSitemapUrls("https://example.com/sitemap.xml");
const sameHost = validateUrls(discovered, "example.com");
```

Sitemap indexes are followed recursively. Set `maxSitemaps` and `maxUrls` to bound work on large or untrusted sitemap trees.

## Incremental submissions

Persist the set of URLs you have already submitted in your own database or deployment storage. Compare the latest sitemap discovery with that set, then submit only newly published or changed URLs. This package deliberately does not maintain hidden state or assume a storage provider.

## Result handling

Each batch result includes the URLs, success flag, HTTP status when available, and an error message on failure. A successful HTTP response means the endpoint accepted the request; it does not mean the URLs have been crawled or indexed.

## Safety and operational notes

- Never commit the IndexNow key or environment files.
- Only submit URLs on the configured host.
- Keep sitemap discovery limits in place for externally supplied sitemap URLs.
- Retry transient network errors with a bounded backoff in your application.
- Check the current IndexNow protocol documentation and provider-specific limits before production deployment.
