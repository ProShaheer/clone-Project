"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import AmbientBackground from "@/components/shared/ambient-background";
import Header from "@/components/layouts/header";
import Sidebar, {
  MobileNavigation,
} from "@/components/layouts/sidebar";
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  subscribeToSettings,
} from "@/lib/dashboard-client-state";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileNavigation, setMobileNavigation] = useState({
    pathname: "",
    isOpen: false,
  });
  const isMobileNavigationOpen =
    mobileNavigation.pathname === pathname && mobileNavigation.isOpen;
  const settingsSnapshot = useSyncExternalStore(
    subscribeToSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot,
  );

  let theme = "slate";
  if (settingsSnapshot) {
    try {
      const settings: unknown = JSON.parse(settingsSnapshot);
      if (
        typeof settings === "object" &&
        settings !== null &&
        "theme" in settings &&
        settings.theme === "ocean"
      ) {
        theme = "ocean";
      }
    } catch (error) {
      console.error("Could not read dashboard appearance settings.", error);
    }
  }

  return (
    <div
      className={`relative isolate flex min-h-dvh overflow-x-clip ${
        theme === "ocean"
          ? "bg-gradient-to-br from-cyan-200 via-teal-100 to-sky-200"
          : "bg-gradient-to-br from-slate-100 via-cyan-100 to-teal-200"
      }`}
    >
      <AmbientBackground />
      <Sidebar />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Header
          isMobileNavigationOpen={isMobileNavigationOpen}
          onMobileNavigationToggle={() =>
            setMobileNavigation({
              pathname,
              isOpen: !isMobileNavigationOpen,
            })
          }
        />
        <MobileNavigation
          isOpen={isMobileNavigationOpen}
          onNavigate={() => setMobileNavigation({ pathname, isOpen: false })}
        />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
