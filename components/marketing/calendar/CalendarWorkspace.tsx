"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import dlg from "@/components/dialog.module.css";
import { addDays, dateLabel } from "@/lib/format";
import { COLOUR_BY, ITEM_STATUSES, ITEM_TYPES, addMonths, campaignState, isOpen, isOverdue, monthStart, type Campaign, type ColourBy, type Email, type Item, type Owner } from "@/lib/mkt";
import { CampaignEditor, ItemEditor } from "../Editors";
import { EmailEditor } from "../emails/EmailEditor";
import BoardView from "./BoardView";
import DetailDrawer from "./DetailDrawer";
import FcCalendar, { type FcHandle } from "./FcCalendar";
import TimelineView, { timelineRange, type Scale } from "./TimelineView";
import { VIEWS, type Sel, type ViewKey } from "./types";

type Filters = { campaign: string; type: string; status: string; owner: string; market: string; q: string };
const NONE: Filters = { campaign: "", type: "", status: "", owner: "", market: "", q: "" };
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

/** The planning workspace: six ways to look at the same plan, shared filters, colour options, and quick actions for editors. */
export default function CalendarWorkspace({ campaigns, items, emails, owners, canEdit, today }: { campaigns: Campaign[]; items: Item[]; emails: Email[]; owners: Owner[]; canEdit: boolean; today: string }) {
  const [small, setSmall] = useState(false);
  useEffect(() => { const m = window.matchMedia("(max-width: 640px)"); const f = () => setSmall(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const [view, setView] = useState<ViewKey>("month");
  const [f, setF] = useState<Filters>(NONE);
  const [colourBy, setColourBy] = useState<ColourBy>("campaign");
  const [showItems, setShowItems] = useState(true);
  const [sel, setSel] = useState<Sel>(null);
  const [title, setTitle] = useState("");
  const [anchor, setAnchor] = useState(monthStart(today));
  const [scale, setScale] = useState<Scale>("weeks");
  const [quick, setQuick] = useState<string | null>(null);
  const [editor, setEditor] = useState<{ kind: "campaign" | "item" | "email"; prefill: Record<string, string>; key: number } | null>(null);
  const fc = useRef<FcHandle>(null);

  useEffect(() => {
    const v = get("mkt_view") as ViewKey | null, c = get("mkt_colour") as ColourBy | null;
    if (v && VIEWS.some((x) => x.value === v)) setView(v); else if (window.matchMedia("(max-width: 640px)").matches) setView("agenda");
    if (c && COLOUR_BY.some((x) => x.value === c)) setColourBy(c);
  }, []);
  const changeView = (v: string) => { setView(v as ViewKey); put("mkt_view", v); };
  const changeColour = (v: string | null) => { if (v) { setColourBy(v as ColourBy); put("mkt_colour", v); } };

  const markets = useMemo(() => [...new Set([...campaigns.flatMap((c) => c.markets), ...items.flatMap((i) => i.markets)])].sort(), [campaigns, items]);
  const { fCampaigns, fItems, fEmails } = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const cOf = (id: string | null) => campaigns.find((c) => c.id === id);
    const campOk = (c: Campaign) => (!f.campaign || c.id === f.campaign) && (!f.market || c.markets.includes(f.market)) && (!f.owner || c.owner_id === f.owner)
      && (!q || `${c.name} ${c.offer} ${c.markets.join(" ")}`.toLowerCase().includes(q));
    const itemOk = (i: Item) => {
      const c = cOf(i.campaign_id);
      return (!f.campaign || i.campaign_id === f.campaign) && (!f.type || i.type === f.type) && (!f.status || i.status === f.status) && (!f.owner || i.owner_id === f.owner)
        && (!f.market || i.markets.includes(f.market) || !!c?.markets.includes(f.market)) && (!q || `${i.title} ${i.notes} ${c?.name ?? ""} ${i.markets.join(" ")}`.toLowerCase().includes(q));
    };
    // Emails aren't part of a campaign or a market: they follow the type, status, owner and search filters.
    const emailOk = (e: Email) => !f.campaign && (!f.type || f.type === "email") && (!f.status || e.status === f.status) && (!f.owner || e.owner_id === f.owner)
      && (!q || `${e.name} ${e.subject} ${e.products.map((p) => p.name).join(" ")}`.toLowerCase().includes(q));
    return { fCampaigns: campaigns.filter(campOk), fItems: items.filter(itemOk), fEmails: emails.filter(emailOk) };
  }, [campaigns, items, emails, f]);

  const week = addDays(today, 7);
  const stats = {
    live: campaigns.filter((c) => c.status !== "cancelled" && campaignState(c, today) === "live").length,
    due: items.filter((i) => isOpen(i.status) && i.due_on && i.due_on >= today && i.due_on <= week).length,
    overdue: items.filter((i) => isOverdue(i, today)).length,
  };
  const filtered = Object.values(f).some(Boolean);
  const set = (k: keyof Filters) => (v: string | null) => setF({ ...f, [k]: v ?? "" });
  const opt = (list: readonly { value: string; label: string }[]) => list.map((x) => ({ value: x.value, label: x.label }));

  const isFc = view === "month" || view === "week" || view === "agenda" || view === "year";
  const range = timelineRange(anchor, scale);
  const monthLabel = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
  const heading = isFc ? title : view === "timeline" ? `${monthLabel(range.start)} – ${monthLabel(range.end)}` : `Board · ${fItems.length} deliverable${fItems.length === 1 ? "" : "s"}`;
  const step = scale === "weeks" ? 1 : 6;
  const nav = (dir: -1 | 1) => (isFc ? (dir < 0 ? fc.current?.prev() : fc.current?.next()) : setAnchor(addMonths(anchor, dir * step)));
  const goToday = () => (isFc ? fc.current?.today() : setAnchor(monthStart(today)));
  const pick = campaigns.map((c) => ({ id: c.id, name: c.name }));
  const open = (kind: "campaign" | "item" | "email", prefill: Record<string, string>) => { setQuick(null); setEditor({ kind, prefill, key: Date.now() }); };

  const shared = { campaigns: fCampaigns, items: fItems, owners, colourBy, canEdit, today, onSelect: setSel };

  return (
    <VStack gap={4}>
      <HStack justify="between" align="center" wrap="wrap" gap={3}>
        <HStack gap={2} wrap="nowrap">
          {view !== "board" && <>
            <IconButton label="Previous" variant="secondary" icon={<Icon icon={ChevronLeft} />} onClick={() => nav(-1)} />
            <IconButton label="Next" variant="secondary" icon={<Icon icon={ChevronRight} />} onClick={() => nav(1)} />
            <Button label="Today" variant="secondary" onClick={goToday} />
          </>}
          <Heading level={2}>{heading}</Heading>
        </HStack>
        <HStack gap={3}>
          {view === "timeline" && (
            <SegmentedControl label="Timeline length" size="sm" value={scale} onChange={(v) => setScale(v as Scale)}>
              <SegmentedControlItem value="weeks" label="3 months" />
              <SegmentedControlItem value="months" label="12 months" />
            </SegmentedControl>
          )}
          {small
            ? <Selector label="View" isLabelHidden value={view} onChange={(v) => changeView(v)} options={opt(VIEWS)} width={140} />
            : <SegmentedControl label="View" value={view} onChange={changeView}>{VIEWS.map((v) => <SegmentedControlItem key={v.value} value={v.value} label={v.label} />)}</SegmentedControl>}
        </HStack>
      </HStack>

      <HStack gap={2} wrap="wrap" align="end">
        <TextInput label="Search" isLabelHidden placeholder="Search" startIcon="search" hasClear size="sm" value={f.q} onChange={(v) => setF({ ...f, q: v })} width={170} />
        <Selector label="Campaign" isLabelHidden size="sm" placeholder="All campaigns" options={campaigns.map((c) => ({ value: c.id, label: c.name }))} value={f.campaign || null} onChange={set("campaign")} hasClear hasSearch width={180} />
        <Selector label="Deliverable type" isLabelHidden size="sm" placeholder="All types" options={opt(ITEM_TYPES)} value={f.type || null} onChange={set("type")} hasClear width={150} />
        <Selector label="Status" isLabelHidden size="sm" placeholder="All statuses" options={opt(ITEM_STATUSES)} value={f.status || null} onChange={set("status")} hasClear width={150} />
        <Selector label="Owner" isLabelHidden size="sm" placeholder="All owners" options={owners.map((o) => ({ value: o.id, label: o.name || o.email }))} value={f.owner || null} onChange={set("owner")} hasClear hasSearch width={160} />
        <Selector label="Market" isLabelHidden size="sm" placeholder="All markets" options={markets.map((m) => ({ value: m, label: m }))} value={f.market || null} onChange={set("market")} hasClear hasSearch width={150} />
        {filtered && <Button label="Clear" size="sm" variant="ghost" onClick={() => setF(NONE)} />}
        <HStack gap={3} align="center">
          <HStack gap={1.5} align="center"><Text size="sm" color="secondary">Colour by</Text><Selector label="Colour deliverables by" isLabelHidden size="sm" options={opt(COLOUR_BY)} value={colourBy} onChange={(v) => changeColour(v)} width={130} /></HStack>
          {isFc && <Switch label="Deliverables" value={showItems} onChange={setShowItems} />}
        </HStack>
      </HStack>

      <HStack gap={2} wrap="wrap">
        <Badge label={`${stats.live} live now`} variant="teal" />
        <Badge label={`${stats.due} due in 7 days`} variant="blue" />
        <Badge label={`${stats.overdue} overdue`} variant={stats.overdue ? "red" : "neutral"} />
        {canEdit && isFc && view !== "agenda" && <Text size="xsm" color="secondary">Click a day to add. Drag across days to create a campaign. Drag anything to reschedule.</Text>}
      </HStack>

      {isFc
        ? <Card padding={3}><FcCalendar ref={fc} view={view as "month" | "week" | "agenda" | "year"} {...shared} emails={fEmails} showItems={showItems} onTitle={setTitle}
            onQuickAdd={setQuick} onCreateRange={(a, b) => open("campaign", { starts_on: a, ends_on: b })} /></Card>
        : view === "timeline" ? <TimelineView {...shared} anchor={anchor} scale={scale} /> : <BoardView {...shared} />}

      <Text size="xsm" color="secondary">
        {view === "timeline"
          ? "Bars are campaigns. Diamonds are due dates, dots are go-live dates; a red outline means overdue. Today is the green line."
          : view === "board" ? "Cards are deliverables, grouped by status." + (canEdit ? " Drag a card to another column to change its status." : "")
          : "Bands are campaigns and events. Small chips are deliverables: Due is when the work is needed, Live is when it goes out. Overdue work is in red."}
      </Text>

      <DetailDrawer sel={sel} onClose={() => setSel(null)} campaigns={campaigns} items={items} emails={emails} owners={owners} canEdit={canEdit} today={today} />

      <Dialog isOpen={!!quick} onOpenChange={(o) => !o && setQuick(null)} width={380} padding={0}>
        <DialogHeader title={quick ? dateLabel(quick, true) : ""} onOpenChange={(o) => !o && setQuick(null)} />
        <div className={dlg.body}>
          <VStack gap={2}>
            <Button label="New deliverable due this day" variant="secondary" width="100%" onClick={() => open("item", { due_on: quick! })} />
            <Button label="New deliverable going live this day" variant="secondary" width="100%" onClick={() => open("item", { live_on: quick! })} />
            <Button label="New email on this day" variant="secondary" width="100%" onClick={() => open("email", { send_on: quick! })} />
            <Button label="New campaign starting this day" width="100%" onClick={() => open("campaign", { starts_on: quick!, ends_on: quick! })} />
          </VStack>
        </div>
      </Dialog>
      {editor?.kind === "campaign" && <CampaignEditor key={editor.key} owners={owners} prefill={editor.prefill} controlled={{ open: true, onClose: () => setEditor(null) }} />}
      {editor?.kind === "email" && <EmailEditor key={editor.key} owners={owners} prefillDate={editor.prefill.send_on} controlled={{ open: true, onClose: () => setEditor(null) }} />}
      {editor?.kind === "item" && <ItemEditor key={editor.key} campaigns={pick} owners={owners} prefill={editor.prefill} back="/marketing/calendar" controlled={{ open: true, onClose: () => setEditor(null) }} />}
    </VStack>
  );
}
