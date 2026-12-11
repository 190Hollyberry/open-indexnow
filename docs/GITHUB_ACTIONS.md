# GitHub Actions integration

This example shows how to run OpenIndexNow from a website repository using GitHub Actions. It discovers URLs from your sitemap and submits them to the IndexNow endpoint on a daily schedule or when manually triggered.

The example submits all URLs currently listed in the sitemap each time it runs. It does not detect changed pages or maintain a previous-URL snapshot. For high-churn or large sites, consider a change-aware workflow and follow your IndexNow provider's guidance and rate limits.

## 1. Add the example files

Copy these files from this repository into your website repository, preserving their paths:

- `examples/github-actions/indexnow-submit.mjs`
- `examples/github-actions/indexnow.yml`

Copy `indexnow.yml` to `.github/workflows/indexnow.yml` in the website repository. Keep the script at `examples/github-actions/indexnow-submit.mjs`, or update the workflow's script path to match where you place it.

## 2. Configure repository variables and secret

In your website repository, open **Settings → Secrets and variables → Actions**.

Create these repository variables:

| Name | Example | Purpose |
| --- | --- | --- |
| `SITE_HOST` | `www.example.com` | Hostname used by your website URLs, without scheme or path |
| `SITEMAP_URL` | `https://www.example.com/sitemap.xml` | Public sitemap or sitemap-index URL |
| `INDEXNOW_KEY_LOCATION` | `https://www.example.com/your-key.txt` | Public HTTPS URL of the key file |

Create this repository secret:

| Name | Value |
| --- | --- |
| `INDEXNOW_KEY` | Your IndexNow key (8–128 letters, numbers, or hyphens) |

Publish a plain-text key file at `INDEXNOW_KEY_LOCATION`. Its contents must exactly match the secret value. The key file must be publicly reachable over HTTPS on the same host configured in `SITE_HOST`.

Do not put the key in workflow YAML, source code, logs, or a committed file.

## 3. Run the workflow

Commit the files and configuration, then open **Actions → Submit sitemap URLs to IndexNow → Run workflow**. The workflow also runs daily at 06:17 UTC. Change the cron schedule in the YAML if that timing does not suit your publishing cadence.

The job exits unsuccessfully if any submission batch is rejected or fails. Review the action log for the batch status and error summary. HTTP 200 and 202 are treated as accepted by the library; neither guarantees crawling, indexing, ranking, or traffic.

## 4. Important operational notes

- Requires Node.js 20 or newer.
- The example uses the default IndexNow endpoint. Confirm that your intended search provider supports the protocol and endpoint.
- The sitemap host is allowlisted by default. If your sitemap index references another legitimate sitemap host, explicitly add that hostname to `allowedSitemapHosts` in the script after reviewing it.
- This workflow submits every URL found in the sitemap on each run. Avoid unnecessary frequent runs and respect provider limits.
- Test manually on a non-critical site first and inspect the results.
- Never submit URLs you are not authorized to manage.
- This is an example workflow, not a hosted service or a guarantee of search visibility.

See [USAGE.md](USAGE.md), the [community testing guide](COMMUNITY.md), and the [README](../README.md) for more information.
