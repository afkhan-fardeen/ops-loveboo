"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Link2 } from "lucide-react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useNotify } from "@/lib/notify";
import { dateLabel } from "@/lib/format";
import { ITEM_STATUSES, ITEM_TYPES, colourFor, isOverdue, label, ownerName, type Item } from "@/lib/mkt";
import { setItemStatus } from "@/app/(app)/marketing/actions";
import { Dot, badgeVariant } from "../ui";
import s from "../marketing.module.css";
import { typeIcon } from "./typeIcons";
import type { ViewProps } from "./types";

/** Kanban board: one column per status. Editors drag a card to another column to change its status. */
export default function BoardView({ campaigns, items, owners, colourBy, canEdit, today, onSelect }: ViewProps) {
  const router = useRouter();
  const notify = useNotify();
  const [, start] = useTransition();
  const [moved, setMoved] = useState<Record<string, string>>({});
  const [over, setOver] = useState<string | null>(null);
  useEffect(() => setMoved({}), [items]);

  const statusOf = (i: Item) => moved[i.id] ?? i.status;
  const drop = (status: string, id: string) => {
    setOver(null);
    const item = items.find((i) => i.id === id);
    if (!canEdit || !item || statusOf(item) === status) return;
    setMoved((m) => ({ ...m, [id]: status }));
    start(async () => {
      const r = await setItemStatus(id, status);
      notify.result(r);
      if (!r.ok) setMoved((m) => { const n = { ...m }; delete n[id]; return n; });
      router.refresh();
    });
  };
  const cmp = (a: Item, b: Item) => ((a.due_on ?? a.live_on ?? "9999") < (b.due_on ?? b.live_on ?? "9999") ? -1 : 1);

  return (
    <div className={s.board}>
      {ITEM_STATUSES.map((st) => {
        const list = items.filter((i) => statusOf(i) === st.value).sort(cmp);
        return (
          <div key={st.value} className={`${s.col} ${over === st.value ? s.colOver : ""}`}
            onDragOver={(e) => { if (canEdit) { e.preventDefault(); setOver(st.value); } }} onDragLeave={() => setOver((o) => (o === st.value ? null : o))}
            onDrop={(e) => { e.preventDefault(); drop(st.value, e.dataTransfer.getData("text/plain")); }}>
            <div style={{ padding: "2px 4px 10px" }}><HStack justify="between"><Badge label={st.label} variant={badgeVariant(st.color)} /><Text size="xsm" weight="semibold" color="secondary">{list.length}</Text></HStack></div>
            <VStack gap={2}>
              {list.map((i) => {
                const c = campaigns.find((x) => x.id === i.campaign_id);
                const colour = colourFor(colourBy, i, c, owners);
                const od = isOverdue({ status: statusOf(i) as Item["status"], due_on: i.due_on }, today);
                return (
                  <div key={i.id} className={s.card} draggable={canEdit} onDragStart={(e) => e.dataTransfer.setData("text/plain", i.id)}
                    onClick={() => onSelect({ kind: "due", id: i.id })} style={{ cursor: canEdit ? "grab" : "pointer", borderLeft: `4px solid ${colour}` }}>
                    <VStack gap={1}>
                      <HStack gap={1.5} wrap="nowrap"><span style={{ color: colour, display: "inline-flex" }}><Icon icon={typeIcon(i.type)} size="sm" /></span><Text size="xsm" color="secondary" weight="semibold" maxLines={1}>{label(ITEM_TYPES, i.type)}</Text></HStack>
                      <Text size="sm" weight="semibold" maxLines={2}>{i.title}</Text>
                      {c && <HStack gap={1.5} wrap="nowrap"><Dot colour={c.colour} /><Text size="xsm" color="secondary" maxLines={1}>{c.name}</Text></HStack>}
                      <HStack justify="between" wrap="nowrap">
                        <span className={od ? s.err : undefined}><Text size="xsm" weight={od ? "semibold" : "normal"} color={od ? "inherit" : "secondary"}>{i.due_on ? `Due ${dateLabel(i.due_on)}` : i.live_on ? `Live ${dateLabel(i.live_on)}` : "No date"}{od ? " · overdue" : ""}</Text></span>
                        <HStack gap={1.5} wrap="nowrap">
                          {i.links.length > 0 && <HStack gap={0.5}><Icon icon={Link2} size="sm" color="secondary" /><Text size="xsm" color="secondary">{i.links.length}</Text></HStack>}
                          {i.owner_id && <Avatar name={ownerName(owners, i.owner_id)} size="xsm" />}
                        </HStack>
                      </HStack>
                    </VStack>
                  </div>
                );
              })}
              {list.length === 0 && <div style={{ textAlign: "center" }}><Text size="xsm" color="secondary">{canEdit ? "Drop a card here" : "Nothing here"}</Text></div>}
            </VStack>
          </div>
        );
      })}
    </div>
  );
}
