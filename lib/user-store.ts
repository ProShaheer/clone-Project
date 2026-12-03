import { users as defaultUsers } from "@/lib/mock-data/users";
import type { User } from "@/types/users";

export const USERS_STORAGE_KEY = "dashboard-users";

const USERS_UPDATED_EVENT = "dashboard-users-updated";

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "number" &&
    Number.isSafeInteger(value.id) &&
    "name" in value &&
    typeof value.name === "string" &&
    "email" in value &&
    typeof value.email === "string" &&
    "role" in value &&
    (value.role === "admin" || value.role === "member") &&
    "status" in value &&
    (value.status === "active" || value.status === "inactive") &&
    "joinedAt" in value &&
    typeof value.joinedAt === "string"
  );
}

export function getUsersSnapshot(): string | null {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(USERS_STORAGE_KEY);
}

export function getServerUsersSnapshot(): null {
  return null;
}

export function subscribeToUsers(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", callback);
  window.addEventListener(USERS_UPDATED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(USERS_UPDATED_EVENT, callback);
  };
}

export function parseUsersSnapshot(snapshot: string | null): User[] {
  if (!snapshot) {
    return defaultUsers;
  }

  const parsed: unknown = JSON.parse(snapshot);
  if (!Array.isArray(parsed) || !parsed.every(isUser)) {
    throw new Error("Saved user data is invalid.");
  }

  return parsed;
}

export function saveUsers(users: User[]): void {
  if (!users.every(isUser)) {
    throw new Error("User data is invalid and could not be saved.");
  }

  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  window.dispatchEvent(new Event(USERS_UPDATED_EVENT));
}
