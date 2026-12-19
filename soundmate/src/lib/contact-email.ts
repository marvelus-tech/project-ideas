/** Public support / legal contact for Privacy, Terms, and DMCA. */
export function publicContactEmail(): string {
  const fromEnv = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();
  return fromEnv.length > 0 ? fromEnv : "marvelus@agentmail.to";
}