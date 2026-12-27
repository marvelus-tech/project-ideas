/** True only on Vercel preview deployments (PR branches). Never production or local unless overridden for dev. */
export function isPreviewDeployment(): boolean {
  if (process.env.VERCEL_ENV === "preview") return true;
  if (
    process.env.NODE_ENV === "development" &&
    process.env.SYNCDIFY_ALLOW_DEMO === "1"
  ) {
    return true;
  }
  return false;
}