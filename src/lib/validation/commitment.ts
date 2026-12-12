import { z } from "zod";

export const commitmentCategories = [
  "bill",
  "debt",
  "savings",
  "family",
  "other",
] as const;

function isValidDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const commitmentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Commitment title is required.")
    .max(100, "Title cannot exceed 100 characters."),

  amount: z.coerce
    .number()
    .finite("Enter a valid amount.")
    .positive("Amount must be greater than zero."),

  category: z.enum(commitmentCategories, {
    message: "Please select a category.",
  }),

  dueDate: z
    .string()
    .refine(isValidDateOnly, "Please provide a valid due date."),
});

export type CommitmentFormValues = z.infer<typeof commitmentSchema>;
