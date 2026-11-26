import type { ExpenseCategory, TransactionType } from "@/lib/db/types/finance";

export type TransactionFilters = {
  search: string;
  type: TransactionType | "all";
  category: ExpenseCategory | "all";
  month: string;
};

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilters = {
  search: "",
  type: "all",
  category: "all",
  month: "",
};
