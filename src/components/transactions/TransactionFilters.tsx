"use client";

import type { ExpenseCategory, TransactionType } from "@/lib/db/types/finance";
import {
  DEFAULT_TRANSACTION_FILTERS,
  type TransactionFilters as Filters,
} from "@/lib/finance/transaction-filters";
import { X } from "lucide-react";

interface TransactionFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const CATEGORIES: Array<{
  value: ExpenseCategory;
  label: string;
}> = [
  { value: "food", label: "Food" },
  { value: "transport", label: "Transport" },
  { value: "data", label: "Data" },
  { value: "family", label: "Family" },
  { value: "miscellaneous", label: "Miscellaneous" },
  { value: "debt", label: "Debt" },
  { value: "savings", label: "Savings" },
  { value: "investment", label: "Investment" },
  { value: "other", label: "Other" },
];

export function TransactionFilters({
  filters,
  onChange,
}: TransactionFiltersProps) {
  function update(field: keyof Filters, value: string) {
    onChange({
      ...filters,
      [field]: value,
    });
  }

  const hasFilters =
    filters.search ||
    filters.type !== "all" ||
    filters.category !== "all" ||
    filters.month;

  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          value={filters.search}
          onChange={(event) => update("search", event.target.value)}
          placeholder="Search transactions..."
          className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        <select
          value={filters.type}
          onChange={(event) =>
            update("type", event.target.value as TransactionType | "all")
          }
          className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expenses</option>
        </select>

        <select
          value={filters.category}
          onChange={(event) =>
            update("category", event.target.value as ExpenseCategory | "all")
          }
          className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        >
          <option value="all">All categories</option>

          {CATEGORIES?.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>

        <input
          type="month"
          value={filters.month}
          onChange={(event) => update("month", event.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          aria-label="Filter by month"
        />
        {hasFilters && (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_TRANSACTION_FILTERS)}
            className="mt-3 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
