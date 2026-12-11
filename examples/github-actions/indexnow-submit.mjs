import { IndexNowClient, discoverSitemapUrls } from "open-indexnow";

const required = ["SITE_HOST", "SITEMAP_URL", "INDEXNOW_KEY", "INDEXNOW_KEY_LOCATION"];
for (const name of required) {
  if (!process.env[name]) throw new Error(`Missing required environment variable: ${name}`);
}

const host = process.env.SITE_HOST;
const sitemapUrl = process.env.SITEMAP_URL;
const key = process.env.INDEXNOW_KEY;
const keyLocation = process.env.INDEXNOW_KEY_LOCATION;

const urls = await discoverSitemapUrls(sitemapUrl, {
  // Keep sitemap fetching on your own site unless you intentionally use
  // a separate sitemap host and explicitly add it here.
  allowedSitemapHosts: [new URL(sitemapUrl).hostname],
  maxSitemaps: 100,
  maxUrls: 50_000,
  timeoutMs: 15_000
});

if (urls.length === 0) {
  console.log("No URLs were discovered; nothing to submit.");
  process.exit(0);
}

const client = new IndexNowClient({
  host,
  key,
  keyLocation,
  batchSize: 10_000,
  timeoutMs: 15_000
});

const result = await client.submit(urls);
console.log(JSON.stringify({
  discovered: urls.length,
  submitted: result.submitted,
  accepted: result.accepted,
  rejected: result.rejected,
  batches: result.batches.map(({ ok, status, error, urls: batchUrls }) => ({
    ok, status, error, count: batchUrls.length
  }))
}, null, 2));

if (result.rejected > 0) {
  process.exitCode = 1;
}
