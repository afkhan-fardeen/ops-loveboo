import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import CampaignCard from "@/components/marketing/CampaignCard";
import DeliverablesTable from "@/components/marketing/DeliverablesTable";
import SetupNeeded from "@/components/marketing/SetupNeeded";
import { CardGrid, EmptyState, PageIntro, RowList, Section } from "@/components/ui";
import { requireModule } from "@/lib/auth";
import { addDays, dateLabel, todayIn } from "@/lib/format";
import { canEditMarketing, loadMarketing } from "@/lib/marketing";
import { campaignState, isOpen, isOverdue } from "@/lib/mkt";
import { TZ } from "@/lib/timezone";

export const metadata = { title: "Marketing" };
export const dynamic = "force-dynamic";

export default async function WhatsOn() {
  const user = await requireModule("marketing");
  const { campaigns, items, emails, owners, missing } = await loadMarketing();
  if (missing) return <SetupNeeded />;
  const canEdit = canEditMarketing(user);
  const today = todayIn(TZ), week = addDays(today, 7);

  const live = campaigns.filter((c) => c.status !== "cancelled" && campaignState(c, today) === "live");
  const upcoming = campaigns.filter((c) => c.status !== "cancelled" && campaignState(c, today) === "upcoming").slice(0, 8);
  const overdue = items.filter((i) => isOverdue(i, today));
  const dueSoon = items.filter((i) => isOpen(i.status) && i.due_on && i.due_on >= today && i.due_on <= week);
  const goingLive = items.filter((i) => i.live_on && i.live_on >= today && i.live_on <= week && i.status !== "live" && i.status !== "done");
  const nextEmails = emails.filter((e) => e.send_on >= today).slice(0, 5);
  const table = (list: typeof items) => <DeliverablesTable items={list} campaigns={campaigns} owners={owners} canEdit={canEdit} today={today} />;

  return (
    <VStack gap={8}>
      <PageIntro title="What’s on">Campaigns and events running now and coming up, and the work due this week.</PageIntro>

      {campaigns.length === 0 && (
        <EmptyState title="No campaigns yet">{canEdit ? "Add the first one with “New campaign”, for example Black Friday, with its dates and markets. Then add the banners, posts and emails it needs." : "Nothing has been planned yet."}</EmptyState>
      )}

      {live.length > 0 && (
        <VStack gap={3}>
          <Heading level={2}>Happening now</Heading>
          <CardGrid min={300}>{live.map((c) => <CampaignCard key={c.id} campaign={c} items={items} today={today} />)}</CardGrid>
        </VStack>
      )}

      {upcoming.length > 0 && (
        <VStack gap={3}>
          <Heading level={2}>Coming up</Heading>
          <CardGrid min={300}>{upcoming.map((c) => <CampaignCard key={c.id} campaign={c} items={items} today={today} />)}</CardGrid>
        </VStack>
      )}

      {nextEmails.length > 0 && (
        <VStack gap={3}>
          <HStack justify="between"><Heading level={2}>Emails coming up</Heading><Link href="/marketing/emails" size="sm">Open the email plan</Link></HStack>
          <RowList>
            {nextEmails.map((e) => (
              <HStack key={e.id} wrap="nowrap" gap={4} padding={3}>
                <div style={{ width: 96, flex: "none" }}><Text size="sm" weight="semibold">{dateLabel(e.send_on)}</Text></div>
                <VStack gap={0}>
                  <Text size="sm" weight="semibold" color={e.name ? "primary" : "secondary"} maxLines={1}>{e.name || "No theme yet"}</Text>
                  <Text size="xsm" color="secondary" maxLines={1}>{e.products.length ? e.products.map((p) => p.name).join(", ") : "No products yet"}</Text>
                </VStack>
                {!e.name && e.products.length === 0 && <Badge label="Needs a theme" variant="orange" />}
              </HStack>
            ))}
          </RowList>
        </VStack>
      )}

      {overdue.length > 0 && <Section title={`Overdue (${overdue.length})`} subtitle="Due date has passed and the work isn’t ready yet." flush>{table(overdue)}</Section>}
      {dueSoon.length > 0 && <Section title="Due in the next 7 days" flush>{table(dueSoon)}</Section>}
      {goingLive.length > 0 && <Section title="Going live in the next 7 days" flush>{table(goingLive)}</Section>}
      {campaigns.length > 0 && !overdue.length && !dueSoon.length && !goingLive.length && <Text color="secondary" size="sm">Nothing is due or going live in the next 7 days.</Text>}
    </VStack>
  );
}
