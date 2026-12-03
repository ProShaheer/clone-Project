"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AmbientBackground from "@/components/shared/ambient-background";
import {
  getProfileSnapshot,
  saveProfile,
  saveSessionEmail,
  type DashboardProfile,
} from "@/lib/dashboard-client-state";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!emailPattern.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password.trim()) {
      setError("Enter your password.");
      return;
    }

    setIsLoading(true);
    try {
      const existingProfile = getProfileSnapshot();
      let profile: DashboardProfile | null = null;

      if (existingProfile) {
        const parsed: unknown = JSON.parse(existingProfile);
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "name" in parsed &&
          typeof parsed.name === "string" &&
          "email" in parsed &&
          typeof parsed.email === "string"
        ) {
          profile = { name: parsed.name, email: parsed.email };
        } else {
          throw new Error("Saved profile data is invalid.");
        }
      }

      if (!profile || profile.email.toLowerCase() !== normalizedEmail) {
        const defaultName = normalizedEmail.split("@")[0] || "User";
        saveProfile({ name: defaultName, email: normalizedEmail });
      }

      saveSessionEmail(normalizedEmail);
      setPassword("");
      setIsLoading(false);
      router.replace("/");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? `Could not start your demo session: ${cause.message}`
          : "Could not start your demo session.",
      );
      setIsLoading(false);
    }
  }

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-teal-100 via-sky-50 to-cyan-100 p-4">
      <AmbientBackground />
      <div
        aria-hidden="true"
        className="absolute -left-24 -top-24 size-80 rounded-full bg-teal-300/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 -right-20 size-96 rounded-full bg-sky-300/35 blur-3xl"
      />

      <section className="relative z-10 w-full max-w-md rounded-3xl border border-white/90 bg-white/85 p-5 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-8 lg:p-10">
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

        <form className="space-y-5" onSubmit={handleSubmit}>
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
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isLoading}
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
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isLoading}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
          Demo sign-in: any valid email and non-empty password will work.
          Credentials are not saved; the session lasts for this browser tab.
        </p>
      </section>
    </main>
  );
}
