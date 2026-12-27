import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isPreviewDeployment } from "@/lib/preview-deployment";

import { PREVIEW_DEMO_COOKIE } from "@/lib/preview-demo-cookie";

const COOKIE = PREVIEW_DEMO_COOKIE;

export async function GET() {
  const available = isPreviewDeployment();
  const jar = await cookies();
  const active = available && jar.get(COOKIE)?.value === "1";
  return NextResponse.json(
    { available, active },
    { headers: { "Cache-Control": "no-store" } },
  );
}
