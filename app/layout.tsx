import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import FlashToast from "@/components/FlashToast";
import TopProgress from "@/components/TopProgress";
import AstryxProviders from "./providers";
import "@astryxdesign/theme-neutral/fonts.css";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@astryxdesign/theme-neutral/theme.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Love Boo Ops", template: "%s · Love Boo Ops" },
  robots: { index: false },
  appleWebApp: { capable: true, title: "Love Boo Ops", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#006d68", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <AstryxProviders>
          <Suspense><FlashToast /><TopProgress /></Suspense>
          {children}
        </AstryxProviders>
      </body>
    </html>
  );
}
