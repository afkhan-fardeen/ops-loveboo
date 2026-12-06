import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import DeliverablesTable from "@/components/marketing/DeliverablesTable";
import SetupNeeded from "@/components/marketing/SetupNeeded";
import { EmptyState, PageIntro, Section } from "@/components/ui";
import { requireModule } from "@/lib/auth";
import { todayIn } from "@/lib/format";
import { canEditMarketing, loadMarketing } from "@/lib/marketing";
import { isOpen, type Item } from "@/lib/mkt";
import { TZ } from "@/lib/timezone";

export const metadata = { title: "Marketing · My tasks" };
export const dynamic = "force-dynamic";

const byDate = (a: Item, b: Item) => (a.due_on ?? a.live_on ?? "9999") < (b.due_on ?? b.live_on ?? "9999") ? -1 : 1;

export default async function Tasks({ searchParams }: { searchParams: Promise<{ who?: string; done?: string }> }) {
  const user = await requireModule("marketing");
  const q = await searchParams;
  const who = q.who === "all" ? "all" : "me", showDone = q.done === "1";
  const { campaigns, items, owners, missing } = await loadMarketing();
  if (missing) return <SetupNeeded />;

  const scoped = (everyone: boolean) => items.filter((i) => (everyone || i.owner_id === user.id) && (showDone || isOpen(i.status)));
  const list = scoped(who === "all").sort(byDate);
  const href = (w: string, d: boolean) => `/marketing/tasks?${new URLSearchParams({ who: w, ...(d ? { done: "1" } : {}) })}`;

  return (
    <VStack gap={6}>
      <PageIntro title={who === "me" ? "My tasks" : "Everyone’s tasks"}>Open deliverables, soonest first.{who === "me" ? " Only the ones where you are the owner." : ""}</PageIntro>
      <HStack gap={2} wrap="wrap">
        <Button href={href("me", showDone)} size="sm" label={`Mine (${scoped(false).length})`} variant={who === "me" ? "primary" : "secondary"} />
        <Button href={href("all", showDone)} size="sm" label={`Everyone (${scoped(true).length})`} variant={who === "all" ? "primary" : "secondary"} />
        <Button href={href(who, !showDone)} size="sm" label={showDone ? "Showing finished too" : "Include finished"} variant={showDone ? "primary" : "secondary"} />
      </HStack>
      {list.length === 0
        ? <EmptyState title={who === "me" ? "Nothing assigned to you" : "No tasks"}>{who === "me" ? "When a deliverable is assigned to you it shows up here." : "No deliverables match."}</EmptyState>
        : <Section title={`${list.length} deliverable${list.length === 1 ? "" : "s"}`} flush><DeliverablesTable items={list} campaigns={campaigns} owners={owners} canEdit={canEditMarketing(user)} today={todayIn(TZ)} back={href(who, showDone)} /></Section>}
    </VStack>
  );
}
