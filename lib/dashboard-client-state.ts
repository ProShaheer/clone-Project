export const SESSION_EMAIL_KEY = "dashboard-session-email";
export const PROFILE_KEY = "dashboard-profile";
export const SETTINGS_KEY = "dashboard-settings";

const SESSION_EVENT = "dashboard-session-updated";
const PROFILE_EVENT = "dashboard-profile-updated";
const SETTINGS_EVENT = "dashboard-settings-updated";

export type DashboardProfile = {
  name: string;
  email: string;
};

export type DashboardSettings = {
  theme: "slate" | "ocean";
  notifications: {
    taskReminders: boolean;
    productUpdates: boolean;
  };
};

export const DEFAULT_DASHBOARD_SETTINGS: DashboardSettings = {
  theme: "slate",
  notifications: {
    taskReminders: true,
    productUpdates: false,
  },
};

function subscribeToEvents(
  events: string[],
  callback: () => void,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  events.forEach((event) => window.addEventListener(event, callback));
  return () => {
    events.forEach((event) => window.removeEventListener(event, callback));
  };
}

export function getSessionEmailSnapshot(): string | null {
  return typeof window === "undefined"
    ? null
    : window.sessionStorage.getItem(SESSION_EMAIL_KEY);
}

export function getServerSessionEmailSnapshot(): null {
  return null;
}

export function subscribeToSession(callback: () => void): () => void {
  return subscribeToEvents(["storage", SESSION_EVENT], callback);
}

export function saveSessionEmail(email: string): void {
  window.sessionStorage.setItem(SESSION_EMAIL_KEY, email);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function clearSession(): void {
  window.sessionStorage.removeItem(SESSION_EMAIL_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function getProfileSnapshot(): string | null {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(PROFILE_KEY);
}

export function getServerProfileSnapshot(): null {
  return null;
}

export function subscribeToProfile(callback: () => void): () => void {
  return subscribeToEvents(["storage", PROFILE_EVENT], callback);
}

export function saveProfile(profile: DashboardProfile): void {
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event(PROFILE_EVENT));
}

export function getSettingsSnapshot(): string | null {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(SETTINGS_KEY);
}

export function getServerSettingsSnapshot(): null {
  return null;
}

export function subscribeToSettings(callback: () => void): () => void {
  return subscribeToEvents(["storage", SETTINGS_EVENT], callback);
}

export function saveSettings(settings: DashboardSettings): void {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}
