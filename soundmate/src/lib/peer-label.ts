export function peerDisplayLabel(
  displayName: string | null | undefined,
): string {
  const trimmed = displayName?.trim();
  if (trimmed && trimmed !== "Listener") return trimmed;
  return "A fellow listener";
}