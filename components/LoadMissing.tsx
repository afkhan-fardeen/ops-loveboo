"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Spinner } from "@astryxdesign/core/Spinner";

type Result = { ok: boolean; message: string };

/** Shown when yesterday's report isn't stored yet: fetches it, then refreshes the page. */
export default function LoadMissing({ action }: { action: () => Promise<Result> }) {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (started.current && attempt === 0) return;
    started.current = true;
    setError(null);
    action().then((r) => (r.ok ? router.refresh() : setError(r.message)), () => setError("Couldn’t reach the server."));
  }, [attempt, action, router]);

  return error ? (
    <Banner status="error" title="Couldn’t load yesterday’s report" description={error} collapsible={false}
      endContent={<Button label="Try again" variant="secondary" size="sm" onClick={() => setAttempt((n) => n + 1)} />} />
  ) : (
    <Banner status="info" title="Loading yesterday’s report from Shopify…" collapsible={false} icon={<Spinner size="sm" />} />
  );
}
