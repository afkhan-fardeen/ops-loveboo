import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { MailPlus, Send } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import EventSettingsForm from "@/components/EventSettingsForm";
import { DataTable, EmptyState, Kpi, KpiGrid, PageHeader, Section } from "@/components/ui";
import { requireModule } from "@/lib/auth";
import { ago, clock } from "@/lib/health";
import { int } from "@/lib/format";
import { outcomeOf } from "@/lib/outcome";
import { adminClient } from "@/lib/supabase";
import { retryFailed, saveEvent, sendTestEmail } from "./actions";

export const metadata = { title: "Events" };
export const dynamic = "force-dynamic";

type Reg = { id: number; first_name: string; last_name: string | null; email: string; phone: string | null; prize: string | null; registered_at: string; source: string | null; email_status: string; email_error: string | null; email_attempts: number };

const STATUS: Record<string, { label: string; variant: "success" | "warning" | "info" | "error" | "neutral" }> = {
  sent: { label: "Sent", variant: "success" }, pending: { label: "Waiting", variant: "warning" }, sending: { label: "Sending", variant: "info" },
  failed: { label: "Failed", variant: "error" }, skipped: { label: "Off", variant: "neutral" },
};

export default async function Events({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const user = await requireModule("events");
  const type = ["spin", "qr"].includes((await searchParams).type ?? "") ? (await searchParams).type! : "all";
  const admin = user.role === "admin";
  const db = adminClient();
  const { data: event } = await db.from("events").select("*").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!event) return <EmptyState title="No event yet">Run migrations/009_events.sql to create the first event.</EmptyState>;

  const base = () => db.from("event_registrations").select("id", { count: "exact", head: true }).eq("event_id", event.id);
  const listQuery = () => {
    const q = db.from("event_registrations").select("id,first_name,last_name,email,phone,prize,source,registered_at,email_status,email_error,email_attempts").eq("event_id", event.id);
    return type === "qr" ? q.like("source", "%_qr") : type === "spin" ? q.not("source", "like", "%_qr") : q;
  };
  const [total, qrCount, winners, sent, trouble, regs, prizeRows] = await Promise.all([
    base().then((r) => r.count ?? 0),
    base().like("source", "%_qr").then((r) => r.count ?? 0),
    base().not("prize", "is", null).then((r) => r.count ?? 0),
    base().eq("email_status", "sent").then((r) => r.count ?? 0),
    base().in("email_status", ["failed", "pending", "sending"]).then((r) => r.count ?? 0),
    listQuery().order("registered_at", { ascending: false }).limit(300).then((r) => (r.data ?? []) as Reg[]),
    db.from("event_registrations").select("prize").eq("event_id", event.id).not("prize", "is", null).limit(20000).then((r) => (r.data ?? []) as { prize: string }[]),
  ]);
  const spinCount = total - qrCount;
  const gifts = Object.entries(prizeRows.reduce<Record<string, number>>((m, r) => ((m[r.prize] = (m[r.prize] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  const latest = regs[0]?.registered_at;
  const dates = event.starts_on ? `${event.starts_on}${event.ends_on ? ` → ${event.ends_on}` : ""}` : "dates not set";

  return (
    <>
      <PageHeader eyebrow={`Events · ${dates}`} title={event.name}>
        {admin && <ActionButton action={sendTestEmail} icon={<Icon icon={Send} size="sm" />} label="Send test email to me" />}
        {admin && <ActionButton action={retryFailed} icon={<Icon icon={MailPlus} size="sm" />} label="Retry unsent emails" />}
      </PageHeader>

      {total === 0 && (
        <Banner status="warning" title="No registrations have reached the portal yet" collapsible={false}
          description="Signups are saved on the registration site and copied here by a database trigger. If guests have registered but nothing shows, the trigger isn’t reaching this portal." />
      )}
      {trouble > 0 && (
        <Banner status="error" title={`${trouble} guest email${trouble === 1 ? " is" : "s are"} not sent yet`} collapsible={false}
          description={`Failed emails are retried automatically by the scheduler (up to 5 times). ${admin ? "Use “Retry unsent emails” to try again now." : "An admin can retry them."}`} />
      )}

      <KpiGrid cols={4} colsSmall={2}>
        <Kpi label="Registrations" value={int(total)} note={latest ? `Latest ${ago(latest)}` : "None yet"} />
        <Kpi label="Spin & win" value={int(spinCount)} note={`${int(winners)} won a gift`} />
        <Kpi label="QR code" value={int(qrCount)} note="got the discount code" />
        <Kpi label="Emails sent" value={int(sent)} note={trouble ? `${int(trouble)} waiting / failed` : "none waiting"} />
      </KpiGrid>

      {gifts.length > 0 && (
        <Section title="Gifts given" subtitle="How many of each gift has been won (Spin & win only)." flush>
          <DataTable rows={gifts} rowKey={(g) => g[0]} cols={[
            { label: "Gift", render: (g) => <Text size="sm" weight="semibold">{g[0]}</Text> },
            { label: "Won", align: "right", render: (g) => <Text size="sm">{int(g[1])}</Text> },
          ]} />
        </Section>
      )}

      <HStack gap={2} wrap="wrap">
        {[["all", `All (${int(total)})`], ["spin", `Spin & win (${int(spinCount)})`], ["qr", `QR code (${int(qrCount)})`]].map(([key, label]) => (
          <Button key={key} href={key === "all" ? "/events" : `/events?type=${key}`} size="sm" label={label} variant={type === key ? "primary" : "secondary"} />
        ))}
      </HStack>

      <Section title="Registrations" subtitle="Newest first (latest 300). Times are Bahrain time." flush>
        {regs.length === 0 ? <Text color="secondary" display="block">Nothing here yet.</Text> : (
          <DataTable rows={regs} rowKey={(r) => String(r.id)} cols={[
            { label: "Guest", render: (r) => <VStack gap={0}><Text size="sm" weight="semibold">{[r.first_name, r.last_name].filter(Boolean).join(" ") || "—"}</Text><Text size="xsm" color="secondary">{r.email}</Text></VStack> },
            { label: "Signed up via", render: (r) => { const o = outcomeOf(r); return <Badge label={o.typeLabel} variant={o.type === "qr" ? "purple" : "teal"} />; } },
            { label: "Got", render: (r) => { const o = outcomeOf(r); return o.kind === "gift" ? <Badge label={o.label} variant="info" /> : <Text size="sm" color="secondary">{o.label}</Text>; } },
            { label: "Registered", render: (r) => <Text size="sm">{clock(r.registered_at)}</Text> },
            { label: "Email", render: (r) => {
              const st = STATUS[r.email_status] ?? { label: r.email_status, variant: "neutral" as const };
              return <VStack gap={0.5}><Badge label={st.label} variant={st.variant} />{r.email_error && <Text size="xsm" color="secondary">{r.email_error}</Text>}</VStack>;
            } },
          ]} />
        )}
      </Section>

      {admin && (
        <Section title="Event and email settings" subtitle="The collection text appears in the winner email. Registrations are matched to the event by their date.">
          <EventSettingsForm action={saveEvent} event={{ id: String(event.id), starts_on: event.starts_on ?? "", ends_on: event.ends_on ?? "", collection_text: event.collection_text ?? "", email_enabled: !!event.email_enabled }} />
        </Section>
      )}
    </>
  );
}
