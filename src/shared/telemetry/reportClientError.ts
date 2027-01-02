import axios from 'axios';

const DEFAULT_BACKEND_URL = 'https://literaa.xyz';

export interface ClientErrorInput {
  action: string;
  message: string;
  code?: string;
  tokenId?: number;
  wallet?: string;
  version?: string;
}

const DEDUP_WINDOW_MS = 60_000;
const MAX_TRACKED = 200;
const lastSentAt = new Map<string, number>();

export function resetClientErrorReporterForTest(): void {
  lastSentAt.clear();
}

function prune(now: number): void {
  if (lastSentAt.size <= MAX_TRACKED) return;
  for (const [key, sentAt] of lastSentAt) {
    if (now - sentAt >= DEDUP_WINDOW_MS) lastSentAt.delete(key);
  }
}

export function reportClientError(input: ClientErrorInput): void {
  try {
    const message = String(input?.message || '').trim();
    if (!message) return;
    const action = String(input?.action || 'unknown').trim().slice(0, 64) || 'unknown';
    const fingerprint = `${action}|${input.code || ''}|${input.tokenId || ''}|${message.toLowerCase()}`;
    const now = Date.now();
    const previous = lastSentAt.get(fingerprint);
    if (previous !== undefined && now - previous < DEDUP_WINDOW_MS) return;
    lastSentAt.set(fingerprint, now);
    prune(now);

    const domain =
      typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : undefined;
    const pageUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined;

    const payload: Record<string, unknown> = {
      source: 'widget',
      action,
      message: message.slice(0, 500),
    };
    if (input.code) payload.code = String(input.code).slice(0, 64);
    if (typeof input.tokenId === 'number' && Number.isFinite(input.tokenId)) payload.tokenId = input.tokenId;
    if (input.wallet) payload.wallet = input.wallet;
    if (input.version) payload.version = String(input.version).slice(0, 32);
    if (domain) payload.domain = domain;
    if (pageUrl) payload.pageUrl = pageUrl;

    void axios
      .post(`${process.env.REACT_APP_BACKEND_URL || DEFAULT_BACKEND_URL}/api/v1/ops/client-errors`, payload, {
        timeout: 5000,
        headers: { 'X-Litera-Ui-Version': input.version || 'widget' },
      })
      .catch(() => {});
  } catch {
    // Pelaporan tidak boleh mengganggu alur pengguna.
  }
}
