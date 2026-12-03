"use client";

import { usePathname, useRouter } from "next/navigation";
import { clearSession } from "@/lib/dashboard-client-state";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/dashboard": "Dashboard",
  "/dashboard/tasks": "Tasks",
  "/dashboard/users": "Users",
  "/dashboard/settings": "Settings",
  "/dashboard/profile": "Profile",
  "/tasks": "Tasks",
  "/users": "Users",
  "/settings": "Settings",
  "/profile": "Profile",
};

export default function Header({
  isMobileNavigationOpen,
  onMobileNavigationToggle,
}: {
  isMobileNavigationOpen: boolean;
  onMobileNavigationToggle: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const title = pageTitles[pathname] ?? "Page";

  return (
    <header className="flex items-center justify-between gap-3 border-b border-white/70 bg-white/70 px-3 py-3 shadow-sm backdrop-blur-xl sm:px-6 sm:py-4">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMobileNavigationToggle}
          aria-label={
            isMobileNavigationOpen ? "Close navigation" : "Open navigation"
          }
          aria-expanded={isMobileNavigationOpen}
          aria-controls="mobile-navigation"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 lg:hidden"
        >
          {isMobileNavigationOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
              <path
                d="m6 6 12 12M18 6 6 18"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
              <path
                d="M4 6h16M4 12h16M4 18h16"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          )}
        </button>
        <h1 className="truncate text-lg font-semibold text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>
      <button
        type="button"
        onClick={() => {
          clearSession();
          router.replace("/auth/signin");
        }}
        className="min-h-11 shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:px-4"
      >
        Sign out
      </button>
    </header>
  );
}