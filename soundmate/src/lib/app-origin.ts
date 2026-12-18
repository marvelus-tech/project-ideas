/** Production hosts that serve the same Syncdify deployment (aliases). */
export const PRODUCTION_APP_ORIGINS = [
  "https://syncdify.net",
  "https://samesies.wtf",
] as const;

export function resolveAppOrigin(request: Request): string {
  const origin = new URL(request.url).origin;
  const envOrigin = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  const allowed = new Set<string>([
    ...PRODUCTION_APP_ORIGINS,
    ...(envOrigin ? [envOrigin] : []),
  ]);
  if (allowed.has(origin)) return origin;
  return envOrigin ?? origin;
}

export function spotifyCallbackUrl(appOrigin: string): string {
  return `${appOrigin}/api/auth/spotify/callback`;
}

export function resolveAppOriginFromEnv(): string {
  const envOrigin = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (envOrigin) return envOrigin;
  return PRODUCTION_APP_ORIGINS[0];
}