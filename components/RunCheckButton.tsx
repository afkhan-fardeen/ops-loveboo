"use client";
import { useRouter } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Play } from "lucide-react";
import { useNotify } from "@/lib/notify";

type Result = { ok: boolean; message: string };

/** Runs the scheduler check on demand, shows what happened, and refreshes the screen. */
export default function RunCheckButton({ action }: { action: () => Promise<Result> }) {
  const router = useRouter();
  const notify = useNotify();
  return (
    <Button label="Run the check now" variant="secondary" icon={<Icon icon={Play} size="sm" />} clickAction={async () => {
      const r = await action();
      notify.result(r);
      router.refresh();
    }} />
  );
}
