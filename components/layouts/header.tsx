"use client";

import { usePathname, useLink } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/settings": "Settings",
  "/profile": "Profile",
};

export default function Header() {
  const pathname = usePathname();
  const title = pageTitles[pathname] ?? "Page";
  const isAuthPage =
    pathname === "/signin" ||
    pathname === "/forgot-password" ||
    pathname === "/email-verify" ||
    pathname === "/update-password" ||
    pathname === "/verify-otp";

  return (
    <header className="flex items-center justify-between border-b px-6 py-4">
      <h1 className="text-xl font-semibold">{title}</h1>
      <div className="rounded-full bg-indigo-200 px-3 py-1 text-sm cursor-pointer hover:bg-indigo-300 transition-colors">
        <a href="/profile" className="text-indigo-700 font-medium">
          User
        </a>
      </div>

      {/* Auth navigation links */}
      <div className="flex gap-2">
        {!isAuthPage && (
          <>
            <a
              href="/signin"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
            >
              Sign In
            </a>
            <a
              href="/forgot-password"
              className="rounded-lg px-3 py-2 text-xs text-slate-500 hover:text-slate-600 transition-colors"
            >
              Forgot
            </a>
          </>
        )}
        {isAuthPage && (
          <>
            <a
              href="/"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
            >
              Dashboard
            </a>
          </>
        )}
      </div>
    </header>
  );
}