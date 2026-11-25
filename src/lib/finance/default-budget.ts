import { Budget } from "@/lib/db/types/finance";

export const DEFAULT_BUDGET: Omit<Budget, "id" | "month"> = {
  food: 18_000,
  transport: 26_000,
  data: 10_000,
  family: 23_000,
  miscellaneous: 15_000,
};
