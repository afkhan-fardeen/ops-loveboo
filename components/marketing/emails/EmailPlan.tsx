"use client";
import { useMemo, useState } from "react";
import { FileText, Link2 } from "lucide-react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { DataTable, EmptyState } from "@/components/ui";
import dlg from "@/components/dialog.module.css";
import { addDays, dateLabel } from "@/lib/format";
import { daysBetween, ownerName, productPlan, type Email, type Owner } from "@/lib/mkt";
import { setEmailStatus } from "@/app/(app)/marketing/actions";
import { StatusMenu } from "../Editors";
import LinkChips from "../LinkChips";
import { EmailEditor } from "./EmailEditor";
import s from "../marketing.module.css";

const weekStart = (d: string) => addDays(d, -new Date(`${d}T12:00:00Z`).getUTCDay());   // weeks run Sunday to Saturday, so a Sunday and the Thursday after it sit together
const weekLabel = (start: string, today: string) => {
  const diff = daysBetween(weekStart(today), start);
  return diff === 0 ? "This week" : diff === 7 ? "Next week" : diff === -7 ? "Last week" : `Week of ${dateLabel(start)}`;
};
const isBlank = (e: Email) => !e.name && !e.subject && e.products.length === 0 && !e.copy;

function Chips({ e, max = 5 }: { e: Email; max?: number }) {
  if (e.products.length === 0) return <Text size="xsm" color="secondary">No products yet</Text>;
  return (
    <HStack gap={1} wrap="wrap">
      {e.products.slice(0, max).map((p, i) => <Badge key={`${p.name}-${i}`} label={p.name} variant="teal" />)}
      {e.products.length > max && <Badge label={`+${e.products.length - max} more`} />}
    </HStack>
  );
}

/** The email schedule: each send on its date, with the theme, the products to push and the copy status; plus a table of which products are planned when. */
export default function EmailPlan({ emails, owners, canEdit, today }: { emails: Email[]; owners: Owner[]; canEdit: boolean; today: string }) {
  const [tab, setTab] = useState("schedule");
  const [showPast, setShowPast] = useState(false);
  const [owner, setOwner] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [view, setView] = useState<Email | null>(null);

  const match = (e: Email) => (!owner || e.owner_id === owner) && (!q.trim() || `${e.name} ${e.subject} ${e.copy} ${e.products.map((p) => p.name).join(" ")}`.toLowerCase().includes(q.trim().toLowerCase()));
  const list = useMemo(() => emails.filter((e) => match(e) && (showPast || e.send_on >= addDays(today, -1))).sort((a, b) => (a.send_on < b.send_on ? -1 : 1)), [emails, owner, q, showPast, today]); // eslint-disable-line react-hooks/exhaustive-deps
  const weeks = useMemo(() => {
    const m = new Map<string, Email[]>();
    for (const e of list) { const k = weekStart(e.send_on); m.set(k, [...(m.get(k) ?? []), e]); }
    return [...m.entries()];
  }, [list]);
  const products = useMemo(() => productPlan(emails, today), [emails, today]);
  const upcoming = emails.filter((e) => e.send_on >= today);
  const needs = upcoming.filter(isBlank).length;

  return (
    <VStack gap={4}>
      <HStack gap={2} wrap="wrap" align="end" justify="between">
        <HStack gap={2} wrap="wrap" align="end">
          <SegmentedControl label="Email plan view" size="sm" value={tab} onChange={setTab}>
            <SegmentedControlItem value="schedule" label="Schedule" />
            <SegmentedControlItem value="products" label={`Products (${products.length})`} />
          </SegmentedControl>
          {tab === "schedule" && <>
            <TextInput label="Search" isLabelHidden placeholder="Search" startIcon="search" hasClear size="sm" value={q} onChange={setQ} width={200} />
            <Selector label="Owner" isLabelHidden size="sm" placeholder="All owners" options={owners.map((o) => ({ value: o.id, label: o.name || o.email }))} value={owner} onChange={setOwner} hasClear hasSearch width={180} />
            <Switch label="Show sent" size="sm" value={showPast} onChange={setShowPast} />
          </>}
        </HStack>
        <HStack gap={1.5}>
          <Badge label={`${upcoming.length} planned`} variant="teal" />
          <Badge label={`${needs} need a theme`} variant={needs ? "orange" : "neutral"} />
        </HStack>
      </HStack>

      {tab === "schedule" ? (
        weeks.length === 0
          ? <EmptyState title="No emails planned yet">{canEdit ? "Press “Plan ahead” to lay out every Sunday and Thursday, then add the themes and products." : "Nothing has been planned yet."}</EmptyState>
          : weeks.map(([start, rows]) => (
            <VStack key={start} gap={2}>
              <Text type="label" color="secondary">{weekLabel(start, today)}</Text>
              {rows.map((e) => {
                const blank = isBlank(e), d = new Date(`${e.send_on}T12:00:00Z`);
                return (
                  <div key={e.id} className={`${blank ? s.dashed : ""} ${e.send_on < today ? s.past : ""}`}>
                    <Card padding={4}>
                      <HStack wrap="nowrap" align="start" gap={4}>
                        <div className={`${s.weekDate} ${e.send_on === today ? s.weekDateToday : ""}`}>
                          <Text size="xsm" weight="semibold" color="inherit">{d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })}</Text>
                          <div><Text size="xl" weight="semibold" color="inherit">{d.getUTCDate()}</Text></div>
                          <Text size="xsm" color="inherit">{d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}</Text>
                        </div>
                        <div className={s.rowGrow}>
                          <VStack gap={2}>
                            <HStack justify="between" wrap="wrap" gap={2}>
                              <VStack gap={0}>
                                <Text weight="semibold" color={e.name ? "primary" : "secondary"}>{e.name || "No theme yet"}</Text>
                                {e.subject && <Text size="sm" color="secondary" maxLines={1}>{e.subject}</Text>}
                              </VStack>
                              <HStack gap={2} wrap="nowrap">
                                <StatusMenu item={e} canEdit={canEdit} change={setEmailStatus} />
                                {canEdit
                                  ? <EmailEditor email={e} owners={owners} trigger={{ label: "Edit", variant: "ghost", size: "sm", icon: "pencil" }} />
                                  : <Button label="View" variant="ghost" size="sm" onClick={() => setView(e)} />}
                              </HStack>
                            </HStack>
                            <Chips e={e} />
                            <HStack gap={4} wrap="wrap" align="center">
                              <HStack gap={1} align="center"><Icon icon={FileText} size="sm" color="secondary" /><Text size="xsm" color="secondary">{e.copy ? "Copy added" : "No copy yet"}</Text></HStack>
                              {e.links.length > 0 && <HStack gap={1} align="center"><Icon icon={Link2} size="sm" color="secondary" /><Text size="xsm" color="secondary">{e.links.length} link{e.links.length === 1 ? "" : "s"}</Text></HStack>}
                              {e.owner_id && <HStack gap={1} align="center"><Avatar name={ownerName(owners, e.owner_id)} size="xsm" tooltip={false} /><Text size="xsm" color="secondary">{ownerName(owners, e.owner_id)}</Text></HStack>}
                              {!canEdit && e.copy && <Button label="Read copy" variant="ghost" size="sm" onClick={() => setView(e)} />}
                            </HStack>
                          </VStack>
                        </div>
                      </HStack>
                    </Card>
                  </div>
                );
              })}
            </VStack>
          ))
      ) : products.length === 0 ? (
        <EmptyState title="No products yet">Add products to an email when you edit it, and they show up here.</EmptyState>
      ) : (
        <Card padding={0}>
          <div className={s.scroll}>
            <DataTable rows={products} rowKey={(p) => p.key} cols={[
              { label: "Product", render: (p) => {
                const close = p.dates.some((d, i) => i > 0 && daysBetween(p.dates[i - 1], d) < 7);
                return (
                  <VStack gap={0.5}>
                    {p.url ? <Link href={p.url} target="_blank" rel="noopener noreferrer" size="sm">{p.name}</Link> : <Text size="sm" weight="semibold">{p.name}</Text>}
                    {close && <div><Badge label="twice within a week" variant="orange" /></div>}
                  </VStack>
                );
              } },
              { label: "Planned on", render: (p) => <HStack gap={1} wrap="wrap">{p.dates.map((d) => <Badge key={d} label={dateLabel(d)} variant={d < today ? "neutral" : "teal"} />)}</HStack> },
              { label: "Next", render: (p) => <Text size="sm">{p.next ? dateLabel(p.next) : "—"}</Text> },
              { label: "Last sent", render: (p) => <Text size="sm" color="secondary">{p.last ? dateLabel(p.last) : "never"}</Text> },
            ]} />
          </div>
        </Card>
      )}

      <Drawer isOpen={!!view} onOpenChange={(o) => !o && setView(null)} label="Email" width={440} padding={0}>
        <DrawerHeader title={view ? `Email · ${dateLabel(view.send_on, true)}` : ""} onOpenChange={(o) => !o && setView(null)} />
        <div className={dlg.drawerBody}>
          {view && (
            <VStack gap={3}>
              <Heading level={3}>{view.name || "No theme yet"}</Heading>
              {view.subject && <Text size="sm"><Text weight="semibold">Subject:</Text> {view.subject}</Text>}
              <Text size="sm">Owner: {ownerName(owners, view.owner_id)}</Text>
              <Chips e={view} max={30} />
              {view.products.some((p) => p.url || p.note) && (
                <VStack gap={0.5}>
                  {view.products.filter((p) => p.url || p.note).map((p, i) => (
                    <Text key={i} size="xsm" color="secondary">{p.name}{p.note ? `: ${p.note}` : ""}{p.url ? <> · <Link href={p.url} target="_blank" rel="noopener noreferrer" size="xsm">link</Link></> : null}</Text>
                  ))}
                </VStack>
              )}
              {view.copy && <Card padding={3}><Text size="sm"><span className={s.pre}>{view.copy}</span></Text></Card>}
              {view.notes && <Text size="sm" color="secondary"><span className={s.pre}>{view.notes}</span></Text>}
              <LinkChips links={view.links} empty="No links." />
            </VStack>
          )}
        </div>
      </Drawer>
    </VStack>
  );
}
