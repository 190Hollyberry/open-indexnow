# Changelog

All notable changes to this project will be documented here.

## 0.1.0 - Unreleased

Initial public-preview release candidate. This version is early-stage and has not yet been published to npm.

### Features

- Dependency-free TypeScript client for submitting URL batches to IndexNow-compatible endpoints.
- Per-batch submission outcomes, including HTTP status and failure details.
- XML sitemap and sitemap-index URL discovery, including CDATA-wrapped locations.
- XML named and numeric entity decoding.
- URL validation against a configured site host.
- Incremental URL comparison through `findUnseenUrls`.

### Safety and reliability

- HTTPS validation for IndexNow key locations and endpoints.
- IndexNow key format validation (8–128 alphanumeric or hyphen characters).
- HTTP 202 responses treated as accepted while key verification is pending.
- Configurable per-request timeouts for submissions and sitemap fetches.
- Host validation rejects configured host ports, paths, credentials, queries, and fragments.
- Sitemap document host allowlisting, with explicit trusted-host opt-in.
- Sitemap redirects are followed manually and each redirect target is checked before the next request.
- Sitemap request timeouts, response-size limits, and sitemap/URL count limits.
- Regression tests for URL validation, batching, sitemap parsing, limits, and redirect handling.

### Development

- GitHub Actions type-check, build, test, and package dry-run on Node.js 20, 22, and 24.
- MIT license, contribution guidance, security policy, issue templates, and release checklist.

### Release status

- [x] CI clean-checkout install, type-check, tests, build, and package archive verification.
- [x] Separate-project ESM import and TypeScript declaration smoke test in CI.
- [ ] Git tag and GitHub release.
- [ ] npm publication (requires explicit maintainer approval).
