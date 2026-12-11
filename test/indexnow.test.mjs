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

import { findUnseenUrls } from "../dist/index.js";

test("findUnseenUrls returns only new normalized HTTP(S) URLs", () => {
  assert.deepEqual(
    findUnseenUrls(
      ["https://example.com/new", "https://example.com/old", "https://example.com/new", "mailto:a@b.test"],
      ["https://example.com/old"]
    ),
    ["https://example.com/new"]
  );
});

test("submit reports endpoint failures without losing batch details", async () => {
  const client = new IndexNowClient({
    host: "example.com", key: "test-key",
    keyLocation: "https://example.com/key.txt",
    fetch: async () => new Response(null, { status: 429 })
  });
  const result = await client.submit(["https://example.com/a"]);
  assert.equal(result.accepted, 0);
  assert.equal(result.rejected, 1);
  assert.equal(result.batches[0].status, 429);
  assert.match(result.batches[0].error, /429/);
});

test("constructor rejects insecure key locations and invalid batch sizes", () => {
  assert.throws(() => new IndexNowClient({
    host: "example.com", key: "test-key-123", keyLocation: "http://example.com/key.txt"
  }), /HTTPS/);
  assert.throws(() => new IndexNowClient({
    host: "example.com", key: "test-key-123", keyLocation: "https://example.com/key.txt", batchSize: 10001
  }), /batchSize/);
  assert.throws(() => new IndexNowClient({
    host: "example.com", key: "test-key-123", keyLocation: "https://other.example/key.txt"
  }), /configured host/);
  assert.throws(() => new IndexNowClient({
    host: "example.com/path", key: "test-key-123", keyLocation: "https://example.com/key.txt"
  }), /hostname/);
});

test("sitemap discovery blocks cross-host sitemap references by default", async () => {
  const urls = await discoverSitemapUrls("https://example.com/sitemap.xml", {
    fetch: async () => new Response(
      '<sitemapindex><sitemap><loc>https://evil.example/other.xml</loc></sitemap></sitemapindex>',
      { status: 200 }
    )
  });
  assert.deepEqual(urls, []);
});

test("sitemap discovery enforces positive limits", async () => {
  await assert.rejects(
    discoverSitemapUrls("https://example.com/sitemap.xml", { maxUrls: 0 }),
    /maxUrls/
  );
});

test("sitemap discovery supports CDATA and decodes XML entities only once", async () => {
  const xml = '<urlset><url><loc><![CDATA[https://example.com/path?x=1&y=2]]></loc></url>' +
    '<url><loc>https://example.com/search?q=&amp;lt;</loc></url></urlset>';
  const urls = await discoverSitemapUrls("https://example.com/sitemap.xml", {
    fetch: async () => new Response(xml, { status: 200 })
  });
  assert.deepEqual(urls, [
    "https://example.com/path?x=1&y=2",
    "https://example.com/search?q=&lt;"
  ]);
});

test("sitemap discovery rejects redirects outside the configured host allowlist", async () => {
  await assert.rejects(
    discoverSitemapUrls("https://example.com/sitemap.xml", {
      fetch: async () => ({
        ok: true,
        status: 200,
        url: "https://evil.example/redirected.xml",
        text: async () => "<urlset></urlset>"
      })
    }),
    /redirected to a host that is not allowed/
  );
});

test("constructor rejects ports and credentials in configured host", () => {
  assert.throws(() => new IndexNowClient({
    host: "example.com:8443", key: "test-key-123", keyLocation: "https://example.com/key.txt"
  }), /hostname/);
  assert.throws(() => new IndexNowClient({
    host: "user@example.com", key: "test-key-123", keyLocation: "https://example.com/key.txt"
  }), /hostname/);
});

test("sitemap discovery enforces per-document response size limits", async () => {
  await assert.rejects(
    discoverSitemapUrls("https://example.com/sitemap.xml", {
      maxBytesPerSitemap: 8,
      fetch: async () => new Response("<urlset></urlset>", { status: 200 })
    }),
    /maxBytesPerSitemap/
  );
});

test("sitemap discovery validates timeout and response-size limits", async () => {
  await assert.rejects(
    discoverSitemapUrls("https://example.com/sitemap.xml", { timeoutMs: 0 }),
    /timeoutMs/
  );
  await assert.rejects(
    discoverSitemapUrls("https://example.com/sitemap.xml", { maxBytesPerSitemap: 0 }),
    /maxBytesPerSitemap/
  );
});

test("sitemap discovery supplies an abort signal to each request", async () => {
  let receivedSignal;
  await discoverSitemapUrls("https://example.com/sitemap.xml", {
    fetch: async (_url, init) => {
      receivedSignal = init.signal;
      return new Response("<urlset></urlset>", { status: 200 });
    }
  });
  assert.ok(receivedSignal instanceof AbortSignal);
});

test("sitemap discovery blocks off-allowlist redirects before following them", async () => {
  const requested = [];
  await assert.rejects(
    discoverSitemapUrls("https://example.com/sitemap.xml", {
      fetch: async (url, init) => {
        requested.push({ url, redirect: init.redirect });
        return new Response(null, {
          status: 302,
          headers: { location: "https://evil.example/private.xml" }
        });
      }
    }),
    /redirect target is not allowed/
  );
  assert.deepEqual(requested, [{
    url: "https://example.com/sitemap.xml",
    redirect: "manual"
  }]);
});

test("sitemap discovery follows same-host redirects manually", async () => {
  const requested = [];
  const urls = await discoverSitemapUrls("https://example.com/sitemap.xml", {
    fetch: async (url, init) => {
      requested.push({ url, redirect: init.redirect });
      if (url.endsWith("/sitemap.xml")) {
        return new Response(null, {
          status: 301,
          headers: { location: "/actual.xml" }
        });
      }
      return new Response("<urlset><url><loc>https://example.com/page</loc></url></urlset>", {
        status: 200
      });
    }
  });
  assert.deepEqual(urls, ["https://example.com/page"]);
  assert.deepEqual(requested.map(item => item.url), [
    "https://example.com/sitemap.xml",
    "https://example.com/actual.xml"
  ]);
  assert.ok(requested.every(item => item.redirect === "manual"));
});


test("submission requests include a configurable timeout signal", async () => {
  let receivedSignal;
  const client = new IndexNowClient({
    host: "example.com", key: "test-key-123", keyLocation: "https://example.com/key.txt",
    timeoutMs: 2500,
    fetch: async (_url, init) => {
      receivedSignal = init.signal;
      return new Response(null, { status: 200 });
    }
  });
  const result = await client.submit(["https://example.com/page"]);
  assert.equal(result.accepted, 1);
  assert.ok(receivedSignal instanceof AbortSignal);
  assert.equal(receivedSignal.aborted, false);
});

test("constructor rejects invalid submission timeouts and credentialed endpoints", () => {
  assert.throws(() => new IndexNowClient({
    host: "example.com", key: "test-key-123", keyLocation: "https://example.com/key.txt",
    timeoutMs: 0
  }), /timeoutMs/);
  assert.throws(() => new IndexNowClient({
    host: "example.com", key: "test-key-123", keyLocation: "https://example.com/key.txt",
    endpoint: "https://user:pass@example.net/indexnow"
  }), /credentials/);
});

test("submission timeout and network errors are reported per batch", async () => {
  const client = new IndexNowClient({
    host: "example.com", key: "test-key-123", keyLocation: "https://example.com/key.txt",
    fetch: async () => { throw new Error("request timed out"); }
  });
  const result = await client.submit(["https://example.com/page"]);
  assert.equal(result.accepted, 0);
  assert.equal(result.rejected, 1);
  assert.match(result.batches[0].error, /timed out/);
});


test("sitemap redirect hops receive fresh per-request timeout signals", async () => {
  const signals = [];
  await discoverSitemapUrls("https://example.com/sitemap.xml", {
    timeoutMs: 2000,
    fetch: async (url, init) => {
      signals.push(init.signal);
      if (url.endsWith("/sitemap.xml")) {
        return new Response(null, {
          status: 302,
          headers: { location: "/final.xml" }
        });
      }
      return new Response("<urlset></urlset>", { status: 200 });
    }
  });
  assert.equal(signals.length, 2);
  assert.ok(signals.every(signal => signal instanceof AbortSignal));
  assert.notEqual(signals[0], signals[1]);
});


test("constructor enforces the IndexNow key format", () => {
  for (const key of ["short", "contains_underscore", "x".repeat(129)]) {
    assert.throws(() => new IndexNowClient({
      host: "example.com", key, keyLocation: "https://example.com/key.txt"
    }), /key must be 8 to 128 characters/);
  }
  assert.doesNotThrow(() => new IndexNowClient({
    host: "example.com", key: "Abc12345-xyz",
    keyLocation: "https://example.com/key.txt"
  }));
});

test("HTTP 202 is reported as accepted while key verification is pending", async () => {
  const client = new IndexNowClient({
    host: "example.com", key: "test-key-123",
    keyLocation: "https://example.com/key.txt",
    fetch: async () => new Response(null, { status: 202 })
  });
  const result = await client.submit(["https://example.com/page"]);
  assert.equal(result.accepted, 1);
  assert.equal(result.rejected, 0);
  assert.equal(result.batches[0].status, 202);
});


test("constructor rejects credentialed and nonstandard-port key locations", () => {
  for (const keyLocation of [
    "https://user:pass@example.com/key.txt",
    "https://example.com:8443/key.txt"
  ]) {
    assert.throws(() => new IndexNowClient({
      host: "example.com", key: "test-key-123", keyLocation
    }), /configured host/);
  }
});

test("validateUrls rejects URLs containing embedded credentials", () => {
  assert.deepEqual(
    validateUrls(["https://user:pass@example.com/private"], "example.com"),
    []
  );
});


test("submission accepts only documented IndexNow success statuses", async () => {
  const client = new IndexNowClient({
    host: "example.com", key: "test-key-123",
    keyLocation: "https://example.com/key.txt",
    fetch: async () => new Response(null, { status: 204 })
  });
  const result = await client.submit(["https://example.com/page"]);
  assert.equal(result.accepted, 0);
  assert.equal(result.rejected, 1);
  assert.equal(result.batches[0].status, 204);
  assert.match(result.batches[0].error, /204/);
});
