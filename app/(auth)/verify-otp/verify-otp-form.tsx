"use client";

import Link from "next/link";
import AmbientBackground from "@/components/shared/ambient-background";
import AuthIntegrationNotice from "@/app/(auth)/auth-integration-notice";

export default function VerifyOtpForm() {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-teal-200 via-sky-100 to-cyan-200 p-4 sm:p-8">
      <AmbientBackground />
      <section className="relative z-10 w-full max-w-md rounded-3xl border border-teal-200/90 bg-gradient-to-br from-sky-50/95 via-white/90 to-teal-100/80 p-5 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
          Workspace
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Enter your reset code
        </h1>
        <AuthIntegrationNotice />

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Enter your email address and the reset code from your provider.
        </p>

        <form
          className="mt-6 space-y-5"
          onSubmit={(event) => event.preventDefault()}
        >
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
              required
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
              placeholder="you@example.com"
            />
          </label>
          <label
            htmlFor="token"
            className="block text-sm font-medium text-slate-700"
          >
            Verification code
            <input
              id="token"
              name="token"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,8}"
              minLength={6}
              maxLength={8}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-lg tracking-[0.3em] text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
              placeholder="123456"
            />
          </label>

          <button
            type="submit"
            disabled
            title="Connect an authentication provider to enable code verification"
            className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Verify code
          </button>
        </form>

        <button
          type="button"
          disabled
          title="Connect an authentication provider to enable code resend"
          className="mt-4 w-full text-center text-sm font-semibold text-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send a new code
        </button>

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link
            href="/login"
            className="font-semibold text-teal-700 hover:text-teal-800"
          >
            Back to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
