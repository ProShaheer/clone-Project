"use client";

import { useMemo, useSyncExternalStore } from "react";
import StatCard from "@/components/shared/stat-card";
import { dashboardStats } from "@/lib/mock-data/dashboard";
import {
  getServerTasksSnapshot,
  getTasksSnapshot,
  parseTasksSnapshot,
  subscribeToTasks,
} from "@/lib/task-store";

export default function DashboardPage() {
  const taskSnapshot = useSyncExternalStore(
    subscribeToTasks,
    getTasksSnapshot,
    getServerTasksSnapshot,
  );
  const { tasks, loadError } = useMemo(() => {
    try {
      return { tasks: parseTasksSnapshot(taskSnapshot), loadError: null };
    } catch (cause) {
      return {
        tasks: parseTasksSnapshot(null),
        loadError:
          cause instanceof Error ? cause.message : "Could not read saved tasks.",
      };
    }
  }, [taskSnapshot]);
  const completedTasks = tasks.filter((task) => task.completed).length;

  const pendingTasks = tasks.filter((task) => !task.completed).length;

  const completionRate = tasks.length === 0
    ? 0
    : Math.round((completedTasks / tasks.length) * 100);
  const progressColor = completionRate <= 20 ? "bg-red-500" : "bg-emerald-500";
  const progressTextColor = completionRate <= 20 ? "text-red-600" : "text-emerald-600";
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Dashboard Overview
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here&apos;s what&apos;s happening with your workspace.
        </p>
      </div>

      {loadError && (
        <p
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {loadError}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </div>


      <section className="rounded-2xl border border-white/80 bg-white/80 p-4 shadow-lg shadow-slate-900/5 backdrop-blur sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">
            Recent Tasks
          </h3>

          <span className="text-sm text-blue-500">
            {tasks.length} tasks
          </span>
        </div>

        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex min-w-0 items-center justify-between gap-3 border-b pb-4 last:border-0"
            >
              <div className="min-w-0">
                <p className="break-words font-medium text-gray-800">
                  {task.title}
                </p>

                <p className="text-sm text-gray-500">
                  {task.completed ? "Completed" : "Pending"}
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs capitalize">
                {task.priority}
              </span>
            </div>
          ))}
        </div>
      </section>


     
      <section className="rounded-2xl border border-white/80 bg-white/80 p-4 shadow-lg shadow-slate-900/5 backdrop-blur sm:p-6">
        <h3 className="mb-5 text-lg font-semibold">
          Task Analytics
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-sky-100 bg-sky-50/90 p-4">
            <p className="text-sm font-medium text-sky-700">
              Total Tasks
            </p>
            <h4 className="mt-2 text-2xl font-bold">
              {tasks.length}
            </h4>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/90 p-4">
            <p className="text-sm font-medium text-emerald-700">
              Completed Tasks
            </p>
            <h4 className="mt-2 text-2xl font-bold text-green-600">
              {completedTasks}
            </h4>
          </div>

          <div className="rounded-xl border border-amber-100 bg-amber-50/90 p-4">
            <p className="text-sm font-medium text-amber-700">
              Pending Tasks
            </p>
            <h4 className="mt-2 text-2xl font-bold text-orange-600">
              {pendingTasks}
            </h4>
          </div>

        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium text-teal-700">Completion Rate</span>
            <span className={progressTextColor}>{completionRate}%</span>
          </div>

          <div
            className="h-3 overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-label="Task completion"
            aria-valuenow={completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full transition-all ${progressColor}`}
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </section>



    </div>
  );
}
