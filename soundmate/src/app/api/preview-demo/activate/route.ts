import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isPreviewDeployment } from "@/lib/preview-deployment";
import { PREVIEW_DEMO_COOKIE } from "@/lib/preview-demo-cookie";

export async function POST() {
  if (!isPreviewDeployment()) {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const jar = await cookies();
  jar.set(PREVIEW_DEMO_COOKIE, "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return NextResponse.json({ ok: true });
}