import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import SettingsFields from "@/components/SettingsFields";
import SubmitButton from "@/components/SubmitButton";
import { PageHeader } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { adminClient } from "@/lib/supabase";
import { save } from "./actions";

export const metadata = { title: "Daily Sales · Email settings" };
export const dynamic = "force-dynamic";

export default async function Settings() {
  await requireAdmin();
  const [cfg, users] = await Promise.all([
    getSettings(),
    adminClient().from("profiles").select("name,email").eq("active", true).order("name").then((r) => (r.data ?? []) as { name: string | null; email: string }[]),
  ]);
  return (
    <VStack gap={5} maxWidth={720}>
      <PageHeader title="Email settings" eyebrow="Daily Sales · who gets the daily email, and when" />
      <form action={save}>
        <VStack gap={4}>
          <Card padding={5}>
            <SettingsFields recipients={cfg.recipients} candidates={users} sendTime={cfg.sendTime} emailEnabled={cfg.emailEnabled} attachExcel={cfg.attachExcel} />
          </Card>
          <div><SubmitButton label="Save settings" /></div>
        </VStack>
      </form>
    </VStack>
  );
}
