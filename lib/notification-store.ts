export const NOTIFICATIONS_STORAGE_KEY = "dashboard-notifications";
export const NOTIFICATION_LIMIT = 25;

const NOTIFICATIONS_UPDATED_EVENT = "dashboard-notifications-updated";

export type DashboardNotificationKind =
  | "email-verified"
  | "user-updated"
  | "user-deleted";

export type DashboardNotification = {
  id: string;
  kind: DashboardNotificationKind;
  title: string;
  message: string;
  createdAt: number;
  read: boolean;
};

function isDashboardNotification(
  value: unknown,
): value is DashboardNotification {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "kind" in value &&
    (value.kind === "email-verified" ||
      value.kind === "user-updated" ||
      value.kind === "user-deleted") &&
    "title" in value &&
    typeof value.title === "string" &&
    "message" in value &&
    typeof value.message === "string" &&
    "createdAt" in value &&
    typeof value.createdAt === "number" &&
    Number.isFinite(value.createdAt) &&
    "read" in value &&
    typeof value.read === "boolean"
  );
}

export function getNotificationsSnapshot(): string | null {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
}

export function getServerNotificationsSnapshot(): null {
  return null;
}

export function subscribeToNotifications(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", callback);
  window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, callback);
  };
}

export function parseNotificationsSnapshot(
  snapshot: string | null,
): DashboardNotification[] {
  if (!snapshot) {
    return [];
  }

  const parsed: unknown = JSON.parse(snapshot);
  if (
    !Array.isArray(parsed) ||
    !parsed.every(isDashboardNotification)
  ) {
    throw new Error("Saved notification data is invalid.");
  }

  return parsed;
}

function saveNotifications(notifications: DashboardNotification[]): void {
  window.localStorage.setItem(
    NOTIFICATIONS_STORAGE_KEY,
    JSON.stringify(notifications.slice(0, NOTIFICATION_LIMIT)),
  );
  window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
}

export function addDashboardNotification(
  kind: DashboardNotificationKind,
  title: string,
  message: string,
): void {
  const createdAt = Date.now();
  const id = `${createdAt}-${Math.random().toString(36).slice(2)}`;
  const notification: DashboardNotification = {
    id,
    kind,
    title,
    message,
    createdAt,
    read: false,
  };

  const existing = parseNotificationsSnapshot(getNotificationsSnapshot());
  saveNotifications([notification, ...existing]);
}

export function markAllNotificationsAsRead(): void {
  const notifications = parseNotificationsSnapshot(getNotificationsSnapshot());
  if (!notifications.some((notification) => !notification.read)) {
    return;
  }

  saveNotifications(
    notifications.map((notification) => ({ ...notification, read: true })),
  );
}
