import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import EmailPlan from "@/components/marketing/emails/EmailPlan";
import { EmailEditor } from "@/components/marketing/emails/EmailEditor";
import PlanAhead from "@/components/marketing/emails/PlanAhead";
import SetupNeeded from "@/components/marketing/SetupNeeded";
import { EmptyState, PageHeader } from "@/components/ui";
import { requireModule } from "@/lib/auth";
import { todayIn } from "@/lib/format";
import { canEditMarketing, loadMarketing } from "@/lib/marketing";
import { TZ } from "@/lib/timezone";

export const metadata = { title: "Marketing · Emails" };
export const dynamic = "force-dynamic";

export default async function Emails() {
  const user = await requireModule("marketing");
  const { emails, owners, missing, emailsMissing } = await loadMarketing();
  if (missing) return <SetupNeeded />;
  if (emailsMissing) return <EmptyState title="The email plan needs one setup step">An admin needs to run <b>migrations/012_marketing_emails.sql</b> once in the ops Supabase SQL Editor. After that, this page works.</EmptyState>;
  const canEdit = canEditMarketing(user), today = todayIn(TZ);
  return (
    <VStack gap={4}>
      <PageHeader title="Emails">
        {canEdit && <><PlanAhead today={today} existingDates={emails.map((e) => e.send_on)} /><EmailEditor owners={owners} trigger={{ label: "Add email", variant: "primary", icon: "plus" }} /></>}
      </PageHeader>
      <EmailPlan emails={emails} owners={owners} canEdit={canEdit} today={today} />
    </VStack>
  );
}
