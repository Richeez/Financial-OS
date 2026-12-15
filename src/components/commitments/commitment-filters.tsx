"use client";

import type {
  CommitmentCategory,
  CommitmentStatus,
} from "@/lib/db/types/finance";
import type { CommitmentFilters as CommitmentFiltersType } from "@/lib/finance/commitment-filters";

interface CommitmentFiltersProps {
  filters: CommitmentFiltersType;
  onChange: (filters: CommitmentFiltersType) => void;
}

const categories: { label: string; value: CommitmentCategory | "all" }[] = [
  { label: "All categories", value: "all" },
  { label: "Bills", value: "bill" },
  { label: "Debt", value: "debt" },
  { label: "Savings", value: "savings" },
  { label: "Family", value: "family" },
  { label: "Other", value: "other" },
];

const statuses: { label: string; value: CommitmentStatus | "all" }[] = [
  { label: "All statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Cancelled", value: "cancelled" },
];

export function CommitmentFilters({
  filters,
  onChange,
}: CommitmentFiltersProps) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_1fr_1fr_auto]">
        <input
          id="commitment-search"
          type="search"
          placeholder="Search commitment title..."
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value })
          }
          className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        <select
          id="commitment-status"
          value={filters.status}
          onChange={(event) =>
            onChange({
              ...filters,
              status: event.target.value as CommitmentStatus | "all",
            })
          }
          className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          {statuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>

        <select
          id="commitment-category"
          value={filters.category}
          onChange={(event) =>
            onChange({
              ...filters,
              category: event.target.value as CommitmentCategory | "all",
            })
          }
          className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() =>
            onChange({ status: "all", category: "all", search: "" })
          }
          className="h-10 self-end rounded-md border px-4 text-sm cursor-pointer font-medium hover:bg-muted"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
