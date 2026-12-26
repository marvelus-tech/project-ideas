export type FeedbackCategory = "bug" | "idea" | "love";

const CATEGORIES = new Set<FeedbackCategory>(["bug", "idea", "love"]);
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export type FeedbackInput = {
  category: FeedbackCategory;
  message: string;
  replyEmail?: string | null;
  pagePath?: string | null;
  trackId?: string | null;
};

export function parseFeedbackBody(
  raw: unknown,
):
  | { ok: true; value: FeedbackInput }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid body" };
  }
  const body = raw as Record<string, unknown>;
  const categoryRaw = typeof body.category === "string" ? body.category : "";
  if (!CATEGORIES.has(categoryRaw as FeedbackCategory)) {
    return { ok: false, error: "Invalid category" };
  }
  const category = categoryRaw as FeedbackCategory;

  if (typeof body.message !== "string") {
    return { ok: false, error: "Message is required" };
  }
  const message = sanitizeFeedbackMessage(body.message);
  if (message.length < 1 || message.length > 1000) {
    return { ok: false, error: "Message must be 1–1000 characters" };
  }

  let replyEmail: string | null = null;
  if (body.replyEmail != null && body.replyEmail !== "") {
    if (typeof body.replyEmail !== "string") {
      return { ok: false, error: "Invalid reply email" };
    }
    const trimmed = body.replyEmail.trim().toLowerCase();
    if (!isValidEmail(trimmed)) {
      return { ok: false, error: "Invalid reply email" };
    }
    replyEmail = trimmed;
  }

  const pagePath =
    typeof body.pagePath === "string" ? body.pagePath.trim().slice(0, 200) : null;
  const trackId =
    typeof body.trackId === "string" ? body.trackId.trim().slice(0, 64) : null;

  return {
    ok: true,
    value: { category, message, replyEmail, pagePath, trackId },
  };
}

export function sanitizeFeedbackMessage(input: string): string {
  return input.replace(CONTROL_CHARS, "").trim();
}

function isValidEmail(email: string): boolean {
  if (email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}