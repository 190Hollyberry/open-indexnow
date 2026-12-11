# Release and npm Publishing Checklist

OpenIndexNow is currently an early-stage project. Do not publish a release until every applicable check below has been completed by a maintainer.

## Pre-release checks

- [ ] Confirm the intended version in `package.json` and `CHANGELOG.md`.
- [ ] Run `npm install`, `npm run typecheck`, `npm test`, and `npm run build` from a clean checkout. This repository currently has no committed lockfile, so use `npm install` rather than `npm ci`.
- [ ] Run `npm pack --dry-run` and inspect the file list. Confirm it includes compiled JavaScript, declaration files, README, usage documentation, and LICENSE, and excludes tests, source secrets, `.env` files, and local artifacts.
- [x] CI installs the packed archive into a separate empty test project and verifies ESM imports and TypeScript declarations. Repeat locally from the exact release commit if a maintainer wants an independent check.
- [ ] Verify the README examples against the built package.
- [ ] Review the Git diff and ensure no credentials, private URLs, or personal data are included.
- [ ] Confirm the CI workflow is green on the exact commit to be released.

## GitHub release

1. Create an annotated Git tag matching the package version (for example, `v0.1.0`) on the verified commit.
2. Create a GitHub release from that tag.
3. Include a concise summary of supported features, compatibility (Node.js 20+), known limitations, and links to the README and changelog.
4. Do not describe the project as production-proven or widely adopted without evidence.

## npm publication

The package is not published to npm yet. Publishing is a separate action from creating a GitHub release.

1. Confirm the npm package name `open-indexnow` is available and that the publisher controls the npm account.
2. Authenticate locally with npm using the publisher's own secure account flow. Never place an npm token in source code, issues, or chat.
3. From the verified release commit, run `npm pack --dry-run` and inspect the archive contents.
4. Publish only after the owner explicitly approves the publication and the package contents have been verified.
5. Verify the registry page, version, README, license, and install command after publication.

## After release

- Announce the release with an accurate feature summary.
- Invite users to report bugs and compatibility issues.
- Track real downloads, external contributors, merged pull requests, and user feedback. Distinguish measured metrics from estimates.
- Update the changelog for every subsequent release.
