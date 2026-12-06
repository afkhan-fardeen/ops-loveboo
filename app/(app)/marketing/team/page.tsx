import { VStack } from "@astryxdesign/core/VStack";
import TeamManager, { type Member } from "@/components/marketing/TeamManager";
import { PageIntro } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { normaliseModules } from "@/lib/modules";
import { adminClient } from "@/lib/supabase";

export const metadata = { title: "Marketing · Team" };
export const dynamic = "force-dynamic";

export default async function Team() {
  const me = await requireAdmin();
  const { data } = await adminClient().from("profiles").select("id,name,email,role,modules").eq("active", true).order("name");
  const members: Member[] = (data ?? []).map((p) => ({ id: p.id, name: p.name, email: p.email, role: p.role, modules: normaliseModules(p.modules) }));
  return (
    <VStack gap={4}>
      <PageIntro title="Team">Add people and choose what each can do in Marketing. Only admins see this tab.</PageIntro>
      <TeamManager members={members} meId={me.id} />
    </VStack>
  );
}
