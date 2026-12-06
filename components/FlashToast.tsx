"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useNotify } from "@/lib/notify";

/** Server actions redirect with ?ok=… or ?err=…; show it as a toast and clean the URL. */
export default function FlashToast() {
  const params = useSearchParams();
  const path = usePathname();
  const router = useRouter();
  const notify = useNotify();
  const shown = useRef("");

  useEffect(() => {
    const ok = params.get("ok"), err = params.get("err");
    const msg = ok ?? err;
    if (!msg || shown.current === `${path}|${msg}`) return;
    shown.current = `${path}|${msg}`;
    if (ok) notify.ok(ok, 4000); else notify.err(err!, 7000);
    const rest = new URLSearchParams(params.toString());
    rest.delete("ok"); rest.delete("err");
    router.replace(rest.size ? `${path}?${rest}` : path, { scroll: false });
  }, [params, path, router, notify]);

  return null;
}
