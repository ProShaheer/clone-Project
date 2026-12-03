"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import type { User } from "@/types/users";
import { addDashboardNotification } from "@/lib/notification-store";
import {
  getServerUsersSnapshot,
  getUsersSnapshot,
  parseUsersSnapshot,
  saveUsers,
  subscribeToUsers,
} from "@/lib/user-store";

export default function UsersPage() {
  const usersSnapshot = useSyncExternalStore(
    subscribeToUsers,
    getUsersSnapshot,
    getServerUsersSnapshot,
  );
  const { users, loadError } = useMemo(() => {
    try {
      return { users: parseUsersSnapshot(usersSnapshot), loadError: null };
    } catch (cause) {
      return {
        users: [],
        loadError:
          cause instanceof Error ? cause.message : "Could not read saved users.",
      };
    }
  }, [usersSnapshot]);
  const [search, setSearch] = useState("");
  const [editDraft, setEditDraft] = useState<User | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredUsers = users.filter((user) => {
    const searchTerm = search.toLowerCase();
    return (
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm)
    );
  });

  function updateDraft(changes: Partial<User>) {
    setEditDraft((current) =>
      current ? { ...current, ...changes } : current,
    );
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editDraft) return;

    const updatedUser = {
      ...editDraft,
      name: editDraft.name.trim(),
      email: editDraft.email.trim(),
      joinedAt: editDraft.joinedAt.trim(),
    };

    if (!updatedUser.name || !updatedUser.email || !updatedUser.joinedAt) {
      setFeedbackError("Name, email, and joined date are required.");
      return;
    }

    const emailAlreadyUsed = users.some(
      (user) =>
        user.id !== updatedUser.id &&
        user.email.toLowerCase() === updatedUser.email.toLowerCase(),
    );
    if (emailAlreadyUsed) {
      setFeedbackError("Another user already has this email address.");
      return;
    }

    try {
      saveUsers(
        users.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
      );
      setEditDraft(null);
      setFeedbackError(null);
      setNotice(`${updatedUser.name}'s details were saved.`);
      try {
        addDashboardNotification(
          "user-updated",
          "User details updated",
          `${updatedUser.name} (${updatedUser.email}) was updated.`,
        );
      } catch (notificationCause) {
        setFeedbackError(
          notificationCause instanceof Error
            ? `User details were saved, but the notification could not be recorded: ${notificationCause.message}`
            : "User details were saved, but the notification could not be recorded.",
        );
      }
    } catch (cause) {
      setFeedbackError(
        cause instanceof Error ? cause.message : "Could not save user details.",
      );
    }
  }

  function handleDelete(user: User) {
    if (!window.confirm(`Delete ${user.name}? This cannot be undone.`)) {
      return;
    }

    try {
      saveUsers(users.filter((item) => item.id !== user.id));
      if (editDraft?.id === user.id) {
        setEditDraft(null);
      }
      setFeedbackError(null);
      setNotice(`${user.name} was deleted.`);
      try {
        addDashboardNotification(
          "user-deleted",
          "User deleted",
          `${user.name} (${user.email}) was removed from the user list.`,
        );
      } catch (notificationCause) {
        setFeedbackError(
          notificationCause instanceof Error
            ? `The user was deleted, but the notification could not be recorded: ${notificationCause.message}`
            : "The user was deleted, but the notification could not be recorded.",
        );
      }
    } catch (cause) {
      setFeedbackError(
        cause instanceof Error ? cause.message : "Could not delete this user.",
      );
    }
  }

  async function handleCopyEmail(email: string) {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard access is unavailable in this browser.");
      }

      await navigator.clipboard.writeText(email);
      setFeedbackError(null);
      setNotice("Email address copied.");
    } catch (cause) {
      setFeedbackError(
        cause instanceof Error ? cause.message : "Could not copy email address.",
      );
    }
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            WORKSPACE / USER MANAGEMENT
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            Users
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Manage your team members and their roles.
          </p>
        </div>
      </div>

      {loadError && (
        <p
          className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {loadError}
        </p>
      )}
      {feedbackError && (
        <p
          className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {feedbackError}
        </p>
      )}
      {notice && (
        <p
          className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          role="status"
        >
          {notice}
        </p>
      )}

      {editDraft && (
        <form
          onSubmit={handleSave}
          className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-100/75 via-white/90 to-cyan-100/70 p-4 shadow-lg shadow-teal-900/5 sm:grid-cols-2 sm:p-5 lg:grid-cols-5"
        >
          <h3 className="text-lg font-semibold text-slate-900 sm:col-span-2 lg:col-span-5">
            Edit {editDraft.name}
          </h3>
          <label className="text-sm font-medium text-slate-700">
            Name
            <input
              autoFocus
              required
              value={editDraft.name}
              onChange={(event) => updateDraft({ name: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Email
            <input
              required
              type="email"
              value={editDraft.email}
              onChange={(event) => updateDraft({ email: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Role
            <select
              value={editDraft.role}
              onChange={(event) =>
                updateDraft({
                  role: event.target.value === "admin" ? "admin" : "member",
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            >
              <option value="admin">Admin</option>
              <option value="member">Member</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Status
            <select
              value={editDraft.status}
              onChange={(event) =>
                updateDraft({
                  status: event.target.value === "active" ? "active" : "inactive",
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Joined date
            <input
              required
              type="date"
              value={editDraft.joinedAt}
              onChange={(event) =>
                updateDraft({ joinedAt: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            />
          </label>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Save changes
            </button>
            <button
              type="button"
              onClick={() => setEditDraft(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-5 rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-100/80 via-white/85 to-cyan-100/75 p-4 shadow-lg shadow-sky-900/5 backdrop-blur sm:p-5">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search users..."
          aria-label="Search users"
          className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      <section className="mt-8 rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-100/70 via-white/85 to-sky-100/75 p-3 shadow-lg shadow-teal-900/5 backdrop-blur sm:p-5">
        <div className="overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[58rem]">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">
                  Joined Date
                </th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-gray-500"
                  >
                    {users.length === 0
                      ? "No users to show."
                      : "No users found. Try adjusting your search."}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="group/edit-row border-b border-gray-100 transition-all duration-200 hover:bg-gradient-to-r hover:from-teal-50/90 hover:via-white/80 hover:to-cyan-50/90 hover:shadow-md hover:shadow-teal-900/5"
                  >
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-800">
                        {user.name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="group/email flex items-center gap-2">
                        <a
                          href={`mailto:${user.email}`}
                          className="text-blue-600 underline hover:text-blue-800"
                        >
                          {user.email}
                        </a>
                        <button
                          type="button"
                          aria-label={`Copy ${user.name}'s email address`}
                          title="Copy email"
                          onClick={() => void handleCopyEmail(user.email)}
                          className="inline-flex size-8 items-center justify-center rounded-md bg-blue-100 text-blue-800 opacity-100 transition-colors hover:bg-blue-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/email:opacity-100"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="size-4"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.8"
                          >
                            <rect x="8" y="8" width="12" height="12" rx="2" />
                            <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${user.role === "admin" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"}`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                          user.status === "active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-500">
                        {user.joinedAt}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit ${user.name}`}
                          title="Edit user"
                          onClick={() => {
                            setEditDraft({ ...user });
                            setFeedbackError(null);
                            setNotice(null);
                          }}
                          className="inline-flex size-9 items-center justify-center rounded-lg bg-teal-100 text-teal-900 opacity-100 transition-all hover:bg-teal-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/edit-row:opacity-100"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="size-4"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.8"
                          >
                            <path d="m15 5 4 4M4 20l4.2-.8L20 7.4 16.6 4 4.8 15.8 4 20Z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${user.name}`}
                          title="Delete user"
                          onClick={() => handleDelete(user)}
                          className="inline-flex size-9 items-center justify-center rounded-lg bg-rose-100 text-rose-800 transition-colors hover:bg-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="size-4"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.8"
                          >
                            <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
