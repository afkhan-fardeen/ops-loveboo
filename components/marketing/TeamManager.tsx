"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Plus, Wand2 } from "lucide-react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Selector } from "@astryxdesign/core/Selector";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { RowList } from "@/components/ui";
import dlg from "@/components/dialog.module.css";
import { useNotify } from "@/lib/notify";
import { addMember, setMarketingAccess } from "@/app/(app)/marketing/team/actions";
import { MODULES } from "@/lib/modules";
import { marketingAccess } from "@/lib/mkt";
import { FormSelect } from "./fields";
import s from "./marketing.module.css";

export type Member = { id: string; name: string | null; email: string; role: "admin" | "user"; modules: string[] };

const ACCESS = [
  { value: "none", label: "No access" },
  { value: "view", label: "Can view" },
  { value: "edit", label: "Can view and edit" },
];
const genPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(14)), (b) => chars[b % chars.length]).join("");
};

/** The people who can sign in, with their Marketing access in one dropdown, and a drawer to add someone new. */
export default function TeamManager({ members, meId }: { members: Member[]; meId: string }) {
  const router = useRouter();
  const notify = useNotify();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<{ name: string; email: string; password: string } | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const change = (id: string, level: string | null) => level && start(async () => { const r = await setMarketingAccess(id, level); notify.result(r); router.refresh(); });
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      const r = await addMember(form);
      notify.result(r);
      if (r.ok) { setCreated({ name: String(form.get("name")), email: String(form.get("email")), password: String(form.get("password")) }); router.refresh(); }
    });
  };
  const close = () => { setOpen(false); setCreated(null); setName(""); setEmail(""); setPassword(""); };
  const others = (m: Member) => MODULES.filter((x) => !("hidden" in x && x.hidden) && x.id !== "marketing" && (m.role === "admin" || m.modules.includes(x.id)));
  const signIn = "https://ops.loveboo.com/login";
  const details = created ? `Sign in: ${signIn}\nEmail: ${created.email}\nPassword: ${created.password}` : "";

  return (
    <VStack gap={4}>
      <HStack justify="between" wrap="wrap" gap={3}>
        <div style={{ maxWidth: 560 }}><Text size="sm" color="secondary">People who can sign in to the portal. Choose what each person can do in Marketing. Admins always can edit.</Text></div>
        <Button label="Add member" icon={<Icon icon={Plus} size="sm" />} onClick={() => { setPassword(genPassword()); setCreated(null); setOpen(true); }} />
      </HStack>

      <RowList>
        {members.map((m) => {
          const isAdmin = m.role === "admin";
          const extra = others(m);
          return (
            <HStack key={m.id} justify="between" wrap="wrap" padding={4} gap={3}>
              <HStack gap={3} wrap="nowrap">
                <Avatar name={m.name || m.email} size="md" tooltip={false} />
                <VStack gap={0.5}>
                  <HStack gap={1.5}>
                    <Text weight="semibold" maxLines={1}>{m.name || m.email}</Text>
                    {isAdmin && <Badge label="Admin" variant="info" />}
                    {m.id === meId && <Badge label="You" />}
                  </HStack>
                  <Text size="sm" color="secondary" maxLines={1}>{m.email}</Text>
                  {extra.length > 0 && <HStack gap={1} wrap="wrap">{extra.map((x) => <Badge key={x.id} label={x.name} />)}</HStack>}
                </VStack>
              </HStack>
              {isAdmin
                ? <Badge label="Marketing: always can edit" variant="teal" />
                : <Selector label={`Marketing access for ${m.name || m.email}`} isLabelHidden options={ACCESS} value={marketingAccess(m.modules)} onChange={(v) => change(m.id, v)} isDisabled={pending} width={210} />}
            </HStack>
          );
        })}
      </RowList>
      <Text size="xsm" color="secondary">To disable someone, change their role, or give them Reports or Events access, use <Text weight="semibold">Users</Text> in the sidebar.</Text>

      <Drawer isOpen={open} onOpenChange={(o) => !o && close()} label={created ? "Member added" : "Add a team member"} width={440} padding={0} purpose="form">
        <DrawerHeader title={created ? "Member added" : "Add a team member"} onOpenChange={(o) => !o && close()} />
        <div className={dlg.drawerBody}>
          {created ? (
            <VStack gap={4}>
              <Text size="sm">{created.name} can sign in now. Share these details with them privately, since the password isn’t shown again.</Text>
              <Card padding={3}>
                <VStack gap={1}>
                  <Text size="sm"><Text weight="semibold">Sign in:</Text> {signIn}</Text>
                  <Text size="sm"><Text weight="semibold">Email:</Text> {created.email}</Text>
                  <Text size="sm"><Text weight="semibold">Password:</Text> {created.password}</Text>
                </VStack>
              </Card>
              <HStack gap={2}>
                <Button label="Copy details" variant="secondary" icon={<Icon icon={Copy} size="sm" />}
                  onClick={() => navigator.clipboard.writeText(details).then(() => notify.ok("Details copied."), () => notify.err("Couldn’t copy."))} />
                <Button label="Done" onClick={close} />
              </HStack>
            </VStack>
          ) : (
            <form onSubmit={submit}>
              <VStack gap={4}>
                <TextInput label="Name" htmlName="name" placeholder="e.g. Sara Ali" value={name} onChange={setName} isRequired hasAutoFocus />
                <TextInput label="Work email" htmlName="email" type="email" placeholder="name@loveboo.com" value={email} onChange={setEmail} isRequired />
                <TextInput label="Password" htmlName="password" type="password" description="At least 10 characters. Share it with them privately." value={password} onChange={setPassword} isRequired autoComplete="new-password" />
                <div className={s.rowGrow}><Button label="Generate a strong password" variant="secondary" size="sm" icon={<Icon icon={Wand2} size="sm" />} onClick={() => setPassword(genPassword())} /></div>
                <FormSelect name="access" label="In Marketing they can" options={ACCESS.filter((a) => a.value !== "none")} defaultValue="view" />
                <HStack justify="end" gap={2}>
                  <Button label="Cancel" variant="ghost" onClick={close} />
                  <Button label="Add member" type="submit" isLoading={pending} />
                </HStack>
              </VStack>
            </form>
          )}
        </div>
      </Drawer>
    </VStack>
  );
}
