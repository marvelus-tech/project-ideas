import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { PREVIEW_DEMO_COOKIE } from "@/lib/preview-demo-cookie";

export async function POST() {
  const jar = await cookies();
  jar.delete(PREVIEW_DEMO_COOKIE);
  return NextResponse.json({ ok: true });
}