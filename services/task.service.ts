
import { tasks as initialTasks } from "@/lib/mock-data/tasks";
import type { Task } from "@/types/task";

// Temporary in-memory storage
const tasks: Task[] = [...initialTasks];

// Get all tasks
export function getAllTasks(): Task[] {
  return tasks;
}
export function getTaskById(id: number): Task | null {
  const task = tasks.find((task) => task.id === id);

  return task ?? null;
}

// Create a new task
export function createTask(
  title: string,
  priority: Task["priority"],
): Task {
  const newTask: Task = {
    id: Date.now(),
    title,
    completed: false,
    priority,
  };

  tasks.push(newTask);

  return newTask;
}

// Update an existing task
export function updateTask(
  id: number,
  updates: Partial<Task>,
): Task | null {
  const taskIndex = tasks.findIndex((task) => task.id === id);

  if (taskIndex === -1) {
    return null;
  }

  tasks[taskIndex] = {
    ...tasks[taskIndex],
    ...updates,
  };

  return tasks[taskIndex];
}



export function deleteTask(id: number): Task | null {
  const taskIndex = tasks.findIndex((task) => task.id === id);

  if (taskIndex === -1) {
    return null;
  }

  const [deletedTask] = tasks.splice(taskIndex, 1);

  return deletedTask;
}


// Replace an existing task
export function replaceTask(
  id: number,
  newTask: Omit<Task, "id">,
): Task | null {
  const taskIndex = tasks.findIndex((task) => task.id === id);

  if (taskIndex === -1) {
    return null;
  }

  const updatedTask: Task = {
    id,
    ...newTask,
  };

  tasks[taskIndex] = updatedTask;

  return updatedTask;
}

