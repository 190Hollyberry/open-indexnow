import {
  discoverSitemapUrls,
  findUnseenUrls,
  IndexNowClient,
  validateUrls
} from "../src/index.js";

const host = process.env.SITE_HOST;
const key = process.env.INDEXNOW_KEY;
const sitemapUrl = process.env.SITEMAP_URL;
const keyLocation = process.env.INDEXNOW_KEY_LOCATION || ( "https://" + host + "/INDEXNOW_KEY.txt" );

if (!host || !key || !sitemapUrl) {
  throw new Error("Set SITE_HOST, INDEXNOW_KEY, and SITEMAP_URL before running this example.");
}

const discovered = await discoverSitemapUrls(sitemapUrl);
const siteUrls = validateUrls(discovered, host);

// Replace this example snapshot with data loaded from durable storage.
const previouslySubmitted: string[] = [];
const newUrls = findUnseenUrls(siteUrls, previouslySubmitted);

if (newUrls.length === 0) {
  console.log("No new URLs found.");
} else {
  const client = new IndexNowClient({
    host,
    key,
    keyLocation
  });
  const result = await client.submit(newUrls);
  console.log(JSON.stringify(result, null, 2));
  if (result.rejected > 0) {
    process.exitCode = 1;
  }
}
