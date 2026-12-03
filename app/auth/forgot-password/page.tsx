"use client";

import { useState } from "react";
import AmbientBackground from "@/components/shared/ambient-background";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Simulate sending reset link
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSent(true);
  };

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-teal-100 via-sky-50 to-cyan-100 p-4 sm:p-8">
      <AmbientBackground />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/90 bg-white/85 p-5 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-8">
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-900">
          Forgot Password
        </h1>

        {sent && (
          <div className="bg-blue-100 border border-blue-300 rounded-lg p-6 text-center">
            <p className="text-2xl font-bold text-blue-600 mb-2">Reset Link Sent</p>
            <p className="text-blue-500">
              We've sent a password reset link to {email}. Please check your email.
            </p>
            <a href="/signin" className="mt-4 text-slate-500 hover:text-slate-600 font-medium">
              Back to sign in
            </a>
          </div>
        )}

        {error && (
          <div className="bg-blue-100 border border-blue-300 rounded-lg p-4 mb-6 text-blue-500">
            <p className="font-medium text-blue-700">{error}</p>
          </div>
        )}

        <form
          className="space-y-4"
          onSubmit={handleSend}
        >
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-2">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-indigo-200 px-4 py-3 text-sm shadow-sm focus:ring-blue-200 focus:border-blue-400"
            />
          </div>

          <div>
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 transition-colors"
            >
              Send reset link
            </button>
          </div>

          <p className="mt-4 text-center text-slate-400">
            <a href="/signin" className="text-slate-500 hover:text-slate-600 font-medium">
              Remember your password? Sign in
            </a>
          </p>
        </form>
      </div>
    </main>
  );
}