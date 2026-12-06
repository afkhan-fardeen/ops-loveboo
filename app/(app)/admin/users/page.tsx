import { NIcon } from "@/components/NIcon";
import UsersManager, { type Profile } from "@/components/UsersManager";
import { Kpi, KpiGrid, PageHeader } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { MODULES, normaliseModules } from "@/lib/modules";
import { adminClient } from "@/lib/supabase";
import { createUser, deleteUser, updateUser } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = { title: "Users" };

export default async function Users() {
  const me = await requireAdmin();
  const users = (((await adminClient().from("profiles").select("*").order("created_at")).data as Profile[] | null) ?? []).map((u) => ({ ...u, modules: normaliseModules(u.modules) }));
  return (
    <>
      <PageHeader title="Users" eyebrow="Who can sign in and what they can open" />
      <KpiGrid cols={3} colsSmall={3}>
        <Kpi icon={<NIcon name="Users" size="sm" color="secondary" />} label="People" value={String(users.length)} />
        <Kpi icon={<NIcon name="ShieldCheck" size="sm" color="secondary" />} label="Admins" value={String(users.filter((u) => u.role === "admin").length)} />
        <Kpi icon={<NIcon name="UserX" size="sm" color="secondary" />} label="Disabled" value={String(users.filter((u) => !u.active).length)} />
      </KpiGrid>
      <UsersManager users={users} meId={me.id} modules={MODULES.map((m) => ({ id: m.id, name: m.name }))} createUser={createUser} updateUser={updateUser} deleteUser={deleteUser} />
    </>
  );
}
