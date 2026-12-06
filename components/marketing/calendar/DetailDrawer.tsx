"use client";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import dlg from "@/components/dialog.module.css";
import { dateLabel } from "@/lib/format";
import { CAMPAIGN_STATUSES, ITEM_TYPES, KINDS, campaignState, countdown, isOverdue, label, ownerName, type Campaign, type Email, type Item, type Owner } from "@/lib/mkt";
import LinkChips from "../LinkChips";
import { CampaignEditor, ItemEditor, StatusMenu } from "../Editors";
import { EmailEditor } from "../emails/EmailEditor";
import { Dot, badgeVariant, dateRange } from "../ui";
import s from "../marketing.module.css";
import { setEmailStatus } from "@/app/(app)/marketing/actions";
import type { Sel } from "./types";

/** Side panel with the details of whatever was clicked, plus Edit for people who can. */
export default function DetailDrawer({ sel, onClose, campaigns, items, emails, owners, canEdit, today }: {
  sel: Sel; onClose: () => void; campaigns: Campaign[]; items: Item[]; emails: Email[]; owners: Owner[]; canEdit: boolean; today: string;
}) {
  const se = sel?.kind === "email" ? emails.find((e) => e.id === sel.id) : undefined;
  const sc = sel?.kind === "campaign" ? campaigns.find((c) => c.id === sel.id) : undefined;
  const si = sel && sel.kind !== "campaign" && sel.kind !== "email" ? items.find((i) => i.id === sel.id) : undefined;
  const sic = campaigns.find((c) => c.id === si?.campaign_id);
  const pick = campaigns.map((c) => ({ id: c.id, name: c.name }));
  const title = sc ? "Campaign" : se ? "Email" : "Deliverable";
  return (
    <Drawer isOpen={!!(sc || si || se)} onOpenChange={(o) => !o && onClose()} label={title} width={440} padding={0}>
      <DrawerHeader title={title} onOpenChange={(o) => !o && onClose()} />
      <div className={dlg.drawerBody}>
        {se && (
          <VStack gap={3}>
            <Heading level={3}>{se.name || "No theme yet"}</Heading>
            <Text color="secondary">{dateLabel(se.send_on, true)}</Text>
            <HStack gap={1.5}><Badge label="Email" /><StatusMenu item={se} canEdit={canEdit} change={setEmailStatus} /></HStack>
            {se.subject && <Text size="sm"><Text weight="semibold">Subject:</Text> {se.subject}</Text>}
            <Text size="sm">Owner: {ownerName(owners, se.owner_id)}</Text>
            {se.products.length > 0 ? <HStack gap={1} wrap="wrap">{se.products.map((p, i) => <Badge key={i} label={p.name} variant="teal" />)}</HStack> : <Text size="sm" color="secondary">No products yet.</Text>}
            {se.copy && <Text size="sm" maxLines={8}><span className={s.pre}>{se.copy}</span></Text>}
            <LinkChips links={se.links} empty="No links." />
            <HStack gap={2}><Button href="/marketing/emails" label="Open email plan" />{canEdit && <EmailEditor email={se} owners={owners} trigger={{ label: "Edit", icon: "pencil" }} />}</HStack>
          </VStack>
        )}
        {sc && (
          <VStack gap={3}>
            <HStack gap={2} wrap="nowrap"><Dot colour={sc.colour} /><Heading level={3}>{sc.name}</Heading></HStack>
            <Text color="secondary">{dateRange(sc.starts_on, sc.ends_on, dateLabel)}</Text>
            <HStack gap={1.5} wrap="wrap">
              <Badge label={countdown(sc, today)} variant={campaignState(sc, today) === "live" ? "teal" : "blue"} />
              <Badge label={label(KINDS, sc.kind)} />
              <Badge label={label(CAMPAIGN_STATUSES, sc.status)} variant={badgeVariant(CAMPAIGN_STATUSES.find((x) => x.value === sc.status)?.color)} />
              {sc.markets.map((m) => <Badge key={m} label={m} />)}
            </HStack>
            <Text size="sm">Owner: {ownerName(owners, sc.owner_id)}</Text>
            {sc.offer && <Text size="sm" weight="medium">{sc.offer}</Text>}
            {sc.brief && <Text size="sm" maxLines={8}><span className={s.pre}>{sc.brief}</span></Text>}
            <LinkChips links={sc.links} empty="No links." />
            <HStack gap={2}><Button href={`/marketing/campaigns/${sc.id}`} label="Open campaign" />{canEdit && <CampaignEditor campaign={sc} owners={owners} trigger={{ label: "Edit", icon: "pencil" }} />}</HStack>
          </VStack>
        )}
        {si && (
          <VStack gap={3}>
            <Heading level={3}>{si.title}</Heading>
            <HStack gap={1.5} wrap="wrap"><Badge label={label(ITEM_TYPES, si.type)} /><StatusMenu item={si} canEdit={canEdit} />{si.markets.map((m) => <Badge key={m} label={m} />)}</HStack>
            {sic && <Text size="sm">Campaign: <Link href={`/marketing/campaigns/${sic.id}`} size="sm">{sic.name}</Link></Text>}
            <span className={isOverdue(si, today) ? s.err : undefined}><Text size="sm" color="inherit" weight={isOverdue(si, today) ? "semibold" : "normal"}>Due: {si.due_on ? dateLabel(si.due_on, true) : "not set"}{isOverdue(si, today) ? " · overdue" : ""}</Text></span>
            <Text size="sm">Goes live: {si.live_on ? dateLabel(si.live_on, true) : "not set"}</Text>
            <Text size="sm">Owner: {ownerName(owners, si.owner_id)}</Text>
            {si.notes && <Text size="sm"><span className={s.pre}>{si.notes}</span></Text>}
            <LinkChips links={si.links} empty="No files linked yet." />
            {canEdit && <div><ItemEditor item={si} campaigns={pick} owners={owners} back="/marketing/calendar" trigger={{ label: "Edit", icon: "pencil" }} /></div>}
          </VStack>
        )}
      </div>
    </Drawer>
  );
}
