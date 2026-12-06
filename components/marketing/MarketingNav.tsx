"use client";
import { usePathname } from "next/navigation";
import { Tab, TabList } from "@astryxdesign/core/TabList";

const TABS = [
  { href: "/marketing", label: "What’s on", match: (p: string) => p === "/marketing" || p.startsWith("/marketing/campaigns") },
  { href: "/marketing/calendar", label: "Calendar", match: (p: string) => p.startsWith("/marketing/calendar") },
  { href: "/marketing/tasks", label: "My tasks", match: (p: string) => p.startsWith("/marketing/tasks") },
  { href: "/marketing/emails", label: "Emails", match: (p: string) => p.startsWith("/marketing/emails") },
  { href: "/marketing/team", label: "Team", match: (p: string) => p.startsWith("/marketing/team"), admin: true },
  { href: "/marketing/guide", label: "Guide", match: (p: string) => p.startsWith("/marketing/guide") },
];

export default function MarketingNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const tabs = TABS.filter((t) => !t.admin || isAdmin);
  const current = tabs.find((t) => t.match(path))?.href ?? "";
  return (
    <TabList value={current} onChange={() => {}} hasDivider>
      {tabs.map((t) => <Tab key={t.href} value={t.href} label={t.label} href={t.href} />)}
    </TabList>
  );
}
