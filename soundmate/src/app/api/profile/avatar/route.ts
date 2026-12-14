import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import {
  AVATAR_MAX_BYTES,
  avatarExtensionFromMime,
  isAllowedAvatarMime,
} from "@/lib/avatar-image";

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const form = await request.formData();
  const entry = form.get("file");
  if (!(entry instanceof File)) {
    return NextResponse.json({ error: "Missing image file" }, { status: 400 });
  }

  const mime = entry.type || "image/jpeg";
  if (!isAllowedAvatarMime(mime)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, or WebP images are allowed" },
      { status: 400 },
    );
  }
  if (entry.size > AVATAR_MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be 2MB or smaller" },
      { status: 400 },
    );
  }

  const ext = avatarExtensionFromMime(mime);
  const path = `${auth.profile.id}/${randomUUID()}.${ext}`;
  const bytes = Buffer.from(await entry.arrayBuffer());

  const { error: uploadError } = await auth.supabase.storage
    .from("avatars")
    .upload(path, bytes, {
      contentType: mime,
      upsert: false,
      cacheControl: "3600",
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message },
      { status: 500 },
    );
  }

  const { data: pub } = auth.supabase.storage
    .from("avatars")
    .getPublicUrl(path);

  const avatarUrl = `${pub.publicUrl}?v=${Date.now()}`;

  const { error: profileError } = await auth.supabase
    .from("profiles")
    .update({
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", auth.profile.id);

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  return NextResponse.json({ avatarUrl });
}