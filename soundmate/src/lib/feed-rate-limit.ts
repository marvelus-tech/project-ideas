const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 60;

/** Per-instance sliding window; best-effort on serverless. */
export function checkFeedRateLimit(userId: string): { ok: true } | { ok: false } {
  const now = Date.now();
  const entry = buckets.get(userId);
  if (!entry || now >= entry.resetAt) {
    buckets.set(userId, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true };
  }
  if (entry.count >= MAX_REQUESTS) {
    return { ok: false };
  }
  entry.count += 1;
  return { ok: true };
}