
"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { Task } from "@/types/task";

import {
    saveTaskCollections,
    createTaskActivity,
    getTasksSnapshot,
    getServerTasksSnapshot,
    parseTasksSnapshot,
    subscribeToTasks,

    getDeletedTasksSnapshot,
    getServerDeletedTasksSnapshot,
    parseDeletedTasksSnapshot,
    subscribeToDeletedTasks,

    getTaskActivitySnapshot,
    getServerTaskActivitySnapshot,
    parseTaskActivitySnapshot,
    subscribeToTaskActivity,

} from "@/lib/task-store";

export default function TaskDetailsClient({
    taskId,
}: {
    taskId: number;
}) {
    const snapshot = useSyncExternalStore(
        subscribeToTasks,
        getTasksSnapshot,
        getServerTasksSnapshot,
    );

    const deletedTasksSnapshot = useSyncExternalStore(
        subscribeToDeletedTasks,
        getDeletedTasksSnapshot,
        getServerDeletedTasksSnapshot,
    );

    const activitySnapshot = useSyncExternalStore(
        subscribeToTaskActivity,
        getTaskActivitySnapshot,
        getServerTaskActivitySnapshot,
    );

    const tasks = useMemo(() => {
        try {
            return parseTasksSnapshot(snapshot);
        } catch {
            return [];
        }
    }, [snapshot]);

    const deletedTasks = useMemo(() => {
        try {
            return parseDeletedTasksSnapshot(deletedTasksSnapshot);
        } catch {
            return [];
        }
    }, [deletedTasksSnapshot]);

    const activity = useMemo(() => {
        try {
            return parseTaskActivitySnapshot(activitySnapshot);
        } catch {
            return [];
        }
    }, [activitySnapshot]);

    const task = tasks.find((item) => item.id === taskId);

    const [isEditing, setIsEditing] = useState(false);
    const [editedTitle, setEditedTitle] = useState("");
    const [editedPriority, setEditedPriority] =
        useState<Task["priority"]>("medium");
    const [saveError, setSaveError] = useState<string | null>(null);

    function handleSave() {
        const title = editedTitle.trim();

        if (!task || !title) {
            setSaveError(
                !task
                    ? "This task no longer exists."
                    : "Task title cannot be empty.",
            );
            return;
        }

        const updatedTasks = tasks.map((item) =>
            item.id === taskId
                ? {
                    ...item,
                    title,
                    priority: editedPriority,
                }
                : item
        );

        const updatedActivity = createTaskActivity(
            activity,
            title,
            "updated",
        );

        try {
            saveTaskCollections(
                updatedTasks,
                deletedTasks,
                updatedActivity,
            );
            setSaveError(null);
            setIsEditing(false);
        } catch (cause) {
            setSaveError(
                cause instanceof Error
                    ? cause.message
                    : "Could not save task changes.",
            );
        }
    }

    function handleCancel() {
        setSaveError(null);
        setIsEditing(false);
    }

    if (!task) {
        return (
            <div className="p-6">
                <Link
                    href="/tasks"
                    className="text-cyan-600 hover:underline"
                >
                    ← Back to Tasks
                </Link>

                <h1 className="mt-6 text-2xl font-bold">
                    Task not found
                </h1>

                <p className="mt-2 text-slate-500">
                    This task does not exist or may have been deleted.
                </p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <Link
                href="/tasks"
                className="inline-block mb-4 text-cyan-600 hover:text-cyan-800 hover:underline transition-colors"
            >
                ← Back to Tasks
            </Link>

            {isEditing ? (
                <div>
                    <h2 className="text-xl font-bold">Edit Task</h2>

                    <label className="mt-4 block">
                        Task Title

                        <input
                            type="text"
                            value={editedTitle}
                            onChange={(event) => {
                                setEditedTitle(event.target.value);
                                setSaveError(null);
                            }}
                            className="mt-2 w-full rounded-lg border p-3"
                        />
                    </label>

                    <label className="mt-4 block">
                        Task Priority

                        <select
                            value={editedPriority}
                            onChange={(event) =>
                                setEditedPriority(
                                    event.target.value as Task["priority"],
                                )
                            }
                            className="mt-2 w-full rounded-lg border p-3"
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </label>

                    {saveError && (
                        <p
                            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                            role="alert"
                        >
                            {saveError}
                        </p>
                    )}

                    <div className="mt-4 flex gap-3">
                        <button
                            onClick={handleSave}
                            className="rounded-lg bg-cyan-600 px-4 py-2 text-white"
                        >
                            Save Changes
                        </button>

                        <button
                            onClick={handleCancel}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700"
                        >
                            Cancel
                        </button>
                    </div>

                </div>
            ) : (
                <div>
                    <h1 className="text-2xl font-bold">{task.title}</h1>

                    <p className="mt-2">
                        Status: {task.completed ? "Completed" : "Pending"}
                    </p>

                    <p className="mt-2">
                        Priority: {task.priority}
                    </p>

                    <button
                        onClick={() => {
                            setEditedTitle(task.title);
                            setEditedPriority(task.priority);
                            setSaveError(null);
                            setIsEditing(true);
                        }}
                        className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-white"
                    >
                        Edit Task
                    </button>
                </div>
            )}

            <div className="mt-6">
                <h2 className="text-xl font-semibold">Recent Activity</h2>

                {activity.length === 0 ? (
                    <p className="mt-2 text-slate-500">
                        No activity yet.
                    </p>
                ) : (
                    <div className="mt-3 space-y-3">
                        {activity.map((item) => (
                            <div
                                key={item.id}
                                className="rounded-lg border p-3"
                            >
                                <p>{item.taskTitle}</p>

                                <p className="text-sm text-slate-500">
                                    Action: {item.action}
                                </p>

                                <p>
                                    {new Date(item.timestamp).toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
