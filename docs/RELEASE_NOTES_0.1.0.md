# OpenIndexNow 0.1.0 — Release Candidate Notes

**Status:** Prepared release notes; not yet tagged, published to GitHub Releases, or published to npm.

OpenIndexNow is a dependency-free TypeScript toolkit for discovering URLs from XML sitemaps and submitting valid URLs to IndexNow-compatible endpoints.

## Included

- Batched IndexNow POST submissions with per-batch HTTP status and error details.
- Configurable per-request submission timeouts.
- IndexNow key format validation (8–128 letters, numbers, or hyphens).
- HTTPS key-location and endpoint validation, including host and credential checks.
- XML sitemap and sitemap-index discovery, including CDATA-wrapped locations and XML entity decoding.
- Configurable sitemap host allowlists, manually validated redirects, request timeouts, response-size limits, and URL/sitemap count limits.
- Same-host URL validation, duplicate filtering, and incremental URL comparison.
- TypeScript declarations and ESM package entry points.
- Automated tests and GitHub Actions checks for Node.js 20, 22, and 24.
- A clean-consumer CI check that installs the packed archive, imports its ESM API, and type-checks a TypeScript consumer.
- MIT license, usage documentation, contribution guidance, security policy, issue templates, and release checklist.

## Compatibility

- Node.js 20 or newer.
- ESM package interface.
- No runtime dependencies.

## Important limitations

- HTTP 200 indicates the endpoint received the submission; HTTP 202 is accepted while key verification is pending. Neither guarantees crawling, indexing, ranking, or traffic.
- IndexNow is not a Google indexing API. It notifies participating IndexNow search engines.
- A key file placed in a subdirectory can restrict the URL paths it authorizes; a root-level key file is recommended when submitting across the whole host.
- Sitemap hostname allowlists are not a complete defense against DNS rebinding or private-network access. Deployments processing arbitrary user-provided sitemap URLs should apply network-level egress controls.
- The project is an early-stage release candidate. No independent adoption, production maturity, or external contributor metrics are claimed.

## Before publication

- [ ] Confirm CI is green on the exact release commit.
- [ ] Review the packed archive and consumer smoke test.
- [ ] Confirm package name availability and npm account ownership.
- [ ] Create the annotated `v0.1.0` tag and GitHub release.
- [ ] Publish to npm only after explicit maintainer approval and secure npm authentication.
