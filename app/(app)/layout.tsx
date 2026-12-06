import { cookies } from "next/headers";
import AppFrame from "@/components/AppFrame";
import { requireUser } from "@/lib/auth";
import { signOut } from "./actions";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const collapsed = (await cookies()).get("sidebar")?.value === "collapsed";
  return (
    <AppFrame
      isAdmin={user.role === "admin"}
      showReports={user.modules.includes("reports")}
      showEvents={user.modules.includes("events")}
      showMarketing={user.modules.includes("marketing")}
      who={user.name || user.email}
      initialCollapsed={collapsed}
      signOut={signOut}
    >
      {children}
    </AppFrame>
  );
}
