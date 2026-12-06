"use client";
import { useEffect, useState } from "react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { RowList } from "@/components/ui";
import s from "./dialog.module.css";

export type Recipient = { name: string; email: string; active: boolean };
type Candidate = { name: string | null; email: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Recipients with name, email and an on/off switch. Edits stay local until the form's Save button is pressed. */
export default function RecipientsManager({ initial, candidates }: { initial: Recipient[]; candidates: Candidate[] }) {
  const [list, setList] = useState(initial);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pick, setPick] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dirty = JSON.stringify(list) !== JSON.stringify(initial);
  // Warn before closing or reloading the tab with unsaved recipient changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const open = (i: number | "new") => {
    const r = i === "new" ? { name: "", email: "" } : list[i];
    setName(r.name); setEmail(r.email); setPick(null); setError(null); setEditing(i);
  };
  const available = candidates.filter((c) => !list.some((r) => r.email === c.email.toLowerCase()));

  const submit = () => {
    const addr = email.trim().toLowerCase();
    if (!EMAIL.test(addr)) return setError("Enter a valid email address.");
    if (list.some((r, i) => r.email === addr && i !== editing)) return setError("That email is already in the list.");
    if (editing === "new" && list.length >= 25) return setError("Maximum 25 recipients.");
    const next = { name: name.trim(), email: addr, active: editing === "new" ? true : list[editing as number].active };
    setList(editing === "new" ? [...list, next] : list.map((r, i) => (i === editing ? next : r)));
    setEditing(null);
  };

  return (
    <VStack gap={3}>
      <input type="hidden" name="recipients" value={JSON.stringify(list)} />
      <HStack justify="between" wrap="wrap" gap={2}>
        <VStack gap={0.5}>
          <Text weight="semibold">Recipients</Text>
          <Text size="sm" color="secondary">{list.filter((r) => r.active).length} active of {list.length}{dirty && " · unsaved changes, press Save settings"}</Text>
        </VStack>
        <Button label="Add recipient" variant="secondary" size="sm" icon={<Icon icon={Plus} size="sm" />} onClick={() => open("new")} />
      </HStack>

      {list.length === 0 && <Banner status="warning" title="No recipients" description="The daily email won’t be sent until you add one." collapsible={false} />}

      {list.length > 0 && (
        <RowList>
          {list.map((r, i) => (
            <HStack key={r.email} justify="between" gap={3} padding={3} wrap="nowrap">
              <HStack gap={3} wrap="nowrap">
                <Avatar name={r.name || r.email} size="md" tooltip={false} />
                <VStack gap={0}>
                  <Text size="sm" weight="semibold" maxLines={1}>{r.name || <Text color="secondary">No name</Text>}</Text>
                  <Text size="xsm" color="secondary" maxLines={1}>{r.email}</Text>
                </VStack>
              </HStack>
              <HStack gap={1} wrap="nowrap">
                <Switch label={`Send to ${r.email}`} isLabelHidden value={r.active} onChange={(on) => setList(list.map((x, j) => (j === i ? { ...x, active: on } : x)))} />
                <IconButton label={`Edit ${r.email}`} variant="ghost" icon={<Icon icon={Pencil} />} onClick={() => open(i)} />
                <IconButton label={`Remove ${r.email}`} variant="ghost" icon={<Icon icon={Trash2} />} onClick={() => setList(list.filter((_, j) => j !== i))} />
              </HStack>
            </HStack>
          ))}
        </RowList>
      )}

      <Drawer isOpen={editing !== null} onOpenChange={(o) => !o && setEditing(null)} label={editing === "new" ? "Add recipient" : "Edit recipient"} width={420} padding={0} purpose="form">
        <DrawerHeader title={editing === "new" ? "Add recipient" : "Edit recipient"} onOpenChange={(o) => !o && setEditing(null)} />
        <div className={s.drawerBody}>
          <VStack gap={4}>
            {editing === "new" && available.length > 0 && (
              <Selector label="Pick from portal users" placeholder="Optional" hasSearch hasClear value={pick}
                options={available.map((c) => ({ value: c.email, label: c.name ? `${c.name} (${c.email})` : c.email }))}
                onChange={(v) => { setPick(v); const c = available.find((x) => x.email === v); if (c) { setName(c.name ?? ""); setEmail(c.email); } }} />
            )}
            <TextInput label="Name" description="Used in the greeting: “Hello Ovais,”. Leave blank to use the email." value={name} onChange={setName} onEnter={submit} />
            <TextInput label="Email" type="email" isRequired value={email} onChange={(v) => { setEmail(v); setError(null); }} onEnter={submit}
              status={error ? { type: "error", message: error } : undefined} />
            <Button label={editing === "new" ? "Add to list" : "Update"} width="100%" onClick={submit} />
            <Text size="xsm" color="secondary">Changes apply when you press Save settings on the page.</Text>
          </VStack>
        </div>
      </Drawer>
    </VStack>
  );
}
