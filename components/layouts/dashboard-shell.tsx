"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import AmbientBackground from "@/components/shared/ambient-background";
import Header from "@/components/layouts/header";
import Sidebar, {
  MobileNavigation,
} from "@/components/layouts/sidebar";
import {
  getServerSessionEmailSnapshot,
  getServerSettingsSnapshot,
  getSessionEmailSnapshot,
  getSettingsSnapshot,
  subscribeToSession,
  subscribeToSettings,
} from "@/lib/dashboard-client-state";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileNavigation, setMobileNavigation] = useState({
    pathname: "",
    isOpen: false,
  });
  const isMobileNavigationOpen =
    mobileNavigation.pathname === pathname && mobileNavigation.isOpen;
  const sessionEmail = useSyncExternalStore(
    subscribeToSession,
    getSessionEmailSnapshot,
    getServerSessionEmailSnapshot,
  );
  const settingsSnapshot = useSyncExternalStore(
    subscribeToSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot,
  );

  useEffect(() => {
    if (!sessionEmail) {
      router.replace("/auth/signin");
    }
  }, [router, sessionEmail]);

  if (!sessionEmail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500">
        Checking your session…
      </div>
    );
  }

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
          ? "bg-gradient-to-br from-cyan-100 via-teal-50 to-sky-100"
          : "bg-gradient-to-br from-slate-50 via-cyan-50 to-teal-100"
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
