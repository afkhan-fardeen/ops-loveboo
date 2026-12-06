"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Pencil, Plus } from "lucide-react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import SubmitButton from "@/components/SubmitButton";
import dlg from "@/components/dialog.module.css";
import { useNotify } from "@/lib/notify";
import LinksField from "./LinksField";
import MarketsField from "./MarketsField";
import { FormArea, FormDate, FormSelect, FormText } from "./fields";
import { badgeVariant } from "./ui";
import s from "./marketing.module.css";
import { deleteCampaign, deleteItem, saveCampaign, saveItem, setItemStatus, type Result } from "@/app/(app)/marketing/actions";
import { CAMPAIGN_STATUSES, COLOURS, ITEM_STATUSES, ITEM_TYPES, KINDS, itemStatus, type Campaign, type Item, type Owner } from "@/lib/mkt";

const ownerOptions = (owners: Owner[]) => owners.map((o) => ({ value: o.id, label: o.name ? `${o.name} (${o.email})` : o.email }));
const opts = (list: readonly { value: string; label: string }[]) => list.map((x) => ({ value: x.value, label: x.label }));

export type Trigger = { label: string; variant?: "primary" | "secondary" | "ghost"; size?: "sm" | "md"; icon?: "plus" | "pencil" };
export const TriggerButton = ({ t, onClick }: { t: Trigger; onClick: () => void }) => (
  <Button label={t.label} variant={t.variant ?? "secondary"} size={t.size ?? "md"} onClick={onClick}
    icon={t.icon === "pencil" ? <Icon icon={Pencil} size="sm" /> : t.icon === "plus" ? <Icon icon={Plus} size="sm" /> : undefined} />
);

/** Open state shared by the editors: self-managed with a trigger, or controlled from outside (calendar quick-add). */
function useOpen(controlled?: { open: boolean; onClose: () => void }) {
  const [state, setState] = useState(false);
  const open = controlled ? controlled.open : state;
  const setOpen = (v: boolean) => (controlled ? !v && controlled.onClose() : setState(v));
  return [open, setOpen] as const;
}

export function EditorFooter({ pending, onCancel }: { pending: boolean; onCancel: () => void }) {
  return (
    <HStack justify="end" gap={2}>
      <Button label="Cancel" variant="ghost" onClick={onCancel} />
      <Button label="Save" type="submit" isLoading={pending} />
    </HStack>
  );
}

/** Create or edit a campaign / event in a side drawer. Rights are enforced again on the server. */
export function CampaignEditor({ campaign, owners, trigger, controlled, prefill }: {
  campaign?: Campaign; owners: Owner[]; trigger?: Trigger; controlled?: { open: boolean; onClose: () => void }; prefill?: { starts_on?: string; ends_on?: string };
}) {
  const [open, setOpen] = useOpen(controlled);
  const [pending, start] = useTransition();
  const [kind, setKind] = useState<string>(campaign?.kind ?? "campaign");
  const [colour, setColour] = useState(campaign?.colour ?? COLOURS[0]);
  const router = useRouter();
  const notify = useNotify();

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      const r: Result = await saveCampaign(form);
      notify.result(r);
      if (r.ok) { setOpen(false); if (!campaign && r.id) router.push(`/marketing/campaigns/${r.id}`); else router.refresh(); }
    });
  };

  return (
    <>
      {trigger && <TriggerButton t={trigger} onClick={() => setOpen(true)} />}
      <Drawer isOpen={open} onOpenChange={setOpen} label={campaign ? "Edit campaign" : "New campaign or event"} width={520} padding={0} purpose="form">
        <DrawerHeader title={campaign ? "Edit campaign" : "New campaign or event"} onOpenChange={setOpen} />
        <div className={dlg.drawerBody}>
          {open && (
            <VStack gap={6}>
              <form onSubmit={submit}>
                <VStack gap={4}>
                  <input type="hidden" name="id" value={campaign?.id ?? ""} />
                  <input type="hidden" name="colour" value={colour} />
                  <FormText name="name" label="Name" placeholder="e.g. Black Friday" isRequired defaultValue={campaign?.name} maxLength={120} hasAutoFocus />
                  <div className={s.grid2}>
                    <FormSelect name="kind" label="Type" options={opts(KINDS)} defaultValue={campaign?.kind ?? "campaign"} onValue={(v) => setKind(v || "campaign")} />
                    <FormSelect name="status" label="Status" options={opts(CAMPAIGN_STATUSES)} defaultValue={campaign?.status ?? "planned"} />
                  </div>
                  <div className={kind === "key_date" ? undefined : s.grid2}>
                    <FormDate name="starts_on" label={kind === "key_date" ? "Date" : "Starts"} isRequired defaultValue={campaign?.starts_on ?? prefill?.starts_on} />
                    {kind !== "key_date" && <FormDate name="ends_on" label="Ends" isRequired defaultValue={campaign?.ends_on ?? prefill?.ends_on ?? prefill?.starts_on} />}
                  </div>
                  <VStack gap={1.5}>
                    <Text size="sm" weight="medium">Colour on the calendar</Text>
                    <div className={s.swatches}>
                      {COLOURS.map((c) => (
                        <button key={c} type="button" aria-label={`Colour ${c}`} aria-pressed={colour === c} onClick={() => setColour(c)}
                          className={`${s.swatch} ${colour === c ? s.swatchOn : ""}`} style={{ background: c }} />
                      ))}
                    </div>
                  </VStack>
                  <FormSelect name="owner_id" label="Owner" options={ownerOptions(owners)} defaultValue={campaign?.owner_id} hasClear hasSearch placeholder="Unassigned" />
                  <MarketsField initial={campaign?.markets ?? []} />
                  <FormText name="offer" label="Offer or code" placeholder="e.g. 30% off sitewide, code BLACK30" defaultValue={campaign?.offer} maxLength={200} />
                  <FormArea name="brief" label="Brief" rows={4} placeholder="What is this, who is it for, what do we want people to do?" defaultValue={campaign?.brief} maxLength={4000} />
                  <LinksField initial={campaign?.links ?? []} description="Drive folder, landing page, Klaviyo campaign…" />
                  <EditorFooter pending={pending} onCancel={() => setOpen(false)} />
                </VStack>
              </form>
              {campaign && (
                <form action={deleteCampaign}>
                  <input type="hidden" name="id" value={campaign.id} />
                  <SubmitButton label="Delete this campaign" variant="destructive" size="sm" confirm={`Delete “${campaign.name}” and all its deliverables? This can’t be undone.`} confirmLabel="Delete campaign" />
                </form>
              )}
            </VStack>
          )}
        </div>
      </Drawer>
    </>
  );
}

/** Create or edit a deliverable (banner, post, email…) in a side drawer. */
export function ItemEditor({ item, campaigns, owners, defaultCampaignId, back = "/marketing", trigger, controlled, prefill }: {
  item?: Item; campaigns: { id: string; name: string }[]; owners: Owner[]; defaultCampaignId?: string; back?: string; trigger?: Trigger;
  controlled?: { open: boolean; onClose: () => void }; prefill?: { due_on?: string; live_on?: string };
}) {
  const [open, setOpen] = useOpen(controlled);
  const [pending, start] = useTransition();
  const router = useRouter();
  const notify = useNotify();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      const r = await saveItem(form);
      notify.result(r);
      if (r.ok) { setOpen(false); router.refresh(); }
    });
  };
  return (
    <>
      {trigger && <TriggerButton t={trigger} onClick={() => setOpen(true)} />}
      <Drawer isOpen={open} onOpenChange={setOpen} label={item ? "Edit deliverable" : "New deliverable"} width={520} padding={0} purpose="form">
        <DrawerHeader title={item ? "Edit deliverable" : "New deliverable"} onOpenChange={setOpen} />
        <div className={dlg.drawerBody}>
          {open && (
            <VStack gap={6}>
              <form onSubmit={submit}>
                <VStack gap={4}>
                  <input type="hidden" name="id" value={item?.id ?? ""} />
                  <FormText name="title" label="Title" placeholder="e.g. Homepage banner, desktop + mobile" isRequired defaultValue={item?.title} maxLength={160} hasAutoFocus />
                  <FormSelect name="campaign_id" label="Campaign" options={campaigns.map((c) => ({ value: c.id, label: c.name }))} defaultValue={item?.campaign_id ?? defaultCampaignId} hasClear hasSearch placeholder="Not part of a campaign" />
                  <div className={s.grid2}>
                    <FormSelect name="type" label="Type" options={opts(ITEM_TYPES)} defaultValue={item?.type ?? "banner"} />
                    <FormSelect name="status" label="Status" options={opts(ITEM_STATUSES)} defaultValue={item?.status ?? "todo"} />
                  </div>
                  <div className={s.grid2}>
                    <FormDate name="due_on" label="Due" description="When the work is needed" defaultValue={item?.due_on ?? prefill?.due_on ?? ""} />
                    <FormDate name="live_on" label="Goes live" description="When it is published" defaultValue={item?.live_on ?? prefill?.live_on ?? ""} />
                  </div>
                  <FormSelect name="owner_id" label="Owner" options={ownerOptions(owners)} defaultValue={item?.owner_id} hasClear hasSearch placeholder="Unassigned" />
                  <MarketsField initial={item?.markets ?? []} />
                  <LinksField initial={item?.links ?? []} description="the file or folder in Drive" />
                  <FormArea name="notes" label="Notes" rows={3} defaultValue={item?.notes} maxLength={4000} />
                  <EditorFooter pending={pending} onCancel={() => setOpen(false)} />
                </VStack>
              </form>
              {item && (
                <form action={deleteItem}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="back" value={back} />
                  <SubmitButton label="Delete this deliverable" variant="destructive" size="sm" confirm={`Delete “${item.title}”? This can’t be undone.`} confirmLabel="Delete" />
                </form>
              )}
            </VStack>
          )}
        </div>
      </Drawer>
    </>
  );
}

/** A status badge. For people who can edit, clicking it opens a menu to change the status in one step. */
export function StatusMenu({ item, canEdit, change = setItemStatus }: { item: Pick<Item, "id" | "status">; canEdit: boolean; change?: (id: string, status: string) => Promise<Result> }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const notify = useNotify();
  const st = itemStatus(item.status);
  if (!canEdit) return <Badge label={st.label} variant={badgeVariant(st.color)} />;
  return (
    <DropdownMenu
      hasChevron={false}
      renderTrigger={(p) => (
        <button type="button" {...p} className={s.badgeBtn} aria-label={`Status: ${st.label}. Change status`}>
          <Badge label={pending ? "…" : st.label} variant={badgeVariant(st.color)} icon={<Icon icon={ChevronDown} size="sm" />} />
        </button>
      )}
      items={ITEM_STATUSES.map((o) => ({
        label: o.label, isDisabled: o.value === item.status,
        onClick: () => start(async () => { const r = await change(item.id, o.value); notify.result(r); if (r.ok) router.refresh(); }),
      }))}
    />
  );
}
