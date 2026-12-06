"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { VStack } from "@astryxdesign/core/VStack";
import SubmitButton from "@/components/SubmitButton";
import dlg from "@/components/dialog.module.css";
import { useNotify } from "@/lib/notify";
import LinksField from "../LinksField";
import { FormArea, FormDate, FormSelect, FormText } from "../fields";
import { EditorFooter, TriggerButton, type Trigger } from "../Editors";
import ProductsField from "./ProductsField";
import s from "../marketing.module.css";
import { deleteEmail, saveEmail } from "@/app/(app)/marketing/actions";
import { dateLabel } from "@/lib/format";
import { ITEM_STATUSES, type Email, type Owner } from "@/lib/mkt";

/** Add or edit one email: the date, the theme (e.g. "Mums & Babies"), the products to push, the copy and the links. */
export function EmailEditor({ email, owners, prefillDate, trigger, controlled }: {
  email?: Email; owners: Owner[]; prefillDate?: string; trigger?: Trigger; controlled?: { open: boolean; onClose: () => void };
}) {
  const [state, setState] = useState(false);
  const open = controlled ? controlled.open : state;
  const setOpen = (v: boolean) => (controlled ? !v && controlled.onClose() : setState(v));
  const [pending, start] = useTransition();
  const router = useRouter();
  const notify = useNotify();
  const title = email ? `Email · ${dateLabel(email.send_on, true)}` : "New email";
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => { const r = await saveEmail(form); notify.result(r); if (r.ok) { setOpen(false); router.refresh(); } });
  };
  return (
    <>
      {trigger && <TriggerButton t={trigger} onClick={() => setOpen(true)} />}
      <Drawer isOpen={open} onOpenChange={setOpen} label={title} width={520} padding={0} purpose="form">
        <DrawerHeader title={title} onOpenChange={setOpen} />
        <div className={dlg.drawerBody}>
          {open && (
            <VStack gap={6}>
              <form onSubmit={submit}>
                <VStack gap={4}>
                  <input type="hidden" name="id" value={email?.id ?? ""} />
                  <div className={s.grid2}>
                    <FormDate name="send_on" label="Send date" isRequired defaultValue={email?.send_on ?? prefillDate} />
                    <FormSelect name="status" label="Status" options={ITEM_STATUSES.map((x) => ({ value: x.value, label: x.label }))} defaultValue={email?.status ?? "todo"} />
                  </div>
                  <FormText name="name" label="Theme" placeholder="e.g. Mums & Babies" defaultValue={email?.name} maxLength={120} hasAutoFocus description="What this email is about. It is the name you see on the calendar." />
                  <FormText name="subject" label="Subject line" defaultValue={email?.subject} maxLength={200} />
                  <ProductsField initial={email?.products ?? []} />
                  <FormArea name="copy" label="Copy" rows={8} placeholder="Draft the email copy here, or link the doc below." defaultValue={email?.copy} maxLength={10000} />
                  <FormSelect name="owner_id" label="Owner" options={owners.map((o) => ({ value: o.id, label: o.name ? `${o.name} (${o.email})` : o.email }))} defaultValue={email?.owner_id} hasClear hasSearch placeholder="Unassigned" />
                  <LinksField initial={email?.links ?? []} description="Klaviyo campaign, Drive doc or design" />
                  <FormArea name="notes" label="Notes" rows={3} defaultValue={email?.notes} maxLength={4000} />
                  <EditorFooter pending={pending} onCancel={() => setOpen(false)} />
                </VStack>
              </form>
              {email && (
                <form action={deleteEmail}>
                  <input type="hidden" name="id" value={email.id} />
                  <input type="hidden" name="back" value="/marketing/emails" />
                  <SubmitButton label="Delete this email" variant="destructive" size="sm" confirm={`Delete the email on ${dateLabel(email.send_on, true)}${email.name ? ` (${email.name})` : ""}? This can’t be undone.`} confirmLabel="Delete" />
                </form>
              )}
            </VStack>
          )}
        </div>
      </Drawer>
    </>
  );
}
