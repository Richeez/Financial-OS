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
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_1fr_1fr_auto]">
      <div>
        <label
          htmlFor="commitment-search"
          className="mb-1.5 block text-sm font-medium"
        >
          Search
        </label>

        <input
          id="commitment-search"
          type="search"
          placeholder="Search commitment title..."
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value })
          }
          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div>
        <label
          htmlFor="commitment-status"
          className="mb-1.5 block text-sm font-medium"
        >
          Status
        </label>

        <select
          id="commitment-status"
          value={filters.status}
          onChange={(event) =>
            onChange({
              ...filters,
              status: event.target.value as CommitmentStatus | "all",
            })
          }
          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          {statuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="commitment-category"
          className="mb-1.5 block text-sm font-medium"
        >
          Category
        </label>

        <select
          id="commitment-category"
          value={filters.category}
          onChange={(event) =>
            onChange({
              ...filters,
              category: event.target.value as CommitmentCategory | "all",
            })
          }
          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={() => onChange({ status: "all", category: "all", search: "" })}
        className="h-10 self-end rounded-md border px-4 text-sm font-medium hover:bg-muted"
      >
        Reset
      </button>
    </div>
  );
}
