
"use client";

import { useEffect, useMemo, useState } from "react";
import { tasks as initialTasks } from "@/lib/mock-data/tasks";
import type { Task } from "@/types/task";

type Filter = "all" | "pending" | "completed";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTitle, setNewTitle] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved tasks from the browser
  useEffect(() => {
    const savedTasks = localStorage.getItem("dashboard-tasks");

    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks) as Task[]);
      } catch {
        localStorage.removeItem("dashboard-tasks");
      }
    }

    setIsLoaded(true);
  }, []);

  // Save tasks whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("dashboard-tasks", JSON.stringify(tasks));
    }
  }, [tasks, isLoaded]);

  function addTask() {
    const title = newTitle.trim();

    if (!title) return;

    const newTask: Task = {
      id: Date.now(),
      title,
      completed: false,
      priority: "medium",
    };

    setTasks((currentTasks) => [...currentTasks, newTask]);
    setNewTitle("");
  }

  function toggleTask(id: number) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  function deleteTask(id: number) {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== id)
    );
  }

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const completionRate =
    tasks.length === 0
      ? 0
      : Math.round((completedCount / tasks.length) * 100);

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

  if (!isLoaded) {
    return <div className="p-8 text-gray-500">Loading tasks...</div>;
  }

  return (
    <div className="min-h-screen space-y-7 bg-gray-50 p-5 sm:p-8">

      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            WORKSPACE / TASK MANAGEMENT
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            My Tasks
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Organize your work and keep track of your progress.
          </p>
        </div>

        <div className="rounded-xl border bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
          <span className="font-semibold text-gray-900">
            {completionRate}%
          </span>{" "}
          completion rate
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Tasks"
          value={tasks.length}
          description="All your tasks"
          color="text-gray-900"
        />
        <StatCard
          label="Completed"
          value={completedCount}
          description="Successfully finished"
          color="text-green-600"
        />
        <StatCard
          label="Pending"
          value={pendingCount}
          description="Still needs attention"
          color="text-orange-600"
        />
      </div>

      {/* Progress */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Your progress</h3>
          <span className="text-sm font-semibold text-blue-600">
            {completionRate}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="mt-3 text-xs text-gray-500">
          {completedCount} out of {tasks.length} tasks completed
        </p>
      </section>

      {/* Add task */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-gray-900">Create a new task</h3>
        <p className="mt-1 text-sm text-gray-500">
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

      {/* Task list */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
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

        {/* Filters */}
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

        {/* List */}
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
                  className="flex flex-wrap items-center gap-3 py-4"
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
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  color,
}: {
  label: string;
  value: number;
  description: string;
  color: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <h3 className={`mt-3 text-3xl font-bold ${color}`}>{value}</h3>
      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}
