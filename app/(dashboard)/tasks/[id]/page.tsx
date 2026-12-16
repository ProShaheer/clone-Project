
import { notFound } from "next/navigation";
import TaskDetailsClient from "./task-details-client";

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

  return <TaskDetailsClient taskId={taskId} />;
}
