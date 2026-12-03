"use client";

import { useState, useEffect } from "react";
import AmbientBackground from "@/components/shared/ambient-background";

export default function EmailVerifyPage() {
  const [email, setEmail] = useState("");
  const [isResendDisabled, setIsResendDisabled] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    // Simulate checking verification status
    const checkVerification = async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setSent(true);
    };
    checkVerification();
  }, []);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsResendDisabled(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsResendDisabled(false);
  };

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-teal-100 via-sky-50 to-cyan-100 p-4 sm:p-8">
      <AmbientBackground />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/90 bg-white/85 p-5 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-8">
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-900">
          Email Verification
        </h1>

        {sent && (
          <div className="bg-blue-100 border border-blue-300 rounded-lg p-6 text-center">
            <p className="text-2xl font-bold text-blue-600 mb-2">Verified!</p>
            <p className="text-blue-500">
              Your email has been verified. You can now use the app.
            </p>
            <a href="/dashboard" className="mt-4 text-slate-500 hover:text-slate-600 font-medium">
              Continue to dashboard
            </a>
          </div>
        )}

        {!sent && (
          <form
            className="space-y-4"
            onSubmit={(e) => e.preventDefault()}
          >
            <div>
              <label className="block text-sm font-medium text-slate-500 mb-2">
                Enter your email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm shadow-sm focus:ring-slate-200 focus:border-slate-400"
              />
            </div>

            <div>
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-600 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-slate-500 transition-colors"
                disabled={isResendDisabled}
              >
                {isResendDisabled ? "Sending..." : "Send verification email"}
              </button>
            </div>

            <p className="text-center text-slate-400">
              Don't have an account? <a href="/signup" className="text-slate-500 hover:text-slate-600 font-medium">Sign up</a>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}