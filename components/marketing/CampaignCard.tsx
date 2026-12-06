import { Badge } from "@astryxdesign/core/Badge";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { HStack } from "@astryxdesign/core/HStack";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { dateLabel } from "@/lib/format";
import { KINDS, CAMPAIGN_STATUSES, campaignState, countdown, label, type Campaign, type Item } from "@/lib/mkt";
import { badgeVariant, dateRange } from "./ui";
import s from "./marketing.module.css";

/** One campaign as a card: colour bar, countdown, dates, markets, offer and how many deliverables are ready. */
export default function CampaignCard({ campaign: c, items, today }: { campaign: Campaign; items: Item[]; today: string }) {
  const mine = items.filter((i) => i.campaign_id === c.id);
  const ready = mine.filter((i) => ["ready", "live", "done"].includes(i.status)).length;
  const state = campaignState(c, today);
  const status = CAMPAIGN_STATUSES.find((x) => x.value === c.status)!;
  return (
    <ClickableCard href={`/marketing/campaigns/${c.id}`} label={c.name} padding={0}>
      <div className={s.bar} style={{ background: c.colour }} />
      <VStack gap={2} padding={4}>
        <HStack justify="between" wrap="nowrap" align="start" gap={2}>
          <Text weight="semibold">{c.name}</Text>
          <Badge label={countdown(c, today)} variant={state === "live" ? "teal" : state === "upcoming" ? "blue" : "neutral"} />
        </HStack>
        <Text size="sm" color="secondary">{dateRange(c.starts_on, c.ends_on, dateLabel)}</Text>
        <HStack gap={1} wrap="wrap">
          <Badge label={label(KINDS, c.kind)} />
          {c.status !== "planned" && <Badge label={status.label} variant={badgeVariant(status.color)} />}
          {c.markets.slice(0, 4).map((m) => <Badge key={m} label={m} />)}
          {c.markets.length > 4 && <Badge label={`+${c.markets.length - 4}`} />}
        </HStack>
        {c.offer && <Text size="sm" weight="medium">{c.offer}</Text>}
        {mine.length > 0
          ? <VStack gap={1}><Text size="xsm" color="secondary">{ready} of {mine.length} ready</Text><ProgressBar label="Deliverables ready" isLabelHidden value={(ready / mine.length) * 100} /></VStack>
          : <Text size="xsm" color="secondary">No deliverables yet</Text>}
      </VStack>
    </ClickableCard>
  );
}
