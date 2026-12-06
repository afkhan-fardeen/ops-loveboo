"use client";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { useNotify } from "@/lib/notify";

type Result = { ok: boolean; message: string };

/** Runs a server action on click, shows what happened as a toast, and refreshes the screen. */
export default function ActionButton({ action, icon, label }: { action: () => Promise<Result>; icon?: ReactNode; label: string }) {
  const router = useRouter();
  const notify = useNotify();
  return (
    <Button label={label} icon={icon} variant="secondary" clickAction={async () => {
      const r = await action();
      notify.result(r);
      router.refresh();
    }} />
  );
}
