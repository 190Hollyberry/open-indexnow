# Contributing

Thanks for considering a contribution to OpenIndexNow.

## Development setup

- Node.js 20 or newer
- npm

    npm install
    npm run typecheck
    npm test
    npm run build

## Pull requests

1. Open an issue for substantial changes so the approach can be discussed.
2. Keep changes focused and add tests for bug fixes or new behavior.
3. Update the README or usage guide when the public API changes.
4. Never include real IndexNow keys, credentials, customer URLs, or private site data in commits or tests.
5. Describe protocol assumptions and any compatibility impact in the pull request.

## Design goals

- Small public API and no runtime dependencies.
- Safe defaults and bounded work.
- Explicit state management: persistence and scheduling belong to the calling application.
- Honest reporting: endpoint acceptance is not a guarantee of indexing.
