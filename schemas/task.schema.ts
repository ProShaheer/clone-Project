import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().trim().min(1),
  priority: z.enum(["low", "medium", "high"]).optional(),
});