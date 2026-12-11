# Community testing and adoption

OpenIndexNow is an early-stage, MIT-licensed TypeScript toolkit for sitemap discovery and IndexNow submissions. It is looking for independent developers to test real integration scenarios and report gaps.

**Project status:** early development (0.1.0). The automated CI matrix currently checks Node.js 20, 22, and 24. The package is installable from GitHub; it has not yet been published to npm. It has not yet established production maturity or broad adoption.

## Who can help

- TypeScript and Node.js developers integrating IndexNow.
- Developers maintaining websites, static-site generators, CMS integrations, or sitemap pipelines.
- Search/SEO tooling maintainers who can validate protocol assumptions.
- Contributors interested in tests, documentation, examples, and compatibility.

## Useful feedback

Please open an issue with a reproducible example. The most useful early feedback includes:

1. Sitemap formats and edge cases that your site actually produces.
2. Sitemap-index behavior, nested sitemap depth, CDATA, XML entities, and malformed documents.
3. Redirect, timeout, oversized-response, and network-failure behavior.
4. IndexNow provider compatibility and response handling, with links to public provider documentation.
5. Integration examples for common Node.js frameworks, CMS platforms, and deployment workflows.
6. API ergonomics, TypeScript typing, and error messages.

Do not share IndexNow keys, credentials, private URLs, customer data, or other secrets in issues or pull requests. Use sanitized examples and test fixtures.

## Try it from GitHub

The project is not on npm yet. Install the current repository version with:

```bash
npm install github:190Hollyberry/open-indexnow
```

Requires Node.js 20 or newer. Review the README and usage guide before using it in a production workflow.

## Contributing

1. Search existing issues before opening a new one.
2. For substantial changes, open an issue first to discuss the proposed behavior.
3. Include tests for bug fixes and new functionality.
4. Run `npm run typecheck`, `npm test`, and `npm run build`.
5. Keep pull requests focused and document protocol assumptions.

See [CONTRIBUTING.md](../CONTRIBUTING.md) and [docs/USAGE.md](USAGE.md).

## Maintainer commitments

The project aims to:

- Review reproducible bug reports and explain decisions.
- Keep protocol claims aligned with public provider documentation.
- Prefer secure defaults, bounded network operations, and clear failure reporting.
- Avoid claiming indexing, ranking, traffic, downloads, or adoption that has not been measured.
- Update documentation when behavior or compatibility changes.

This is a volunteer-maintained early-stage project; response times are not guaranteed.
