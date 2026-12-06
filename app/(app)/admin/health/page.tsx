import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { CircleAlert, CircleCheck, CircleX } from "lucide-react";
import RunCheckButton from "@/components/RunCheckButton";
import { DataTable, PageHeader, RowList, Section } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { ago, clock, healthChecks, overall, type Status } from "@/lib/health";
import { runCheckNow } from "./actions";

export const metadata = { title: "System health" };
export const dynamic = "force-dynamic";

const BANNER: Record<Status, "success" | "warning" | "error"> = { ok: "success", warn: "warning", bad: "error" };
const ICON = { ok: CircleCheck, warn: CircleAlert, bad: CircleX };
const ICON_COLOR = { ok: "success", warn: "warning", bad: "error" } as const;
const HEADLINE: Record<Status, string> = { ok: "Everything is working", warn: "Working, with something to check", bad: "Something needs attention" };
const OUTCOME: Record<string, "success" | "info" | "neutral" | "purple" | "error"> = { emailed: "success", loaded: "info", skipped: "neutral", manual: "purple", error: "error" };
const SOURCE: Record<string, string> = { github: "GitHub scheduler", vercel: "Vercel Cron", manual: "Manual" };

export default async function Health() {
  await requireAdmin();
  const { checks, runs } = await healthChecks();
  const status = overall(checks);

  return (
    <>
      <PageHeader eyebrow="Admin" title="System health"><RunCheckButton action={runCheckNow} /></PageHeader>

      <Banner status={BANNER[status]} title={HEADLINE[status]} collapsible={false}
        description={status === "ok" ? "The scheduler is running, yesterday’s report is stored and the email is on track." : "See the items below marked in yellow or red."} />

      <RowList>
        {checks.map((c) => (
          <HStack key={c.label} gap={3} padding={3} vAlign="start" wrap="nowrap">
            <Icon icon={ICON[c.status]} color={ICON_COLOR[c.status]} label={c.status === "ok" ? "OK" : c.status === "warn" ? "Warning" : "Problem"} />
            <VStack gap={0.5}>
              <Text weight="semibold" size="sm">{c.label}</Text>
              <Text size="sm" color="secondary">{c.detail}</Text>
            </VStack>
          </HStack>
        ))}
      </RowList>

      <Section title="Recent runs" subtitle="Every call of the scheduled job, newest first (kept for 14 days). Times are Bahrain time." flush>
        {runs.length === 0 ? <Text color="secondary" display="block">No runs recorded yet. The scheduler will appear here after its next check.</Text> : (
          <DataTable rows={runs.slice(0, 25)} rowKey={(r) => String(r.id)} cols={[
            { label: "When", render: (r) => <VStack gap={0}><Text size="sm" weight="medium">{clock(r.at)}</Text><Text size="xsm" color="secondary">{ago(r.at)}</Text></VStack> },
            { label: "From", render: (r) => <Text size="sm">{SOURCE[r.source] ?? r.source}</Text> },
            { label: "Result", render: (r) => <Badge label={r.outcome} variant={OUTCOME[r.outcome] ?? "neutral"} /> },
            { label: "Details", render: (r) => <Text size="sm" color={r.outcome === "error" ? "primary" : "secondary"}>{r.detail || "—"}{r.report_date ? ` (${r.report_date})` : ""}</Text> },
          ]} />
        )}
      </Section>
    </>
  );
}
