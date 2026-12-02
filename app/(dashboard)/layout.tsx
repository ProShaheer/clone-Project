import type { ReactNode } from "react";
import Sidebar from "@/components/layouts/sidebar";
import Header from "@/components/layouts/header";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-900 to-purple-600">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}