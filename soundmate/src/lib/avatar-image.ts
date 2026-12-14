export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_MAX_EDGE = 512;

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function isAllowedAvatarMime(mime: string): boolean {
  return ALLOWED.has(mime);
}

/** Resize in-browser; returns JPEG blob for smaller uploads. */
export async function prepareAvatarBlob(file: File): Promise<Blob> {
  if (!isAllowedAvatarMime(file.type)) {
    throw new Error("Use a JPEG, PNG, or WebP image.");
  }
  if (file.size > AVATAR_MAX_BYTES * 4) {
    throw new Error("Image is too large. Pick a file under 8MB before resize.");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, AVATAR_MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not prepare image.");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not encode image."))),
      "image/jpeg",
      0.88,
    );
  });

  if (blob.size > AVATAR_MAX_BYTES) {
    throw new Error("Image is still too large after resize. Try a smaller photo.");
  }
  return blob;
}

export function avatarExtensionFromMime(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}