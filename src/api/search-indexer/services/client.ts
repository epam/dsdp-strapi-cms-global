import type { Core } from '@strapi/strapi';
import type { EsDocumentDto, TagEventDto } from '../constants';

/**
 * HTTP client used by SearchIndexerService to deliver content and tag delta
 * events to search-service.
 * Security: every request carries a long random secret in `X-Search-Indexer-Token`.
 */

// String-discriminant union: narrows reliably even with `strict: false` in tsconfig,
// where boolean discriminants ({ delivered: true } | { delivered: false; ... }) fail to
// narrow because strictNullChecks is what enables control-flow analysis on booleans.
export type WebhookSendResult =
  | { status: 'delivered' }
  | { status: 'disabled' }
  | { status: 'misconfigured' }
  | { status: 'failed'; error: string };

type WebhookConfig = {
  enabled: boolean;
  url?: string;
  token?: string;
  timeoutMs: number;
};

/** Not a class member: TS/JS has no syntax for a class declaration nested in another class. */
class NonRetryableError extends Error {}

export class SearchServiceClient {
  private static readonly RETRY_DELAYS_MS = [200, 1_000, 5_000] as const;

  constructor(private readonly strapi: Core.Strapi) {}

  isEnabled(): boolean {
    return this.config().enabled;
  }

  /**
   * Best-effort delivery with bounded retries.
   * Never throws — callers decouple the CMS write outcome from the webhook
   * outcome by inspecting the returned status. Only 5xx and network/timeout
   * errors are retried; 4xx responses fail immediately.
   *
   * `pathSuffix` targets a sub-route of the webhook URL (e.g. `/tags` for tag
   * events); content events use the base URL.
   */
  async send(dto: EsDocumentDto | TagEventDto, pathSuffix = ''): Promise<WebhookSendResult> {
    const { enabled, url, token, timeoutMs } = this.config();
    if (!enabled) {
      return { status: 'disabled' };
    }
    if (!url || !token) {
      return { status: 'misconfigured' };
    }

    const body = JSON.stringify(dto);
    let lastError: unknown;

    for (const delayMs of [0, ...SearchServiceClient.RETRY_DELAYS_MS]) {
      if (delayMs > 0) {
        await SearchServiceClient.sleep(delayMs);
      }
      try {
        await this.post(SearchServiceClient.joinUrl(url, pathSuffix), token, body, timeoutMs);
        return { status: 'delivered' };
      } catch (err) {
        lastError = err;
        if (err instanceof NonRetryableError) {
          break;
        }
      }
    }

    return {
      status: 'failed',
      error: lastError instanceof Error ? lastError.message : String(lastError),
    };
  }

  private static sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /** Joins a base URL and a path suffix without producing a double slash if `url` is configured with a trailing one. */
  private static joinUrl(url: string, pathSuffix: string): string {
    if (!pathSuffix) {
      return url;
    }
    const base = url.endsWith('/') ? url.slice(0, -1) : url;
    return `${base}${pathSuffix}`;
  }

  private config(): WebhookConfig {
    return {
      enabled: this.strapi.config.get<boolean>('search-indexer.enabled', false),
      url: this.strapi.config.get<string | undefined>('search-indexer.webhook.url'),
      token: this.strapi.config.get<string | undefined>('search-indexer.webhook.token'),
      timeoutMs: this.strapi.config.get<number>('search-indexer.webhook.timeoutMs', 5_000),
    };
  }

  private async post(url: string, token: string, body: string, timeoutMs: number): Promise<void> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Search-Indexer-Token': token,
        },
        body,
        signal: controller.signal,
      });
      if (!response.ok) {
        // Drain the body so the connection can be reused; status drives behaviour.
        const text = await response.text().catch(() => '');
        const message = `HTTP ${response.status} ${response.statusText}: ${text.slice(0, 200)}`;
        if (response.status >= 400 && response.status < 500) {
          throw new NonRetryableError(message);
        }
        throw new Error(message);
      }
    } finally {
      clearTimeout(timer);
    }
  }
}

export default ({ strapi }: { strapi: Core.Strapi }) => new SearchServiceClient(strapi);
