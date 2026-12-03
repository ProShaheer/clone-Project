import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/layouts/dashboard-shell";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createSupabaseServerClient({ readOnly: true });
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/signin");
  }

  return <DashboardShell>{children}</DashboardShell>;
}