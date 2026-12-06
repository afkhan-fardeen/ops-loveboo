import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { DataTable } from "@/components/ui";
import { dateLabel } from "@/lib/format";
import { ITEM_TYPES, isOverdue, label, ownerName, type Campaign, type Item, type Owner } from "@/lib/mkt";
import LinkChips from "./LinkChips";
import { ItemEditor, StatusMenu } from "./Editors";
import { Dot } from "./ui";
import s from "./marketing.module.css";

/** The deliverables as a table: due and live dates (overdue in red), owner, one-click status, Drive links, edit. */
export default function DeliverablesTable({ items, campaigns, owners, canEdit, today, showCampaign = true, back = "/marketing" }: {
  items: Item[]; campaigns: Campaign[]; owners: Owner[]; canEdit: boolean; today: string; showCampaign?: boolean; back?: string;
}) {
  const campaignOf = (id: string | null) => campaigns.find((c) => c.id === id);
  const pick = campaigns.map((c) => ({ id: c.id, name: c.name }));
  return (
    <DataTable rows={items} rowKey={(i) => i.id} cols={[
      { label: "Deliverable", render: (i) => (
        <VStack gap={0}>
          <Text size="sm" weight="semibold">{i.title}</Text>
          <Text size="xsm" color="secondary">{label(ITEM_TYPES, i.type)}{i.markets.length ? ` · ${i.markets.join(", ")}` : ""}</Text>
        </VStack>
      ) },
      ...(showCampaign ? [{ label: "Campaign", render: (i: Item) => {
        const c = campaignOf(i.campaign_id);
        return c ? <HStack gap={1.5} wrap="nowrap"><Dot colour={c.colour} /><Link href={`/marketing/campaigns/${c.id}`} size="sm">{c.name}</Link></HStack> : <Text size="sm" color="secondary">—</Text>;
      } }] : []),
      { label: "Due", render: (i) => i.due_on
        ? <span className={isOverdue(i, today) ? s.err : undefined}><Text size="sm" color="inherit" weight={isOverdue(i, today) ? "semibold" : "normal"}>{dateLabel(i.due_on)}{isOverdue(i, today) ? " · overdue" : ""}</Text></span>
        : <Text size="sm" color="secondary">—</Text> },
      { label: "Goes live", render: (i) => <Text size="sm" color={i.live_on ? "primary" : "secondary"}>{i.live_on ? dateLabel(i.live_on) : "—"}</Text> },
      { label: "Owner", render: (i) => <Text size="sm" color={i.owner_id ? "primary" : "secondary"}>{ownerName(owners, i.owner_id)}</Text> },
      { label: "Status", render: (i) => <StatusMenu item={i} canEdit={canEdit} /> },
      { label: "Files", render: (i) => <LinkChips links={i.links} empty="—" /> },
      ...(canEdit ? [{ label: "", align: "right" as const, render: (i: Item) => <ItemEditor item={i} campaigns={pick} owners={owners} back={back} trigger={{ label: "Edit", variant: "ghost", size: "sm", icon: "pencil" }} /> }] : []),
    ]} />
  );
}
