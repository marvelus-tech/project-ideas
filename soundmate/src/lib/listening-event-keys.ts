/** Canonical ms for comparing DB timestamps (+00:00) with JS ISO (Z). */
export function playedAtEpochMs(value: Date | string): number {
  const t = value instanceof Date ? value.valueOf() : new Date(value).valueOf();
  return Number.isFinite(t) ? t : 0;
}

export function listeningEventDedupeKey(
  trackId: string,
  playedAt: Date | string,
): string {
  return `${trackId}\0${playedAtEpochMs(playedAt)}`;
}

/** Live estimate vs official recently-played for the same track session. */
export const LIVE_PLAY_RECONCILE_MS = 120_000;

export function sameListeningPlay(
  trackIdA: string,
  playedA: Date | string,
  trackIdB: string,
  playedB: Date | string,
  reconcileMs = LIVE_PLAY_RECONCILE_MS,
): boolean {
  if (trackIdA !== trackIdB) return false;
  return (
    Math.abs(playedAtEpochMs(playedA) - playedAtEpochMs(playedB)) <=
    reconcileMs
  );
}