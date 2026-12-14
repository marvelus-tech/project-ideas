"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EndConnectionDialog({
  open,
  peerName,
  ending,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  peerName: string;
  ending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={cn(
        "fixed top-1/2 left-1/2 z-[200] w-[min(100%,22rem)] -translate-x-1/2 -translate-y-1/2",
        "border border-white/10 bg-background p-0 text-foreground shadow-xl backdrop:bg-black/60",
        "open:animate-in open:fade-in-0",
      )}
      onClose={onCancel}
      aria-labelledby="end-connection-title"
      aria-describedby="end-connection-desc"
    >
      <div className="px-5 pt-5 pb-4">
        <h2
          id="end-connection-title"
          className="text-lg font-semibold tracking-tight"
        >
          End connection?
        </h2>
        <p
          id="end-connection-desc"
          className="mt-2 text-sm leading-relaxed text-muted-foreground"
        >
          This closes your chat with {peerName}. You can&apos;t undo it, and you
          won&apos;t be able to message here again unless you match on a new
          listen while the connect window is still open.
        </p>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-white/10 px-5 py-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          className="rounded-full"
          autoFocus
          disabled={ending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="rounded-full"
          disabled={ending}
          onClick={onConfirm}
        >
          End connection
        </Button>
      </div>
    </dialog>
  );
}