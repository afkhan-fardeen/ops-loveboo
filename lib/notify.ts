"use client";
import { useMemo } from "react";
import { useToast } from "@astryxdesign/core/Toast";

/** Toasts for the result of an action: `notify.ok("Saved")`, `notify.err("Couldn’t save")`. */
export function useNotify() {
  const show = useToast();
  return useMemo(() => ({
    ok: (message: string, ms = 5000) => show({ body: message, isAutoHide: true, autoHideDuration: ms }),
    err: (message: string, ms = 9000) => show({ body: message, type: "error", isAutoHide: true, autoHideDuration: ms }),
    result: (r: { ok: boolean; message: string }) =>
      show(r.ok ? { body: r.message, isAutoHide: true, autoHideDuration: 5000 } : { body: r.message, type: "error", isAutoHide: true, autoHideDuration: 9000 }),
  }), [show]);
}
