import { NextResponse } from "next/server";
import {
    getAllTasks,
    createTask,
    
} from "@/services/task.service";
import { createTaskSchema } from "@/schemas/task.schema";

export async function GET() {
    const tasks = getAllTasks();

    return NextResponse.json({
        success: true,
        data: tasks,
    });
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const result = createTaskSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Validation failed",
                    errors: result.error.flatten(),
                },
                { status: 400 },
            );
        }

        const { title, priority } = result.data;
        const taskPriority = priority ?? "medium";
        
        // Validate title
        if (
            typeof title !== "string" ||
            title.trim() === ""
        ) {
            return NextResponse.json(
                { success: false, message: "A valid title is required." },
                { status: 400 },
            );
        }

       
        // Validate priority
        if (
            !["low", "medium", "high"].includes(taskPriority)
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid priority." },
                { status: 400 },
            );
        }

        // Create task through service
        const newTask = createTask(
            title.trim(),
            taskPriority,
        );

        // Return created task
        return NextResponse.json(
            {
                success: true,
                data: newTask,
            },
            { status: 201 },
        );
    } catch (error) {
        console.error("POST /api/tasks error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Invalid JSON request body.",
            },
            { status: 400 },
        );
    }
}
