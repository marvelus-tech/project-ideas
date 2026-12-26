import { NextRequest, NextResponse } from "next/server";
import { checkFeedbackRateLimit } from "@/lib/feedback-rate-limit";
import { hashClientIp } from "@/lib/feedback-ip-hash";
import { parseFeedbackBody } from "@/lib/feedback-validation";
import { isMissingFeedbackTable } from "@/lib/liner-notes/db";
import { readSession } from "@/lib/session";
import { requireAdmin } from "@/lib/matching";

const NO_STORE = { "Cache-Control": "private, no-store" };

function rateLimitKey(userId: string | null, ip: string | null): string {
  if (userId) return `user:${userId}`;
  const ipHash = hashClientIp(
    ip,
    process.env.FEEDBACK_IP_SALT ?? process.env.SESSION_SECRET,
  );
  if (ipHash) return `ip:${ipHash}`;
  return "anon:unknown";
}

export async function POST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = parseFeedbackBody(json);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: 400, headers: NO_STORE },
    );
  }

  const session = await readSession();
  const userId = session?.sub ?? null;
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip");

  const limit = checkFeedbackRateLimit(rateLimitKey(userId, ip));
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many feedback submissions. Try again later." },
      { status: 429, headers: NO_STORE },
    );
  }

  const supabase = requireAdmin();
  const userAgent = request.headers.get("user-agent")?.slice(0, 500) ?? null;
  const ipHash = hashClientIp(
    ip,
    process.env.FEEDBACK_IP_SALT ?? process.env.SESSION_SECRET,
  );

  const { error } = await supabase.from("user_feedback").insert({
    user_id: userId,
    category: parsed.value.category,
    message: parsed.value.message,
    reply_email: parsed.value.replyEmail,
    page_path: parsed.value.pagePath,
    track_id: parsed.value.trackId,
    ip_hash: ipHash,
    user_agent: userAgent,
  });

  if (isMissingFeedbackTable(error)) {
    return NextResponse.json(
      {
        error:
          "Feedback is temporarily unavailable. Please try again after our next update.",
      },
      { status: 503, headers: NO_STORE },
    );
  }

  if (error) {
    return NextResponse.json(
      { error: "Could not save feedback" },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}