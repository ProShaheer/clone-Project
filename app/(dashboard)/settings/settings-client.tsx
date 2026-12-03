"use client";

import Link from "next/link";
import {
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  DEFAULT_DASHBOARD_SETTINGS,
  getProfileSnapshot,
  getServerProfileSnapshot,
  getServerSessionEmailSnapshot,
  getServerSettingsSnapshot,
  getSessionEmailSnapshot,
  getSettingsSnapshot,
  saveProfile,
  saveSessionEmail,
  saveSettings,
  subscribeToProfile,
  subscribeToSession,
  subscribeToSettings,
  type DashboardProfile,
  type DashboardSettings,
} from "@/lib/dashboard-client-state";

const routes = [
  { label: "Dashboard overview", href: "/", description: "See your workspace summary." },
  { label: "Tasks", href: "/tasks", description: "Create and track your tasks." },
  { label: "Users", href: "/users", description: "Browse workspace users." },
  { label: "Profile", href: "/profile", description: "View your account details." },
];

function parseProfile(snapshot: string | null): DashboardProfile | null {
  if (!snapshot) return null;
  const value: unknown = JSON.parse(snapshot);
  if (
    typeof value !== "object" ||
    value === null ||
    !("name" in value) ||
    typeof value.name !== "string" ||
    !("email" in value) ||
    typeof value.email !== "string"
  ) {
    throw new Error("Saved profile data is invalid.");
  }
  return { name: value.name, email: value.email };
}

function parseSettings(snapshot: string | null): DashboardSettings {
  if (!snapshot) return DEFAULT_DASHBOARD_SETTINGS;
  const value: unknown = JSON.parse(snapshot);
  if (
    typeof value !== "object" ||
    value === null ||
    !("theme" in value) ||
    (value.theme !== "slate" && value.theme !== "ocean") ||
    !("notifications" in value) ||
    typeof value.notifications !== "object" ||
    value.notifications === null ||
    !("taskReminders" in value.notifications) ||
    typeof value.notifications.taskReminders !== "boolean" ||
    !("productUpdates" in value.notifications) ||
    typeof value.notifications.productUpdates !== "boolean"
  ) {
    throw new Error("Saved settings are invalid.");
  }
  return {
    theme: value.theme,
    notifications: {
      taskReminders: value.notifications.taskReminders,
      productUpdates: value.notifications.productUpdates,
    },
  };
}

export default function SettingsPage() {
  const profileSnapshot = useSyncExternalStore(
    subscribeToProfile,
    getProfileSnapshot,
    getServerProfileSnapshot,
  );
  const profileFromStore = useMemo(
    () => {
      try {
        return { profile: parseProfile(profileSnapshot), error: null };
      } catch (cause) {
        return {
          profile: null,
          error: cause instanceof Error ? cause.message : "Could not read profile.",
        };
      }
    },
    [profileSnapshot],
  );
  const settingsSnapshot = useSyncExternalStore(
    subscribeToSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot,
  );
  const settingsFromStore = useMemo(
    () => {
      try {
        return { settings: parseSettings(settingsSnapshot), error: null };
      } catch (cause) {
        return {
          settings: DEFAULT_DASHBOARD_SETTINGS,
          error: cause instanceof Error ? cause.message : "Could not read settings.",
        };
      }
    },
    [settingsSnapshot],
  );
  const email = useSyncExternalStore(
    subscribeToSession,
    getSessionEmailSnapshot,
    getServerSessionEmailSnapshot,
  );
  const [profileNotice, setProfileNotice] = useState("");
  const [settingsNotice, setSettingsNotice] = useState("");

  function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileNotice("");
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const nextEmail = String(formData.get("email") ?? "").trim().toLowerCase();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      setProfileNotice("Enter a display name and valid email address.");
      return;
    }

    try {
      saveProfile({ name, email: nextEmail });
      saveSessionEmail(nextEmail);
      setProfileNotice("Profile saved.");
    } catch (cause) {
      setProfileNotice(
        cause instanceof Error ? cause.message : "Could not save your profile.",
      );
    }
  }

  function handleSettingsSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSettingsNotice("");
    const formData = new FormData(event.currentTarget);
    const settings: DashboardSettings = {
      theme: formData.get("theme") === "ocean" ? "ocean" : "slate",
      notifications: {
        taskReminders: formData.get("taskReminders") === "on",
        productUpdates: formData.get("productUpdates") === "on",
      },
    };

    try {
      saveSettings(settings);
      setSettingsNotice("Preferences saved.");
    } catch (cause) {
      setSettingsNotice(
        cause instanceof Error ? cause.message : "Could not save preferences.",
      );
    }
  }

  const profile = profileFromStore.profile;
  const settings = settingsFromStore.settings;
  const profileFormKey = `${profile?.name ?? ""}:${profile?.email ?? email ?? ""}`;

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
          Workspace
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Settings
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Update your account, choose the dashboard background, and manage preferences.
        </p>
      </div>

      {(profileFromStore.error || settingsFromStore.error) && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          {profileFromStore.error ?? settingsFromStore.error}
        </p>
      )}

      <section className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-6">
        <h3 className="text-lg font-semibold text-slate-900">Account details</h3>
        <p className="mt-1 text-sm text-slate-500">
          These details are saved in this browser.
        </p>
        <form
          key={profileFormKey}
          className="mt-5 grid gap-4 sm:grid-cols-2"
          onSubmit={handleProfileSave}
        >
          <label className="text-sm font-medium text-slate-700">
            Display name
            <input
              name="name"
              defaultValue={profile?.name ?? email?.split("@")[0] ?? ""}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Email address
            <input
              name="email"
              type="email"
              defaultValue={profile?.email ?? email ?? ""}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Save account details
            </button>
            {profileNotice && (
              <p className="mt-3 text-sm text-slate-600" role="status">{profileNotice}</p>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-6">
        <h3 className="text-lg font-semibold text-slate-900">Appearance and notifications</h3>
        <form
          key={settingsSnapshot ?? "default-settings"}
          className="mt-5 space-y-6"
          onSubmit={handleSettingsSave}
        >
          <label className="block text-sm font-medium text-slate-700">
            Dashboard background
            <select
              name="theme"
              defaultValue={settings.theme}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-500 sm:max-w-sm"
            >
              <option value="slate">Cool slate</option>
              <option value="ocean">Ocean gradient</option>
            </select>
          </label>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-slate-800">
              Notification preferences
            </legend>
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                name="taskReminders"
                defaultChecked={settings.notifications.taskReminders}
                className="mt-0.5 size-4 accent-teal-700"
              />
              <span>
                <span className="block font-medium">Task reminders</span>
                <span className="mt-1 block text-slate-500">
                  Keep task reminder preference enabled for this browser.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                name="productUpdates"
                defaultChecked={settings.notifications.productUpdates}
                className="mt-0.5 size-4 accent-teal-700"
              />
              <span>
                <span className="block font-medium">Product updates</span>
                <span className="mt-1 block text-slate-500">
                  Keep product update preference enabled for this browser.
                </span>
              </span>
            </label>
          </fieldset>

          <div>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              Save preferences
            </button>
            {settingsNotice && (
              <p className="mt-3 text-sm text-slate-600" role="status">{settingsNotice}</p>
            )}
          </div>
        </form>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-slate-900">Go to</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className="rounded-xl border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur transition hover:border-teal-300 hover:bg-white hover:shadow-md"
            >
              <span className="font-semibold text-slate-900">{route.label}</span>
              <span className="mt-1 block text-sm text-slate-500">
                {route.description}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
