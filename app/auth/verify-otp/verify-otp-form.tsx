"use client";

import Link from "next/link";
import { useActionState } from "react";
import AmbientBackground from "@/components/shared/ambient-background";
import {
  resendPasswordResetOtpAction,
  verifyPasswordResetOtpAction,
} from "@/app/auth/actions";
import { initialAuthActionState } from "@/lib/auth-action-state";

export default function VerifyOtpForm({ email }: { email: string }) {
  const [verifyState, verifyAction, isVerifying] = useActionState(
    verifyPasswordResetOtpAction,
    initialAuthActionState,
  );
  const [resendState, resendAction, isResending] = useActionState(
    resendPasswordResetOtpAction,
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
          Enter your reset code
        </h1>

        {!email ? (
          <>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Request a password reset code first.
            </p>
            <Link
              href="/auth/forgot-password"
              className="mt-6 inline-block font-semibold text-teal-700 hover:text-teal-800"
            >
              Request a code
            </Link>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Enter the code sent to <span className="font-medium">{email}</span>.
            </p>

            {verifyState.error && (
              <p
                className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                {verifyState.error}
              </p>
            )}
            {resendState.error && (
              <p
                className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                {resendState.error}
              </p>
            )}
            {resendState.success && (
              <p
                className="mt-5 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
                role="status"
              >
                {resendState.success}
              </p>
            )}

            <form action={verifyAction} className="mt-6 space-y-5">
              <input type="hidden" name="email" value={email} />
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
                  disabled={isVerifying}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-lg tracking-[0.3em] text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
                  placeholder="123456"
                />
              </label>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isVerifying ? "Verifying..." : "Verify code"}
              </button>
            </form>

            <form action={resendAction} className="mt-4 text-center">
              <input type="hidden" name="email" value={email} />
              <button
                type="submit"
                disabled={isResending}
                className="text-sm font-semibold text-teal-700 hover:text-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isResending ? "Sending..." : "Send a new code"}
              </button>
            </form>
          </>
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
