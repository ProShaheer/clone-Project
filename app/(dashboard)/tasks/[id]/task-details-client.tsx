
"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";

import {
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

    function handleSave() {
        const updatedTasks = tasks.map((item) =>
            item.id === taskId
                ? {
                    ...item,
                    title: editedTitle,
                }
                : item
        );

        console.log(updatedTasks);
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
                            onChange={(event) =>
                                setEditedTitle(event.target.value)
                            }
                            className="mt-2 w-full rounded-lg border p-3"
                        />
                    </label>

                    <button
                        onClick={handleSave}
                        className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-white"
                    >
                        Save Changes
                    </button>
                    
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
