"use client";

import Link from "next/link";
import { useActionState } from "react";
import AmbientBackground from "@/components/shared/ambient-background";
import { requestPasswordResetAction } from "@/app/auth/actions";
import { initialAuthActionState } from "@/lib/auth-action-state";

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordResetAction,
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
          Reset your password
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Enter your account email and we&apos;ll send a password reset code.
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
            {state.success} Check your inbox and spam folder.
          </p>
        )}

        <form action={formAction} className="mt-6 space-y-5">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-slate-700"
          >
            Email address
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              disabled={isPending}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
              placeholder="you@example.com"
            />
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Sending code..." : "Send reset code"}
          </button>
        </form>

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
