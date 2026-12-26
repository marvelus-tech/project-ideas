const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

/** Per-instance sliding window; best-effort on serverless. */
export function checkFeedbackRateLimit(key: string): { ok: true } | { ok: false } {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now >= entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true };
  }
  if (entry.count >= MAX_REQUESTS) {
    return { ok: false };
  }
  entry.count += 1;
  return { ok: true };
}

export function resetFeedbackRateLimitForTests() {
  buckets.clear();
}