# Security Policy

## Supported versions

Security fixes are currently targeted at the latest code on the default branch. This project is in early development and does not yet publish a supported-version matrix.

## Reporting a vulnerability

Please do not publish exploitable details in a public issue. Use GitHub's private vulnerability reporting feature for this repository, if enabled. If private reporting is unavailable, contact the repository maintainer privately through GitHub before disclosing details.

Include the affected version or commit, impact, reproduction steps, and any suggested mitigation. Do not include live API keys, credentials, or personal data.

## Operational guidance

- Keep IndexNow keys in environment variables or a secrets manager.
- Do not commit .env files or production credentials.
- Use the sitemap host allowlist when following sitemap indexes.
- Apply your own request scheduling, bounded retries, and monitoring.
