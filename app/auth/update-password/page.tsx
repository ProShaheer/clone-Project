"use client";

import Link from "next/link";
import { useActionState } from "react";
import AmbientBackground from "@/components/shared/ambient-background";
import { updatePasswordAction } from "@/app/auth/actions";
import { initialAuthActionState } from "@/lib/auth-action-state";

export default function UpdatePasswordPage() {
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    initialAuthActionState,
  );

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-teal-200 via-sky-100 to-cyan-200 p-4 sm:p-8">
      <AmbientBackground />
      <section className="relative z-10 w-full max-w-md rounded-3xl border border-teal-200/90 bg-gradient-to-br from-sky-50/95 via-white/90 to-teal-100/80 p-5 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
          Workspace
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Enter a new password for your account.
        </p>

        {state.error && (
          <p
            className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {state.error}
          </p>
        )}
        {state.success && (
          <p
            className="mt-5 rounded-lg bg-emerald-50 px-3 py-3 text-sm text-emerald-800"
            role="status"
          >
            {state.success}
          </p>
        )}

        {!state.success && (
          <form action={formAction} className="mt-6 space-y-5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700"
            >
              New password
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                disabled={isPending}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
                placeholder="At least 8 characters"
              />
            </label>

            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-slate-700"
            >
              Confirm new password
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
                disabled={isPending}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
                placeholder="Enter the password again"
              />
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Updating password..." : "Update password"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link
            href="/auth/signin"
            className="font-semibold text-teal-700 hover:text-teal-800"
          >
            Back to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
