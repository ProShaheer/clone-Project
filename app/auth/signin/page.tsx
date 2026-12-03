"use client";

import Link from "next/link";
import { useActionState } from "react";
import AmbientBackground from "@/components/shared/ambient-background";
import { signInAction } from "@/app/auth/actions";
import { initialAuthActionState } from "@/lib/auth-action-state";

export default function SignInPage() {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialAuthActionState,
  );

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-teal-200 via-sky-100 to-cyan-200 p-4">
      <AmbientBackground />
      <div
        aria-hidden="true"
        className="absolute -left-24 -top-24 size-80 rounded-full bg-teal-300/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 -right-20 size-96 rounded-full bg-sky-300/35 blur-3xl"
      />

      <section className="relative z-10 w-full max-w-md rounded-3xl border border-teal-200/90 bg-gradient-to-br from-sky-50/95 via-white/90 to-teal-100/80 p-5 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-8 lg:p-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
            Workspace
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Welcome back
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Sign in with your email to open your dashboard.
          </p>
        </div>

        <form className="space-y-5" action={formAction}>
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              disabled={isPending}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              disabled={isPending}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
              placeholder="Enter your password"
            />
          </div>

          {state.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link
            href="/auth/forgot-password"
            className="font-medium text-teal-700 hover:text-teal-800"
          >
            Forgot password?
          </Link>
          <Link
            href="/auth/signup"
            className="font-semibold text-teal-700 hover:text-teal-800"
          >
            Create an account
          </Link>
        </div>
      </section>
    </main>
  );
}
