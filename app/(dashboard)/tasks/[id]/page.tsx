import { notFound } from "next/navigation";
import { getTaskById } from "@/services/task.service";

export default async function TaskDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const taskId = Number(id);

  if (!Number.isInteger(taskId) || taskId <= 0) {
    notFound();
  }

  const task = getTaskById(taskId);

  if (!task) {
    notFound();
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">{task.title}</h1>

      <p className="mt-2">Status: {task.completed ? "Completed" : "Pending"}</p>

      <p className="mt-2">Priority: {task.priority}</p>
    </div>
  );
}