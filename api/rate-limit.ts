export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  maxKeys?: number;
  now?: () => number;
}

/**
 * Process-local, bounded fixed-window limiter. Returns null when allowed, otherwise
 * the number of milliseconds until the caller's window resets.
 * For multi-instance deployments, use a shared edge/API-gateway limiter instead.
 */
export function createInMemoryRateLimiter(options: RateLimitOptions) {
  const { limit, windowMs, maxKeys = 10_000, now = Date.now } = options;
  if (!Number.isInteger(limit) || limit < 1 || !Number.isFinite(windowMs) || windowMs < 1
      || !Number.isInteger(maxKeys) || maxKeys < 1) {
    throw new Error("invalid_rate_limit_options");
  }
  const windows = new Map<string, { startedAt: number; count: number }>();

  return (key: string): number | null => {
    const timestamp = now();

    // Expire old keys on every request so attacker-controlled IP cardinality cannot
    // grow this map forever. The map is also hard-capped below.
    for (const [candidate, state] of windows) {
      if (timestamp - state.startedAt >= windowMs) windows.delete(candidate);
    }

    const current = windows.get(key);
    if (!current) {
      if (windows.size >= maxKeys) {
        const oldestKey = windows.keys().next().value as string | undefined;
        if (oldestKey !== undefined) windows.delete(oldestKey);
      }
      windows.set(key, { startedAt: timestamp, count: 1 });
      return null;
    }

    if (current.count >= limit) return Math.max(0, windowMs - (timestamp - current.startedAt));
    current.count += 1;
    return null;
  };
}
