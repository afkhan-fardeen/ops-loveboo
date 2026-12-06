"use client";
import { useState } from "react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { Copy, Plus, Wand2 } from "lucide-react";
import { useNotify } from "@/lib/notify";
import { EmptyState, RowList } from "./ui";
import SubmitButton from "./SubmitButton";
import s from "./dialog.module.css";

export type Profile = { id: string; email: string; name: string | null; role: "admin" | "user"; modules: string[]; active: boolean };
type Result = { ok: boolean; message: string };
type Action = (form: FormData) => Promise<Result>;
type ModuleDef = { id: string; name: string };

const ROLES = [{ value: "user", label: "User" }, { value: "admin", label: "Admin" }];
const genPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(14));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
};

/** Which modules a person can open. Each ticked one posts as a `modules` field. */
function ModuleChecks({ modules, initial }: { modules: ModuleDef[]; initial: string[] }) {
  const [selected, setSelected] = useState(initial);
  return (
    <VStack gap={2}>
      <Text size="sm" weight="medium">Module access</Text>
      {selected.map((id) => <input key={id} type="hidden" name="modules" value={id} />)}
      {modules.map((m) => (
        <CheckboxInput key={m.id} label={m.name} value={selected.includes(m.id)}
          onChange={(on) => setSelected(on ? [...selected, m.id] : selected.filter((x) => x !== m.id))} />
      ))}
    </VStack>
  );
}

function RoleField({ initial, isDisabled, description }: { initial: string; isDisabled?: boolean; description?: string }) {
  const [role, setRole] = useState(initial);
  return (
    <VStack gap={1}>
      <input type="hidden" name="role" value={role} />
      <Selector label="Role" options={ROLES} value={role} onChange={(v) => v && setRole(v)} isDisabled={isDisabled} />
      {description && <Text size="xsm" color="secondary">{description}</Text>}
    </VStack>
  );
}

export default function UsersManager({ users, meId, modules, createUser, updateUser, deleteUser }: {
  users: Profile[]; meId: string; modules: ModuleDef[]; createUser: Action; updateUser: Action; deleteUser: Action;
}) {
  const notify = useNotify();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Profile | null>(null);

  const shown = users.filter((u) =>
    (filter === "all" || (filter === "admin" ? u.role === "admin" : u.role === "user")) &&
    `${u.name ?? ""} ${u.email}`.toLowerCase().includes(query.trim().toLowerCase()));

  const run = (fn: Action, after: () => void) => async (fd: FormData) => {
    const r = await fn(fd);
    notify.result(r);
    if (r.ok) after();
  };

  return (
    <VStack gap={3}>
      <HStack justify="between" wrap="wrap" gap={2}>
        <HStack gap={2} wrap="wrap">
          <TextInput label="Search people" isLabelHidden placeholder="Search people" startIcon="search" hasClear value={query} onChange={setQuery} width={280} />
          <SegmentedControl label="Filter by role" value={filter} onChange={setFilter}>
            <SegmentedControlItem value="all" label="All" />
            <SegmentedControlItem value="admin" label="Admins" />
            <SegmentedControlItem value="user" label="Users" />
          </SegmentedControl>
        </HStack>
        <Button label="Add user" icon={<Icon icon={Plus} size="sm" />} onClick={() => setAdding(true)} />
      </HStack>

      {shown.length === 0 ? <EmptyState title="No one matches that search" /> : (
        <RowList>
          {shown.map((u) => (
            <HStack key={u.id} justify="between" gap={3} padding={3} wrap="nowrap">
              <HStack gap={3} wrap="nowrap">
                <Avatar name={u.name || u.email} size="md" tooltip={false} />
                <VStack gap={0}>
                  <Text weight="semibold" size="sm" maxLines={1}>{u.name || u.email}{u.id === meId && <Text color="secondary"> (you)</Text>}</Text>
                  <Text size="xsm" color="secondary" maxLines={1}>{u.name ? u.email : u.role === "admin" ? "Administrator" : "Member"}</Text>
                </VStack>
              </HStack>
              <HStack gap={2} wrap="nowrap">
                <Badge label={u.role === "admin" ? "Admin" : "User"} variant={u.role === "admin" ? "info" : "neutral"} />
                {!u.active && <Badge label="Disabled" variant="error" />}
                <Button label="Edit" variant="ghost" size="sm" onClick={() => setEditing(u)} />
              </HStack>
            </HStack>
          ))}
        </RowList>
      )}

      <Drawer isOpen={adding} onOpenChange={setAdding} label="Add a user" width={440} padding={0} purpose="form">
        <DrawerHeader title="Add a user" onOpenChange={setAdding} />
        <div className={s.drawerBody}>
          {adding && <AddForm modules={modules} action={run(createUser, () => setAdding(false))} />}
        </div>
      </Drawer>

      <Drawer isOpen={!!editing} onOpenChange={(o) => !o && setEditing(null)} label="Edit user" width={440} padding={0} purpose="form">
        <DrawerHeader title={editing?.name || editing?.email || ""} onOpenChange={(o) => !o && setEditing(null)} />
        <div className={s.drawerBody}>
          {editing && (
            <VStack gap={6} key={editing.id}>
              <EditForm user={editing} isMe={editing.id === meId} modules={modules} action={run(updateUser, () => setEditing(null))} />
              {editing.id !== meId && (
                <form action={run(deleteUser, () => setEditing(null))}>
                  <input type="hidden" name="id" value={editing.id} />
                  <SubmitButton label="Delete user" variant="destructive" width="100%" confirm={`Delete ${editing.name || editing.email}? This can’t be undone.`} />
                </form>
              )}
            </VStack>
          )}
        </div>
      </Drawer>
    </VStack>
  );
}

function AddForm({ modules, action }: { modules: ModuleDef[]; action: (fd: FormData) => Promise<void> }) {
  const notify = useNotify();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form action={action}>
      <VStack gap={4}>
        <TextInput label="Name" htmlName="name" value={name} onChange={setName} autoComplete="off" hasAutoFocus />
        <TextInput label="Email" type="email" htmlName="email" value={email} onChange={setEmail} isRequired autoComplete="off" />
        <TextInput label="Password" type="password" htmlName="password" value={password} onChange={setPassword} isRequired autoComplete="new-password"
          description="At least 10 characters. Share it with them securely." />
        <HStack gap={2}>
          <Button label="Generate" variant="secondary" size="sm" icon={<Icon icon={Wand2} size="sm" />} onClick={() => setPassword(genPassword())} />
          <IconButton label="Copy password" variant="ghost" icon={<Icon icon={Copy} />} isDisabled={!password}
            onClick={() => navigator.clipboard.writeText(password).then(() => notify.ok("Password copied."), () => notify.err("Couldn’t copy."))} />
        </HStack>
        <RoleField initial="user" description="Admins manage users and settings, and can open every module." />
        <ModuleChecks modules={modules} initial={["reports"]} />
        <SubmitButton label="Add user" width="100%" />
      </VStack>
    </form>
  );
}

function EditForm({ user, isMe, modules, action }: { user: Profile; isMe: boolean; modules: ModuleDef[]; action: (fd: FormData) => Promise<void> }) {
  const [name, setName] = useState(user.name ?? "");
  const [password, setPassword] = useState("");
  const [active, setActive] = useState(user.active);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={user.id} />
      <VStack gap={4}>
        <Text size="sm" color="secondary">{user.email}</Text>
        <TextInput label="Name" htmlName="name" value={name} onChange={setName} />
        <RoleField initial={user.role} isDisabled={isMe} description={isMe ? "You can’t change your own role." : undefined} />
        <TextInput label="New password" type="password" htmlName="password" value={password} onChange={setPassword} autoComplete="new-password"
          description="Leave blank to keep the current one (min 10 characters)." />
        <CheckboxInput label="Account active" description="Disabled people can’t sign in." htmlName="active" value={active} onChange={setActive} isDisabled={isMe} />
        <ModuleChecks modules={modules} initial={user.modules} />
        <SubmitButton label="Save changes" width="100%" />
      </VStack>
    </form>
  );
}
