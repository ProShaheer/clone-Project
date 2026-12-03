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
            ? "rounded-lg bg-teal-50 px-3 py-3 font-semibold text-teal-800"
            : "rounded-lg px-3 py-3 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        }
      >
        {link.label}
      </Link>
    );
  });
}

export default function Sidebar() {
  return (
    <aside className="relative z-10 hidden w-60 shrink-0 border-r border-white/70 bg-white/65 p-4 shadow-sm backdrop-blur-xl lg:block">
      <h2 className="mb-6 text-xl font-bold tracking-tight text-slate-900">
        My Dashboard
      </h2>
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
      className={`relative z-20 border-b border-white/70 bg-white/90 p-3 shadow-sm backdrop-blur-xl lg:hidden ${
        isOpen ? "block" : "hidden"
      }`}
    >
      <div className="grid grid-cols-2 gap-2">
        <NavigationLinks onNavigate={onNavigate} />
      </div>
    </nav>
  );
}