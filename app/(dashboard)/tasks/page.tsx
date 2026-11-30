"use client";

import { useState } from "react";
import { tasks as initialTasks } from "@/lib/mock-data/tasks";
import type { Task } from "@/types/task";   

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTitle, setNewTitle] = useState("");

  function toggleTask(id: number) {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function addTask() {
  const title = newTitle.trim();
  if (title === "") return;

  const newTask: Task = {
    id: Date.now(),
    title: title,
    completed: false,
    priority: "medium",
  };

  setTasks([...tasks, newTask]);
  setNewTitle("");
}

function deleteTask(id: number) {
  setTasks(tasks.filter((task) => task.id !== id));
}

  return (
    <div className="p-6">
      <ul className="flex flex-col gap-3">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-3 rounded-lg border p-4"
          >
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTask(task.id)}
              className="cursor-pointer size-4"
            />
            <span className={task.completed ? "text-gray-400 line-through" : ""}>
              {task.title}
            </span>
            <span className="ml-auto text-sm text-gray-500">
              {task.priority}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}