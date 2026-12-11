import test from "node:test";
import assert from "node:assert/strict";
import { IndexNowClient, validateUrls, discoverSitemapUrls } from "../dist/index.js";

test("validateUrls filters invalid and foreign-host URLs and deduplicates", () => {
  assert.deepEqual(
    validateUrls([
      "https://example.com/a", "https://example.com/a",
      "https://other.test/b", "javascript:alert(1)", "not a url"
    ], "example.com"),
    ["https://example.com/a"]
  );
});

test("submit sends valid URLs and reports accepted batches", async () => {
  const calls = [];
  const client = new IndexNowClient({
    host: "example.com", key: "test-key",
    keyLocation: "https://example.com/key.txt", batchSize: 1,
    fetch: async (_url, init) => {
      calls.push(JSON.parse(init.body));
      return new Response(null, { status: 200 });
    }
  });
  const result = await client.submit([
    "https://example.com/one", "https://example.com/two",
    "https://elsewhere.test/no"
  ]);
  assert.equal(calls.length, 2);
  assert.equal(result.submitted, 2);
  assert.equal(result.accepted, 2);
  assert.equal(result.rejected, 0);
});

test("sitemap discovery reads URL entries and sitemap indexes", async () => {
  const documents = new Map([
    ["https://example.com/sitemap.xml",
      '<sitemapindex><sitemap><loc>https://example.com/pages.xml</loc></sitemap></sitemapindex>'],
    ["https://example.com/pages.xml",
      '<urlset><url><loc>https://example.com/a&amp;b</loc></url><url><loc>https://example.com/c</loc></url></urlset>']
  ]);
  const urls = await discoverSitemapUrls("https://example.com/sitemap.xml", {
    fetch: async url => new Response(documents.get(url), { status: 200 })
  });
  assert.deepEqual(urls, ["https://example.com/a&b", "https://example.com/c"]);
});
