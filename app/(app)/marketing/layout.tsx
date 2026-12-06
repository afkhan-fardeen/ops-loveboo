import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import MarketingNav from "@/components/marketing/MarketingNav";
import { CampaignEditor, ItemEditor } from "@/components/marketing/Editors";
import { requireModule } from "@/lib/auth";
import { canEditMarketing, loadMarketing } from "@/lib/marketing";

export const dynamic = "force-dynamic";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const user = await requireModule("marketing");
  const { campaigns, owners, missing } = await loadMarketing();
  const canEdit = canEditMarketing(user);
  return (
    <VStack gap={6}>
      <HStack justify="between" align="center" wrap="wrap" gap={3}>
        <MarketingNav isAdmin={user.role === "admin"} />
        {canEdit && !missing && (
          <HStack gap={2}>
            <ItemEditor campaigns={campaigns.map((c) => ({ id: c.id, name: c.name }))} owners={owners} trigger={{ label: "New deliverable", icon: "plus" }} />
            <CampaignEditor owners={owners} trigger={{ label: "New campaign", variant: "primary", icon: "plus" }} />
          </HStack>
        )}
      </HStack>
      {children}
    </VStack>
  );
}
