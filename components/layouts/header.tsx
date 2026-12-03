"use client";

import Link from "next/link";
import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { signOutAction } from "@/app/auth/actions";
import { initialAuthActionState } from "@/lib/auth-action-state";
import {
  addDashboardNotification,
  getNotificationsSnapshot,
  getServerNotificationsSnapshot,
  markAllNotificationsAsRead,
  parseNotificationsSnapshot,
  subscribeToNotifications,
  type DashboardNotificationKind,
} from "@/lib/notification-store";

export default function Header({
  isMobileNavigationOpen,
  onMobileNavigationToggle,
}: {
  isMobileNavigationOpen: boolean;
  onMobileNavigationToggle: () => void;
}) {
  const router = useRouter();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notificationStoreError, setNotificationStoreError] = useState<
    string | null
  >(null);
  const notificationsSnapshot = useSyncExternalStore(
    subscribeToNotifications,
    getNotificationsSnapshot,
    getServerNotificationsSnapshot,
  );
  const { notifications, notificationLoadError } = useMemo(() => {
    try {
      return {
        notifications: parseNotificationsSnapshot(notificationsSnapshot),
        notificationLoadError: null,
      };
    } catch (cause) {
      return {
        notifications: [],
        notificationLoadError:
          cause instanceof Error
            ? cause.message
            : "Could not read saved notifications.",
      };
    }
  }, [notificationsSnapshot]);
  const processedVerificationNotification = useRef(false);
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  useEffect(() => {
    if (processedVerificationNotification.current) return;

    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.get("notification") !== "email-verified") {
      return;
    }

    processedVerificationNotification.current = true;
    try {
      addDashboardNotification(
        "email-verified",
        "Email verified",
        "Your email address has been verified successfully.",
      );
      currentUrl.searchParams.delete("notification");
      router.replace(
        `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
      );
    } catch (cause) {
      console.error("Could not save the email verification notification.", cause);
    }
  }, [router]);

  function handleMarkAllAsRead() {
    try {
      markAllNotificationsAsRead();
      setNotificationStoreError(null);
    } catch (cause) {
      setNotificationStoreError(
        cause instanceof Error
          ? cause.message
          : "Could not update notification status.",
      );
    }
  }

  const [signOutState, signOutFormAction, isSigningOut] = useActionState(
    signOutAction,
    initialAuthActionState,
  );

  return (
    <header className="flex items-center justify-between gap-3 border-b border-teal-200/70 bg-gradient-to-r from-teal-100/95 via-cyan-100/90 to-sky-100/95 px-3 py-3 shadow-sm shadow-teal-900/5 backdrop-blur-xl sm:px-6 sm:py-4">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMobileNavigationToggle}
          aria-label={
            isMobileNavigationOpen ? "Close navigation" : "Open navigation"
          }
          aria-expanded={isMobileNavigationOpen}
          aria-controls="mobile-navigation"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 lg:hidden"
        >
          {isMobileNavigationOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
              <path
                d="m6 6 12 12M18 6 6 18"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
              <path
                d="M4 6h16M4 12h16M4 18h16"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="cursor-pointer inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-base font-semibold text-slate-800 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:text-lg"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          >
            <path d="M19 12H5m7 7-7-7 7-7" />
          </svg>
          Back
        </button>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <div className="relative">
          <button
            type="button"
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={isNotificationsOpen}
            aria-controls="dashboard-notifications"
            onClick={() => setIsNotificationsOpen((isOpen) => !isOpen)}
            className="relative inline-flex size-11 items-center justify-center rounded-full border border-cyan-200 bg-white text-teal-800 shadow-sm transition hover:border-teal-300 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-rose-500 px-1 text-[10px] font-bold leading-none text-white"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {isNotificationsOpen && (
            <section
              id="dashboard-notifications"
              aria-label="Notifications"
              className="absolute right-0 top-full z-50 mt-3 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-xl shadow-slate-900/15"
            >
              <div className="flex items-center justify-between gap-3 border-b border-teal-100 bg-gradient-to-r from-teal-50 to-sky-50 px-4 py-3">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Notifications
                  </h2>
                  <p className="text-xs text-slate-500">
                    {unreadCount === 0
                      ? "You are all caught up."
                      : `${unreadCount} unread`}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-teal-700 transition-colors hover:bg-white hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {(notificationLoadError || notificationStoreError) && (
                <p className="border-b border-rose-100 bg-rose-50 px-4 py-3 text-xs text-rose-800" role="alert">
                  {notificationStoreError ?? notificationLoadError}
                </p>
              )}
              {notifications.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-slate-500">
                  No notifications yet.
                </p>
              ) : (
                <ul className="max-h-80 overflow-y-auto">
                  {notifications.map((notification) => (
                    <li
                      key={notification.id}
                      className={`flex gap-3 border-b border-slate-100 px-4 py-3 last:border-0 ${
                        notification.read ? "bg-white" : "bg-cyan-50/70"
                      }`}
                    >
                      <NotificationSymbol kind={notification.kind} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-800">
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <span
                              aria-label="Unread"
                              className="mt-1.5 size-2 shrink-0 rounded-full bg-teal-600"
                            />
                          )}
                        </div>
                        <p className="mt-0.5 break-words text-xs leading-5 text-slate-600">
                          {notification.message}
                        </p>
                        <time
                          className="mt-1 block text-[11px] text-slate-400"
                          dateTime={new Date(notification.createdAt).toISOString()}
                        >
                          {new Date(notification.createdAt).toLocaleString()}
                        </time>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
        <Link
          href="/profile"
          aria-label="View profile"
          title="Profile"
          className="inline-flex size-11 items-center justify-center rounded-full border border-teal-100 bg-white text-teal-800 shadow-sm transition hover:border-teal-200 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="8" r="3.25" />
            <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
          </svg>
        </Link>
        <form action={signOutFormAction}>
          <button
            type="submit"
            disabled={isSigningOut}
            className="min-h-11 shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
          >
            {isSigningOut ? "Signing out..." : "Sign out"}
          </button>
          {signOutState.error && (
            <span className="sr-only" role="alert">
              {signOutState.error}
            </span>
          )}
        </form>
      </div>
    </header>
  );
}

function NotificationSymbol({
  kind,
}: {
  kind: DashboardNotificationKind;
}) {
  const color =
    kind === "email-verified"
      ? "bg-emerald-100 text-emerald-700"
      : kind === "user-deleted"
        ? "bg-rose-100 text-rose-700"
        : "bg-sky-100 text-sky-700";

  return (
    <span
      aria-hidden="true"
      className={`mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${color}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      >
        {kind === "email-verified" ? (
          <>
            <path d="M3 6h18v12H3z" />
            <path d="m3 7 9 6 9-6M15 17l2 2 4-4" />
          </>
        ) : kind === "user-deleted" ? (
          <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
        ) : (
          <>
            <circle cx="10" cy="8" r="3" />
            <path d="M4 20a6 6 0 0 1 11-3M16 17l2 2 4-4" />
          </>
        )}
      </svg>
    </span>
  );
}