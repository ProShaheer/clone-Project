
import { NextResponse } from "next/server";
import { 
    updateTask,
    deleteTask,
    replaceTask,
 } from "@/services/task.service";
import type { Task } from "@/types/task";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  // Get and validate the task ID
  const { id } = await context.params;
  const taskId = Number(id);

  if (!Number.isInteger(taskId) || taskId <= 0) {
    return NextResponse.json(
      { success: false, message: "Invalid task ID." },
      { status: 400 },
    );
  }

  // Read the request body
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 },
    );
  }

  // Prepare allowed fields for updating
  const updates: Partial<Task> = {};

  if ("title" in body) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json(
        { success: false, message: "Invalid title." },
        { status: 400 },
      );
    }

    updates.title = body.title.trim();
  }

  if ("completed" in body) {
    if (typeof body.completed !== "boolean") {
      return NextResponse.json(
        { success: false, message: "Completed must be true or false." },
        { status: 400 },
      );
    }

    updates.completed = body.completed;
  }

  if ("priority" in body) {
    if (!["low", "medium", "high"].includes(body.priority)) {
      return NextResponse.json(
        { success: false, message: "Invalid priority." },
        { status: 400 },
      );
    }

    updates.priority = body.priority;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { success: false, message: "No valid fields provided." },
      { status: 400 },
    );
  }

  // Update task through the service
  try {
    const updatedTask = updateTask(taskId, updates);

    if (!updatedTask) {
      return NextResponse.json(
        { success: false, message: "Task not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedTask,
    });
  } catch (error) {
    console.error("PATCH /api/tasks/[id] error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 },
    );
  }
}


export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const taskId = Number(id);

  if (!Number.isInteger(taskId) || taskId <= 0) {
    return NextResponse.json(
      { success: false, message: "Invalid task ID." },
      { status: 400 },
    );
  }

  const deletedTask = deleteTask(taskId);

  if (!deletedTask) {
    return NextResponse.json(
      { success: false, message: "Task not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    success: true,
    message: "Task deleted successfully.",
    data: deletedTask,
  });
}


export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const taskId = Number(id);

  if (!Number.isInteger(taskId) || taskId <= 0) {
    return NextResponse.json(
      { success: false, message: "Invalid task ID." },
      { status: 400 },
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    typeof body.completed !== "boolean" ||
    !["low", "medium", "high"].includes(body.priority)
  ) {
    return NextResponse.json(
      { success: false, message: "All valid task fields are required." },
      { status: 400 },
    );
  }

  try {
    const replacedTask = replaceTask(taskId, {
      title: body.title.trim(),
      completed: body.completed,
      priority: body.priority,
    });

    if (!replacedTask) {
      return NextResponse.json(
        { success: false, message: "Task not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Task replaced successfully.",
      data: replacedTask,
    });
  } catch (error) {
    console.error("PUT /api/tasks/[id] error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 },
    );
  }
}


