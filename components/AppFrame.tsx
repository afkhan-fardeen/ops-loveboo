"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { CalendarDays, ChartColumn, HeartPulse, House, LogOut, Megaphone, Settings, Users } from "lucide-react";
import s from "./AppFrame.module.css";

/**
 * The portal frame: a side navigation that collapses to an icon rail on desktop (remembered in a cookie)
 * and becomes a slide-out menu with a top bar on phones. Astryx's AppShell provides the skip link,
 * the main landmark and the phone menu; the items below are shared by both.
 */
export default function AppFrame({ isAdmin, showReports, showEvents, showMarketing, who, signOut, initialCollapsed, children }: {
  isAdmin: boolean; showReports: boolean; showEvents: boolean; showMarketing: boolean; who: string; signOut: () => Promise<void>; initialCollapsed: boolean; children: ReactNode;
}) {
  const path = usePathname();
  const onAdminUsers = path.startsWith("/admin") && !path.startsWith("/admin/health");

  return (
    <AppShell
      height="auto"
      contentPadding={0}
      sideNav={
        <SideNav
          aria-label="Main"
          collapsible={{
            defaultIsCollapsed: initialCollapsed,
            hasButton: true,
            onCollapsedChange: (collapsed) => { document.cookie = `sidebar=${collapsed ? "collapsed" : "open"}; path=/; max-age=31536000; samesite=lax`; },
          }}
          header={
            <SideNavHeading
              heading="Love Boo Ops"
              subheading={who}
              headingHref="/"
              icon={<Image src="/icon-192.png" alt="" width={28} height={28} className={s.mark} />}
            />
          }
          footer={
            <SideNavSection title="Account" isHeaderHidden>
              {isAdmin && showReports && <SideNavItem label="Email settings" icon={Settings} href="/reports/daily-sales/settings" isSelected={path.startsWith("/reports/daily-sales/settings")} />}
              <SideNavItem label="Sign out" icon={LogOut} onClick={() => { void signOut(); }} />
            </SideNavSection>
          }
        >
          <SideNavSection title="Menu" isHeaderHidden>
            <SideNavItem label="Home" icon={House} href="/" isSelected={path === "/"} />
            {showReports && <SideNavItem label="Reports" icon={ChartColumn} href="/reports/daily-sales" isSelected={path.startsWith("/reports")} />}
            {showEvents && <SideNavItem label="Events" icon={CalendarDays} href="/events" isSelected={path.startsWith("/events")} />}
            {showMarketing && <SideNavItem label="Marketing" icon={Megaphone} href="/marketing" isSelected={path.startsWith("/marketing")} />}
          </SideNavSection>
          {isAdmin && (
            <SideNavSection title="Admin">
              <SideNavItem label="Users" icon={Users} href="/admin/users" isSelected={onAdminUsers} />
              <SideNavItem label="System health" icon={HeartPulse} href="/admin/health" isSelected={path.startsWith("/admin/health")} />
            </SideNavSection>
          )}
        </SideNav>
      }
    >
      <div className={s.page}>{children}</div>
    </AppShell>
  );
}
