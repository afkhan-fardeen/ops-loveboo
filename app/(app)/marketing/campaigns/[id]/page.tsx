import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import DeliverablesTable from "@/components/marketing/DeliverablesTable";
import LinkChips from "@/components/marketing/LinkChips";
import SetupNeeded from "@/components/marketing/SetupNeeded";
import { CampaignEditor, ItemEditor } from "@/components/marketing/Editors";
import { Caption, badgeVariant, dateRange } from "@/components/marketing/ui";
import s from "@/components/marketing/marketing.module.css";
import { EmptyState, Section } from "@/components/ui";
import { requireModule } from "@/lib/auth";
import { dateLabel, todayIn } from "@/lib/format";
import { canEditMarketing, loadMarketing } from "@/lib/marketing";
import { CAMPAIGN_STATUSES, ITEM_TYPES, KINDS, countdown, label, ownerName, campaignState } from "@/lib/mkt";
import { TZ } from "@/lib/timezone";

export const dynamic = "force-dynamic";
export async function generateMetadata() { return { title: "Marketing · Campaign" }; }

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireModule("marketing");
  const { id } = await params;
  const { campaigns, items, owners, missing } = await loadMarketing();
  if (missing) return <SetupNeeded />;
  const c = campaigns.find((x) => x.id === id);
  if (!c) notFound();

  const canEdit = canEditMarketing(user);
  const today = todayIn(TZ);
  const mine = items.filter((i) => i.campaign_id === c.id);
  const ready = mine.filter((i) => ["ready", "live", "done"].includes(i.status)).length;
  const state = campaignState(c, today);
  const status = CAMPAIGN_STATUSES.find((x) => x.value === c.status)!;
  const groups = [...ITEM_TYPES.map((t) => t.value as string), ...new Set(mine.map((i) => i.type))].filter((t, i, a) => a.indexOf(t) === i)
    .map((t) => ({ type: t, rows: mine.filter((i) => i.type === t) })).filter((g) => g.rows.length);

  return (
    <VStack gap={6}>
      <Link href="/marketing" className={s.back}><Icon icon={ArrowLeft} size="sm" /><Text size="sm" color="secondary">What’s on</Text></Link>

      <Card padding={0}>
        <div className={s.barLg} style={{ background: c.colour }} />
        <VStack gap={4} padding={5}>
          <HStack justify="between" align="start" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Heading level={1}>{c.name}</Heading>
              <Text color="secondary">{dateRange(c.starts_on, c.ends_on, dateLabel)}</Text>
            </VStack>
            <HStack gap={2}>
              <Badge label={countdown(c, today)} variant={state === "live" ? "teal" : state === "upcoming" ? "blue" : "neutral"} />
              {canEdit && <CampaignEditor campaign={c} owners={owners} trigger={{ label: "Edit", icon: "pencil" }} />}
            </HStack>
          </HStack>
          <HStack gap={1.5} wrap="wrap">
            <Badge label={label(KINDS, c.kind)} />
            <Badge label={status.label} variant={badgeVariant(status.color)} />
            {c.markets.map((m) => <Badge key={m} label={m} />)}
          </HStack>
          <HStack gap={8} align="start" wrap="wrap">
            <VStack gap={0.5}><Caption>Owner</Caption><Text>{ownerName(owners, c.owner_id)}</Text></VStack>
            {c.offer && <VStack gap={0.5}><Caption>Offer or code</Caption><Text>{c.offer}</Text></VStack>}
          </HStack>
          {c.brief && <VStack gap={0.5}><Caption>Brief</Caption><Text><span className={s.pre}>{c.brief}</span></Text></VStack>}
          <VStack gap={1.5}><Caption>Links</Caption><LinkChips links={c.links} empty="No links added yet." /></VStack>
          {mine.length > 0 && (
            <VStack gap={1}>
              <Caption>Progress</Caption>
              <ProgressBar label="Deliverables ready" value={(ready / mine.length) * 100} hasValueLabel formatValueLabel={() => `${ready} of ${mine.length} deliverables ready`} />
            </VStack>
          )}
        </VStack>
      </Card>

      <HStack justify="between">
        <Heading level={2}>Deliverables</Heading>
        {canEdit && <ItemEditor campaigns={campaigns.map((x) => ({ id: x.id, name: x.name }))} owners={owners} defaultCampaignId={c.id} back={`/marketing/campaigns/${c.id}`} trigger={{ label: "New deliverable", variant: "primary", icon: "plus" }} />}
      </HStack>
      {groups.length === 0
        ? <EmptyState title="No deliverables yet">{canEdit ? "Add the banners, social posts, emails and other work this campaign needs." : "Nothing has been added yet."}</EmptyState>
        : groups.map((g) => (
          <Section key={g.type} title={`${label(ITEM_TYPES, g.type)} (${g.rows.length})`} flush>
            <DeliverablesTable items={g.rows} campaigns={campaigns} owners={owners} canEdit={canEdit} today={today} showCampaign={false} back={`/marketing/campaigns/${c.id}`} />
          </Section>
        ))}
    </VStack>
  );
}
