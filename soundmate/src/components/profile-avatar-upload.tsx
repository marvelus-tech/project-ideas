"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { prepareAvatarBlob } from "@/lib/avatar-image";

export function ProfileAvatarUpload({
  displayName,
  avatarUrl,
  onUploaded,
}: {
  displayName: string;
  avatarUrl: string | null;
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<Blob | null>(null);
  const [saving, setSaving] = useState(false);

  const shownUrl = preview ?? avatarUrl ?? undefined;
  const initial = (displayName.trim() || "?").slice(0, 1).toUpperCase();

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const blob = await prepareAvatarBlob(file);
      setPendingFile(blob);
      setPreview(URL.createObjectURL(blob));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not use that image");
    }
  }

  async function save() {
    if (!pendingFile) return;
    setSaving(true);
    try {
      const form = new FormData();
      form.append("file", pendingFile, "avatar.jpg");
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Upload failed");
        return;
      }
      onUploaded(data.avatarUrl as string);
      setPendingFile(null);
      if (preview) URL.revokeObjectURL(preview);
      setPreview(null);
      toast.success("Profile photo updated");
    } finally {
      setSaving(false);
    }
  }

  function cancelPreview() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setPendingFile(null);
  }

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
      <Avatar className="size-20 ring-1 ring-white/10">
        <AvatarImage src={shownUrl} alt="" />
        <AvatarFallback className="text-lg">{initial}</AvatarFallback>
      </Avatar>
      <div className="flex flex-1 flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => void onPick(e)}
        />
        <Button
          type="button"
          variant="secondary"
          className="rounded-full"
          onClick={() => inputRef.current?.click()}
        >
          Choose photo
        </Button>
        <p className="text-xs text-muted-foreground">
          JPEG, PNG, or WebP · max 2MB. Shown on matches and chat.
        </p>
        {pendingFile ? (
          <div className="flex gap-2">
            <Button
              type="button"
              className="rounded-full"
              disabled={saving}
              onClick={() => void save()}
            >
              {saving ? "Saving…" : "Save photo"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="rounded-full"
              disabled={saving}
              onClick={cancelPreview}
            >
              Cancel
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}