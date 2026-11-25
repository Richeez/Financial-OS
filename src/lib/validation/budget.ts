import { z } from "zod";

export const budgetSchema = z.object({
  food: z.coerce.number().min(0),
  transport: z.coerce.number().min(0),
  data: z.coerce.number().min(0),
  family: z.coerce.number().min(0),
  miscellaneous: z.coerce.number().min(0),
});

export type BudgetFormValues = z.infer<typeof budgetSchema>;
