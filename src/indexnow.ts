import { validateUrls } from "./validation.js";

export interface IndexNowOptions {
  host: string;
  key: string;
  keyLocation: string;
  endpoint?: string;
  batchSize?: number;
  /** Maximum time in milliseconds allowed for each submission request. Defaults to 15000. */
  timeoutMs?: number;
  fetch?: typeof fetch;
}

export interface SubmissionBatchResult {
  urls: string[];
  ok: boolean;
  status?: number;
  error?: string;
}

export interface SubmissionResult {
  submitted: number;
  accepted: number;
  rejected: number;
  batches: SubmissionBatchResult[];
}

export class IndexNowClient {
  private readonly options: Required<Omit<IndexNowOptions, "fetch">> & { fetcher: typeof fetch };

  constructor(options: IndexNowOptions) {
    if (!options.host.trim()) throw new Error("host is required");
    if (!/^[a-zA-Z0-9-]{8,128}$/.test(options.key)) {
      throw new Error("key must be 8 to 128 characters using only letters, numbers, or hyphens");
    }
    const hostUrl = new URL("https://" + options.host);
    if (hostUrl.hostname.toLowerCase() !== options.host.toLowerCase() ||
        hostUrl.port || hostUrl.username || hostUrl.password ||
        hostUrl.pathname !== "/" || hostUrl.search || hostUrl.hash) {
      throw new Error("host must be a hostname without a scheme, port, path, query, or fragment");
    }
    const host = hostUrl.hostname.toLowerCase();
    const keyUrl = new URL(options.keyLocation);
    if (keyUrl.hostname.toLowerCase() !== host || keyUrl.username || keyUrl.password || keyUrl.port) {
      throw new Error("keyLocation must be hosted on the configured host");
    }
    if (keyUrl.protocol !== "https:") throw new Error("keyLocation must use HTTPS");
    const endpoint = options.endpoint ?? "https://api.indexnow.org/indexnow";
    const endpointUrl = new URL(endpoint);
    if (endpointUrl.protocol !== "https:" || endpointUrl.username || endpointUrl.password) {
      throw new Error("endpoint must use HTTPS and must not include credentials");
    }
    const timeoutMs = options.timeoutMs ?? 15_000;
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1) {
      throw new Error("timeoutMs must be a positive integer");
    }
    const batchSize = options.batchSize ?? 10_000;
    if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10_000) {
      throw new Error("batchSize must be an integer between 1 and 10000");
    }
    this.options = {
      host,
      key: options.key,
      keyLocation: keyUrl.toString(),
      endpoint,
      batchSize,
      timeoutMs,
      fetcher: options.fetch ?? fetch
    };
  }

  async submit(input: readonly string[]): Promise<SubmissionResult> {
    const urls = validateUrls(input, this.options.host);
    const batches: SubmissionBatchResult[] = [];
    for (let i = 0; i < urls.length; i += this.options.batchSize) {
      const batch = urls.slice(i, i + this.options.batchSize);
      try {
        const response = await this.options.fetcher(this.options.endpoint, {
          method: "POST",
          signal: AbortSignal.timeout(this.options.timeoutMs),
          headers: { "content-type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            host: this.options.host,
            key: this.options.key,
            keyLocation: this.options.keyLocation,
            urlList: batch
          })
        });
        const ok = response.status === 200 || response.status === 202;
        batches.push({ urls: batch, ok, status: response.status,
          ...(!ok ? { error: `IndexNow endpoint returned HTTP ${response.status}` } : {}) });
      } catch (error) {
        batches.push({ urls: batch, ok: false,
          error: error instanceof Error ? error.message : String(error) });
      }
    }
    const accepted = batches.filter(batch => batch.ok).reduce((n, batch) => n + batch.urls.length, 0);
    return { submitted: urls.length, accepted, rejected: urls.length - accepted, batches };
  }
}
