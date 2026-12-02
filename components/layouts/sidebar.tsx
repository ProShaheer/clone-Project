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
export default function Sidebar() {
    const pathname = usePathname();
    return (

        <aside className="w-60 border-r p-4">
            <h2 className="mb-6 text-xl font-bold">My Dashboard</h2>
            <nav className="flex flex-col gap-2">
                {navLinks.map((link) => {
                    const isActive = pathname === link.href;

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={
                                isActive
                                    ? "rounded-md bg-indigo-200 px-3 py-2 font-semibold"
                                    : "rounded-md px-3 py-2 hover:bg-green-100"
                            }
                        >
                            {link.label}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}