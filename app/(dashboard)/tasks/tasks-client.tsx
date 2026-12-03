
"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { tasks as initialTasks } from "@/lib/mock-data/tasks";
import {
  createTaskActivity,
  getDeletedTasksSnapshot,
  getServerDeletedTasksSnapshot,
  getServerTaskActivitySnapshot,
  getServerTasksSnapshot,
  getTaskActivitySnapshot,
  getTasksSnapshot,
  parseDeletedTasksSnapshot,
  parseTaskActivitySnapshot,
  parseTasksSnapshot,
  saveTaskCollections,
  subscribeToDeletedTasks,
  subscribeToTaskActivity,
  subscribeToTasks,
  type DeletedTask,
  type TaskActivity,
  type TaskActivityAction,
} from "@/lib/task-store";
import type { Task } from "@/types/task";

type Filter = "all" | "pending" | "completed";

const activityLabels: Record<TaskActivityAction, string> = {
  created: "Added",
  completed: "Completed",
  reopened: "Reopened",
  deleted: "Moved to recently deleted",
  restored: "Restored",
  "permanently-deleted": "Permanently deleted",
};

export default function TasksPage() {
  const taskSnapshot = useSyncExternalStore(
    subscribeToTasks,
    getTasksSnapshot,
    getServerTasksSnapshot,
  );
  const deletedTasksSnapshot = useSyncExternalStore(
    subscribeToDeletedTasks,
    getDeletedTasksSnapshot,
    getServerDeletedTasksSnapshot,
  );
  const taskActivitySnapshot = useSyncExternalStore(
    subscribeToTaskActivity,
    getTaskActivitySnapshot,
    getServerTaskActivitySnapshot,
  );
  const { tasks, deletedTasks, activity, loadError } = useMemo(() => {
    const errors: string[] = [];
    let tasks = initialTasks;
    let deletedTasks: DeletedTask[] = [];
    let activity: TaskActivity[] = [];

    try {
      tasks = parseTasksSnapshot(taskSnapshot);
    } catch (cause) {
      errors.push(
        cause instanceof Error ? cause.message : "Could not read saved tasks.",
      );
    }

    try {
      deletedTasks = parseDeletedTasksSnapshot(deletedTasksSnapshot);
    } catch (cause) {
      errors.push(
        cause instanceof Error
          ? cause.message
          : "Could not read recently deleted tasks.",
      );
    }

    try {
      activity = parseTaskActivitySnapshot(taskActivitySnapshot);
    } catch (cause) {
      errors.push(
        cause instanceof Error
          ? cause.message
          : "Could not read recent task activity.",
      );
    }

    return { tasks, deletedTasks, activity, loadError: errors.join(" ") || null };
  }, [taskSnapshot, deletedTasksSnapshot, taskActivitySnapshot]);
  const [newTitle, setNewTitle] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [saveError, setSaveError] = useState<string | null>(null);

  function updateTaskCollections(
    nextTasks: Task[],
    nextDeletedTasks: DeletedTask[],
    activityTitle?: string,
    activityAction?: TaskActivityAction,
  ): boolean {
    const nextActivity =
      activityTitle && activityAction
        ? createTaskActivity(activity, activityTitle, activityAction)
        : activity;

    try {
      saveTaskCollections(nextTasks, nextDeletedTasks, nextActivity);
      setSaveError(null);
      return true;
    } catch (cause) {
      setSaveError(
        cause instanceof Error ? cause.message : "Could not save task changes.",
      );
      return false;
    }
  }

  function addTask() {
    const title = newTitle.trim();

    if (!title) return;

    const newTask: Task = {
      id: Date.now(),
      title,
      completed: false,
      priority: "medium",
    };

    if (
      updateTaskCollections(
        [...tasks, newTask],
        deletedTasks,
        newTask.title,
        "created",
      )
    ) {
      setNewTitle("");
    }
  }

  function toggleTask(id: number) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    updateTaskCollections(
      tasks.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
      deletedTasks,
      task.title,
      task.completed ? "reopened" : "completed",
    );
  }

  function deleteTask(id: number) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    updateTaskCollections(
      tasks.filter((item) => item.id !== id),
      [...deletedTasks, { ...task, deletedAt: Date.now() }],
      task.title,
      "deleted",
    );
  }

  function restoreTask(deletedTask: DeletedTask) {
    const task: Task = {
      id: deletedTask.id,
      title: deletedTask.title,
      completed: deletedTask.completed,
      priority: deletedTask.priority,
    };

    updateTaskCollections(
      [...tasks, task],
      deletedTasks.filter((item) => item.id !== deletedTask.id),
      task.title,
      "restored",
    );
  }

  function permanentlyDeleteTask(deletedTask: DeletedTask) {
    updateTaskCollections(
      tasks,
      deletedTasks.filter((item) => item.id !== deletedTask.id),
      deletedTask.title,
      "permanently-deleted",
    );
  }

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const completionRate =
    tasks.length === 0
      ? 0
      : Math.round((completedCount / tasks.length) * 100);
  const progressColor =
    completionRate <= 20 ? "bg-red-500" : "bg-emerald-500";
  const progressTextColor =
    completionRate <= 20 ? "text-red-600" : "text-emerald-600";

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "pending" && !task.completed) ||
        (filter === "completed" && task.completed);

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-slate-500">
            WORKSPACE / TASK MANAGEMENT
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Tasks
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Organize your work and keep track of your progress.
          </p>
        </div>

        <div className="w-fit rounded-xl border border-sky-100 bg-sky-50/90 px-4 py-3 text-sm text-slate-600 shadow-md shadow-sky-900/5 backdrop-blur">
          <span className={`font-semibold ${progressTextColor}`}>
            {completionRate}%
          </span>{" "}
          completion rate
        </div>
      </div>

      {(loadError || saveError) && (
        <p
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {saveError ?? loadError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Tasks"
          value={tasks.length}
          description="All your tasks"
          color="text-sky-700"
          surface="border-sky-100 bg-sky-50/90"
        />
        <StatCard
          label="Completed"
          value={completedCount}
          description="Successfully finished"
          color="text-emerald-700"
          surface="border-emerald-100 bg-emerald-50/90"   
        />
        <StatCard
          label="Pending"
          value={pendingCount}
          description="Still needs attention"
          color="text-amber-700"
          surface="border-amber-100 bg-amber-50/90"
        />
      </div>

      <section className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-100/90 via-white/85 to-cyan-100/80 p-4 shadow-lg shadow-teal-900/5 backdrop-blur transition-all duration-200 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-900/10 sm:p-5">
        <div className="mb-2 flex justify-between text-sm">
          <h3 className="font-medium text-teal-700">Completion Rate</h3>
          <span className={progressTextColor}>
            {completionRate}%
          </span>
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
        <p className="mt-3 text-xs text-slate-400">
          {completedCount} out of {tasks.length} tasks completed
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-100/85 via-white/85 to-blue-100/75 p-4 shadow-lg shadow-sky-900/5 backdrop-blur sm:p-5">
        <h3 className="font-semibold text-slate-600">Create a new task</h3>
        <p className="mt-1 text-sm text-slate-400">
          Add something you want to get done.
        </p>

        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            addTask();
          }}
        >
          <input
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder="What needs to be done?"
            className="min-w-0 flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Add Task
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-100/85 via-indigo-50/85 to-violet-100/75 p-4 shadow-lg shadow-blue-900/5 backdrop-blur sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              All Tasks
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Manage your daily activities.
            </p>
          </div>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks..."
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {(["all", "pending", "completed"] as Filter[]).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                filter === item
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {filteredTasks.length === 0 ? (
            <div className="rounded-lg border border-dashed py-12 text-center">
              <p className="font-medium text-gray-700">No tasks found</p>
              <p className="mt-1 text-sm text-gray-500">
                Try another filter or add a new task.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {filteredTasks.map((task) => (
                <li
                  key={task.id}
                  className="group/task flex flex-wrap items-center gap-3 rounded-xl border border-transparent px-3 py-4 transition-all duration-200 hover:border-teal-100 hover:bg-gradient-to-r hover:from-teal-50/90 hover:via-white/80 hover:to-cyan-50/80 hover:shadow-md hover:shadow-teal-900/5"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="size-4 cursor-pointer accent-blue-600"
                  />

                  <span
                    className={`min-w-0 flex-1 break-words text-sm ${
                      task.completed
                        ? "text-gray-400 line-through"
                        : "font-medium text-gray-800"
                    }`}
                  >
                    {task.title}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 group-hover/task:scale-105 group-hover/task:shadow-sm ${
                      task.completed
                        ? "bg-emerald-50 text-emerald-700 group-hover/task:bg-emerald-100"
                        : "bg-amber-50 text-amber-800 group-hover/task:bg-amber-100"
                    }`}
                  >
                    {task.completed ? "Completed" : "Pending"}
                  </span>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                    {task.priority}
                  </span>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-4 border-t pt-4 text-xs text-gray-500">
          Showing {filteredTasks.length} of {tasks.length} tasks
        </p>
      </section>

      <section className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-100/75 via-white/85 to-rose-50/80 p-4 shadow-lg shadow-rose-900/5 backdrop-blur sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Recently deleted
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Deleted tasks stay here until you restore or permanently remove them.
            </p>
          </div>
          <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-700">
            {deletedTasks.length}
          </span>
        </div>

        {deletedTasks.length === 0 ? (
          <p className="mt-5 rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">
            No deleted tasks yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {deletedTasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium text-slate-800">
                    {task.title}
                  </p>
                  <time
                    className="mt-1 block text-xs text-slate-500"
                    dateTime={new Date(task.deletedAt).toISOString()}
                  >
                    Deleted {new Date(task.deletedAt).toLocaleString()}
                  </time>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => restoreTask(task)}
                    className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
                  >
                    Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => permanentlyDeleteTask(task)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    Delete forever
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-cyan-200/80 bg-gradient-to-br from-cyan-100/80 via-white/85 to-emerald-100/70 p-4 shadow-lg shadow-cyan-900/5 backdrop-blur sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Recent activity
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              The latest task changes, including deleted and restored tasks.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
            {activity.length}
          </span>
        </div>

        {activity.length === 0 ? (
          <p className="mt-5 rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">
            Your task activity will appear here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {activity.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="min-w-0 break-words text-sm text-slate-700">
                  <span className="font-semibold">{activityLabels[item.action]}</span>
                  {" "}{item.taskTitle}
                </p>
                <time
                  className="text-xs text-slate-500"
                  dateTime={new Date(item.timestamp).toISOString()}
                >
                  {new Date(item.timestamp).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  color,
  surface,
}: {
  label: string;
  value: number;
  description: string;
  color: string;
  surface: string;
}) {
  return (
    <div className={`rounded-xl border p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${surface}`}>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <h3 className={`mt-3 text-3xl font-bold ${color}`}>{value}</h3>
      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}
