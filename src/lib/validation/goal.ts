import { z } from "zod";

export const goalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Goal name is required")
    .max(60, "Goal name is too long"),

  type: z.enum(["debt", "savings", "investment", "purchase", "other"]),

  targetAmount: z.coerce
    .number()
    .positive("Target amount must be greater than zero"),

  currentAmount: z.coerce.number().min(0, "Current amount cannot be negative"),

  deadline: z.string().optional(),
});

export type GoalFormValues = z.infer<typeof goalSchema>;
