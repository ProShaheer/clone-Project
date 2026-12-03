"use client";

import { useState } from "react";
import AmbientBackground from "@/components/shared/ambient-background";

export default function UpdatePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    if (newPassword !== confirmPassword) {
      setError("Passwords don't match");
      setIsLoading(false);
      return;
    }

    // Simulate password update
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-teal-100 via-sky-50 to-cyan-100 p-4 sm:p-8">
      <AmbientBackground />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/90 bg-white/85 p-5 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-8">
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-900">
          Update Password
        </h1>

        {error && (
          <div className="bg-slate-100 border border-slate-300 rounded-lg p-4 mb-6 text-slate-500">
            <p className="font-medium">{error}</p>
          </div>
        )}

        <form
          onSubmit={handleUpdate}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-2">
              Current password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm shadow-sm focus:ring-slate-200 focus:border-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-500 mb-2">
              New password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter your new password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm shadow-sm focus:ring-slate-200 focus:border-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-500 mb-2">
              Confirm password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your new password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm shadow-sm focus:ring-slate-200 focus:border-slate-400"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-slate-600 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-slate-500 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? "Updating..." : "Update password"}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-400">
          <a href="/signin" className="text-slate-500 hover:text-slate-600 font-medium">
            Go back to sign in
          </a>
        </p>
      </div>
    </main>
  );
}