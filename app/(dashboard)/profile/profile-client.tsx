"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import {
  getProfileSnapshot,
  getServerProfileSnapshot,
  getServerSessionEmailSnapshot,
  getSessionEmailSnapshot,
  subscribeToProfile,
  subscribeToSession,
  type DashboardProfile,
} from "@/lib/dashboard-client-state";

export default function ProfilePage() {
  const profileSnapshot = useSyncExternalStore(
    subscribeToProfile,
    getProfileSnapshot,
    getServerProfileSnapshot,
  );
  const email = useSyncExternalStore(
    subscribeToSession,
    getSessionEmailSnapshot,
    getServerSessionEmailSnapshot,
  );
  const { profile, error } = useMemo(() => {
    if (profileSnapshot) {
      try {
        const parsed: unknown = JSON.parse(profileSnapshot);
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "name" in parsed &&
          typeof parsed.name === "string" &&
          "email" in parsed &&
          typeof parsed.email === "string"
        ) {
          return {
            profile: parsed as DashboardProfile,
            error: null,
          };
        }
        return { profile: null, error: "Saved profile data is invalid." };
      } catch {
        return { profile: null, error: "Saved profile data could not be read." };
      }
    }

    return { profile: null, error: null };
  }, [profileSnapshot]);

  const displayEmail = profile?.email ?? email ?? "";
  const displayName =
    profile?.name ?? displayEmail.split("@")[0] ?? "User";
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
          Account
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Your profile
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Your account details for this browser session.
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <section className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-100/75 via-white/85 to-sky-100/75 p-5 shadow-xl shadow-teal-900/5 backdrop-blur sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-500 text-xl font-bold text-white shadow-lg shadow-teal-700/20">
            {initials || "U"}
          </div>
          <div className="min-w-0">
            <h3 className="text-xl font-semibold text-slate-900">
              {displayName}
            </h3>
            <p className="mt-1 break-all text-sm text-slate-600">{displayEmail}</p>
          </div>
        </div>

        <dl className="mt-8 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-slate-500">Display name</dt>
            <dd className="mt-1 font-medium text-slate-900">{displayName}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Email address</dt>
            <dd className="mt-1 break-all font-medium text-slate-900">{displayEmail}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Account type</dt>
            <dd className="mt-1 font-medium text-slate-900">Local demo account</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Session</dt>
            <dd className="mt-1 font-medium text-emerald-700">Active in this tab</dd>
          </div>
        </dl>

        <Link
          href="/settings"
          className="mt-7 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 sm:w-auto"
        >
          Edit account settings
        </Link>
      </section>
    </div>
  );
}
