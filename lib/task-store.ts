import { tasks as defaultTasks } from "@/lib/mock-data/tasks";
import type { Task } from "@/types/task";

export const TASKS_STORAGE_KEY = "dashboard-tasks";
export const DELETED_TASKS_STORAGE_KEY = "dashboard-deleted-tasks";
export const TASK_ACTIVITY_STORAGE_KEY = "dashboard-task-activity";
export const TASK_ACTIVITY_LIMIT = 10;

const TASKS_UPDATED_EVENT = "dashboard-tasks-updated";

export type DeletedTask = Task & {
  deletedAt: number;
};

export type TaskActivityAction =
  | "created"
  | "updated"
  | "completed"
  | "reopened"
  | "deleted"
  | "restored"
  | "permanently-deleted"
  | "saveTaskCollections"
  |  "createTaskActivity"
  ;

export type TaskActivity = {
  id: string;
  taskTitle: string;
  action: TaskActivityAction;
  timestamp: number;
};

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "number" &&
    "title" in value &&
    typeof value.title === "string" &&
    "completed" in value &&
    typeof value.completed === "boolean" &&
    "priority" in value &&
    (value.priority === "low" ||
      value.priority === "medium" ||
      value.priority === "high")
  );
}

function isDeletedTask(value: unknown): value is DeletedTask {
  return (
    isTask(value) &&
    "deletedAt" in value &&
    typeof value.deletedAt === "number"
  );
}

function isTaskActivity(value: unknown): value is TaskActivity {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "taskTitle" in value &&
    typeof value.taskTitle === "string" &&
    "timestamp" in value &&
    typeof value.timestamp === "number" &&
    "action" in value &&
    (value.action === "created" ||
      value.action === "updated" ||
      value.action === "completed" ||
      value.action === "reopened" ||
      value.action === "deleted" ||
      value.action === "restored" ||
      value.action === "permanently-deleted")
  );
}

export function getTasksSnapshot(): string | null {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(TASKS_STORAGE_KEY);
}

export function getServerTasksSnapshot(): null {
  return null;
}

export function getDeletedTasksSnapshot(): string | null {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(DELETED_TASKS_STORAGE_KEY);
}

export function getServerDeletedTasksSnapshot(): null {
  return null;
}

export function getTaskActivitySnapshot(): string | null {
  return typeof window === "undefined"
    ? null
    : window.localStorage.getItem(TASK_ACTIVITY_STORAGE_KEY);
}

export function getServerTaskActivitySnapshot(): null {
  return null;
}

export function subscribeToTasks(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => { };
  }

  window.addEventListener("storage", callback);
  window.addEventListener(TASKS_UPDATED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(TASKS_UPDATED_EVENT, callback);
  };
}

export const subscribeToDeletedTasks = subscribeToTasks;
export const subscribeToTaskActivity = subscribeToTasks;

export function parseTasksSnapshot(snapshot: string | null): Task[] {
  if (!snapshot) {
    return defaultTasks;
  }

  const parsed: unknown = JSON.parse(snapshot);
  if (!Array.isArray(parsed) || !parsed.every(isTask)) {
    throw new Error("Saved task data is invalid.");
  }

  return parsed;
}

export function parseDeletedTasksSnapshot(
  snapshot: string | null,
): DeletedTask[] {
  if (!snapshot) {
    return [];
  }

  const parsed: unknown = JSON.parse(snapshot);
  if (!Array.isArray(parsed) || !parsed.every(isDeletedTask)) {
    throw new Error("Recently deleted task data is invalid.");
  }

  return parsed;
}

export function parseTaskActivitySnapshot(
  snapshot: string | null,
): TaskActivity[] {
  if (!snapshot) {
    return [];
  }

  const parsed: unknown = JSON.parse(snapshot);
  if (!Array.isArray(parsed) || !parsed.every(isTaskActivity)) {
    throw new Error("Recent task activity data is invalid.");
  }

  return parsed;
}

export function saveTaskCollections(
  tasks: Task[],
  deletedTasks: DeletedTask[],
  activity: TaskActivity[],
): void {
  window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  window.localStorage.setItem(
    DELETED_TASKS_STORAGE_KEY,
    JSON.stringify(deletedTasks),
  );
  window.localStorage.setItem(
    TASK_ACTIVITY_STORAGE_KEY,
    JSON.stringify(activity.slice(0, TASK_ACTIVITY_LIMIT)),
  );
  window.dispatchEvent(new Event(TASKS_UPDATED_EVENT));
}

export function createTaskActivity(
  previousActivity: TaskActivity[],
  taskTitle: string,
  action: TaskActivityAction,
): TaskActivity[] {
  const timestamp = Date.now();
  const id = `${timestamp}-${Math.random().toString(36).slice(2)}`;

  return [
    { id, taskTitle, action, timestamp },
    ...previousActivity,
  ].slice(0, TASK_ACTIVITY_LIMIT);
}
