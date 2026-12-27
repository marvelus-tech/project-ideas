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