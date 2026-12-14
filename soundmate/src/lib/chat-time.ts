const timeFmt = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

const dayFmt = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatMessageTimestamp(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  return sameDay ? timeFmt.format(d) : dayFmt.format(d);
}

export function shouldShowMessageTimestamp(
  messages: { created_at: string }[],
  index: number,
  gapMs = 5 * 60 * 1000,
): boolean {
  if (index === 0) return true;
  const prev = new Date(messages[index - 1]!.created_at).getTime();
  const cur = new Date(messages[index]!.created_at).getTime();
  return cur - prev >= gapMs;
}