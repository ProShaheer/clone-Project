"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resendVerificationAction } from "@/app/auth/actions";
import { initialAuthActionState } from "@/lib/auth-action-state";

export default function EmailVerificationForm({
  hasError,
}: {
  hasError: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    resendVerificationAction,
    initialAuthActionState,
  );

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-teal-200 via-sky-100 to-cyan-200 p-4 sm:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(45,212,191,0.2),transparent_55%)]"
      />
      <section className="relative z-10 w-full max-w-md rounded-3xl border border-teal-200/90 bg-gradient-to-br from-sky-50/95 via-white/90 to-teal-100/80 p-5 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
          Workspace
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Check your email
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          We requested a verification link for the address you used to sign up.
          Check your inbox and spam folder. If no email arrives, the project
          owner may need to configure custom email delivery in Supabase.
        </p>

        {hasError && (
          <p
            className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            This link may have expired, already been used, or been opened in a
            different browser. Request a fresh link below and open it only once.
          </p>
        )}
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
            className="mt-5 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            role="status"
          >
            {state.success}
          </p>
        )}

        <form action={formAction} className="mt-6 space-y-4">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-slate-700"
          >
            Resend verification email
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isPending}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
              placeholder="you@example.com"
            />
          </label>
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl border border-teal-200 bg-teal-50 px-5 py-3 text-sm font-semibold text-teal-800 transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Sending..." : "Send a new verification email"}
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
