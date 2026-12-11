# OpenIndexNow

[![CI](https://github.com/190Hollyberry/open-indexnow/actions/workflows/ci.yml/badge.svg)](https://github.com/190Hollyberry/open-indexnow/actions/workflows/ci.yml)

A small, dependency-free TypeScript toolkit for discovering URLs from XML sitemaps and submitting them to the [IndexNow](https://www.indexnow.org/) protocol.

> Status: early development (0.1.0). CI builds, type-checks, and tests the project on Node.js 20, 22, and 24. Review provider requirements and validate your deployment before production use.

## Features

- Submit one URL or a batch of URLs to an IndexNow-compatible endpoint.
- Discover URLs from XML sitemaps, including sitemap indexes and CDATA-wrapped locations.
- Chunk large submissions and report each request result.
- Validate URLs against the configured host.
- Calculate newly discovered URLs against a prior snapshot.
- Restrict sitemap document fetching to an explicit host allowlist, with per-request timeouts and response-size limits.
- No runtime dependencies; works with Node.js 20+.

## Quick start

```bash
npm install github:190Hollyberry/open-indexnow
```

The project is not published to the npm registry yet; the command above installs directly from GitHub. See the [0.1.0 release notes](docs/RELEASE_NOTES_0.1.0.md) for the planned first release summary and [docs/RELEASING.md](docs/RELEASING.md) for the release and npm publication checklist.

```ts
import { IndexNowClient, discoverSitemapUrls } from "open-indexnow";

const urls = await discoverSitemapUrls("https://example.com/sitemap.xml");
const client = new IndexNowClient({
  host: "example.com",
  key: process.env.INDEXNOW_KEY!,
  keyLocation: "https://example.com/INDEXNOW_KEY.txt",
});

const result = await client.submit(urls);
console.log(result);
```

The key file must be publicly available at the key location and contain the exact key. Keep the key private in your environment/configuration; do not commit secrets.

## API

- `new IndexNowClient(options)`: configure host, key, endpoint and request settings.
- `client.submit(urls)`: submit URLs in batches and return per-batch outcomes.
- `discoverSitemapUrls(url, options?)`: recursively read a sitemap or sitemap index.
- `validateUrls(urls, host)`: keep valid HTTP(S) URLs belonging to the configured host.
- `findUnseenUrls(currentUrls, previouslySeenUrls)`: calculate URLs not present in a previous snapshot.

See [docs/USAGE.md](docs/USAGE.md) for options, examples and operational guidance.

## GitHub Actions example

A ready-to-adapt workflow for scheduled or manual sitemap submissions is available in [docs/GITHUB_ACTIONS.md](docs/GITHUB_ACTIONS.md), with the [workflow YAML](examples/github-actions/indexnow.yml) and [submission script](examples/github-actions/indexnow-submit.mjs). It submits all URLs found in the sitemap each run; it does not yet track changed URLs.

## Development

```bash
npm install
npm test
npm run typecheck
npm run build
```

## Protocol notes

IndexNow submission is a notification that a URL changed; it does not guarantee crawling, indexing, ranking, or traffic. Submit only URLs you are authorized to manage and that are useful to searchers. Respect provider rate limits and terms.

## License

OpenIndexNow is released under the [MIT License](LICENSE). You may use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the software, subject to the conditions in the license.

## Submission responses

HTTP 200 means the endpoint received the submission; HTTP 202 is also treated as accepted while key verification is pending. Neither response guarantees crawling, indexing, ranking, or traffic.

## Community and contributing

OpenIndexNow is looking for independent testers and contributors. See the [community testing guide](docs/COMMUNITY.md) for useful feedback areas, safe reporting practices, and ways to help. Contributions are welcome; start with [CONTRIBUTING.md](CONTRIBUTING.md).
