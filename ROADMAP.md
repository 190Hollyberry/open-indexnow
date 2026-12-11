# OpenIndexNow Roadmap

This roadmap describes intended work, not guaranteed delivery dates. Priorities may change based on maintainer capacity and user feedback.

## Current focus: 0.1.x

- [x] TypeScript IndexNow client with batched submissions.
- [x] XML sitemap and sitemap-index discovery.
- [x] Same-host URL validation and configurable sitemap host allowlisting.
- [x] Incremental URL comparison helper.
- [x] Automated tests and GitHub Actions CI.
- [x] MIT license and usage documentation.
- [x] Inspect the npm package tarball and verify installation, ESM imports, and TypeScript declarations in a clean consumer project.
- [x] Test Node.js 20, 22, and 24 in CI.
- [x] Add community testing guidance and an early-tester issue.
- [x] Add a documented GitHub Actions sitemap-submission example.
- [ ] Publish the first tagged GitHub release after release checks pass.
- [ ] Gather feedback from independent users before declaring production maturity.

## Potential 0.2.x improvements

- Continue expanding tests for sitemap edge cases, redirects, malformed XML, and network failures.
- Add optional bounded retry/backoff controls with clear rate-limit behavior.
- Improve structured logging and typed error reporting.
- Add change-aware GitHub Actions and CMS/deployment workflow examples.

## Longer-term ideas

- Optional adapters for common sitemap sources and deployment platforms.
- Better incremental workflows based on caller-provided content hashes or CMS events.
- Additional protocol-provider compatibility tests.

## How to influence priorities

Open a GitHub issue with a concrete use case, expected behavior, and a minimal reproduction where applicable. Pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).
