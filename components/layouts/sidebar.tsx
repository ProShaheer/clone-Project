"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { label: "Dashboard", href: "/" },
  { label: "Tasks", href: "/tasks" },
  { label: "Users", href: "/users" },
  { label: "Profile", href: "/profile" },
  { label: "Settings", href: "/settings" },
];

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return navLinks.map((link) => {
    const isActive =
      pathname === link.href ||
      (link.href === "/" && pathname === "/dashboard") ||
      pathname === `/dashboard${link.href === "/" ? "" : link.href}`;

    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        className={
          isActive
            ? "rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 px-3 py-3 font-semibold text-white shadow-sm shadow-teal-900/15 transition-all duration-200"
            : "rounded-lg px-3 py-3 text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/80 hover:text-teal-800 hover:shadow-sm"
        }
      >
        {link.label}
      </Link>
    );
  });
}

export default function Sidebar() {
  return (
    <aside className="relative z-10 hidden w-60 shrink-0 border-r border-teal-200/70 bg-gradient-to-b from-teal-100/95 via-cyan-50/95 to-sky-100/90 p-4 shadow-sm shadow-teal-900/5 backdrop-blur-xl lg:block">
      <div className="mb-6 flex items-center gap-3 border-b border-teal-200/70 pb-4">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-cyan-600 text-sm font-extrabold tracking-tight text-white shadow-md shadow-teal-900/15"
        >
          SA
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold tracking-tight text-teal-950">
            Super Admin
          </h2>
          <p className="text-xs font-medium text-teal-800">Workspace control</p>
        </div>
      </div>
      <nav aria-label="Primary navigation" className="flex flex-col gap-2">
        <NavigationLinks />
      </nav>
    </aside>
  );
}

export function MobileNavigation({
  isOpen,
  onNavigate,
}: {
  isOpen: boolean;
  onNavigate: () => void;
}) {
  return (
    <nav
      id="mobile-navigation"
      aria-label="Mobile navigation"
      className={`relative z-20 border-b border-teal-200/70 bg-gradient-to-r from-teal-100/95 via-cyan-100/95 to-sky-100/95 p-3 shadow-sm shadow-teal-900/5 backdrop-blur-xl lg:hidden ${
        isOpen ? "block" : "hidden"
      }`}
    >
      <div className="grid grid-cols-2 gap-2">
        <NavigationLinks onNavigate={onNavigate} />
      </div>
    </nav>
  );
}