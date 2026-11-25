import { z } from "zod";

export const transactionSchema = z
  .object({
    type: z.enum(["income", "expense"]),

    amount: z.coerce.number().positive("Amount must be greater than zero"),

    category: z
      .enum([
        "food",
        "transport",
        "data",
        "family",
        "miscellaneous",
        "debt",
        "savings",
        "investment",
        "other",
      ])
      .optional(),

    description: z
      .string()
      .trim()
      .min(1, "Description is required")
      .max(100, "Description is too long"),

    date: z.string().min(1, "Date is required"),
  })
  .superRefine((data, context) => {
    if (data.type === "expense" && !data.category) {
      context.addIssue({
        code: "custom",
        path: ["category"],
        message: "Category is required for expenses",
      });
    }
  });

export type TransactionFormValues = z.infer<typeof transactionSchema>;
