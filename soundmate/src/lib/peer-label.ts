export function peerDisplayLabel(
  displayName: string | null | undefined,
): string {
  const trimmed = displayName?.trim();
  if (trimmed && trimmed !== "Listener") return trimmed;
  return "A fellow listener";
}

/** Short label for compact UI (e.g. connect band). */
export function peerShortLabel(
  displayName: string | null | undefined,
): string {
  const full = peerDisplayLabel(displayName);
  if (full === "A fellow listener") return full;
  const first = full.split(/\s+/)[0];
  return first || full;
}