import type {
    CommitmentCategory,
    CommitmentStatus,
    FinancialCommitment,
} from "@/lib/db/types/finance";

export interface CommitmentFilters {
  status: CommitmentStatus | "all";
  category: CommitmentCategory | "all";
  search: string;
}

export const defaultCommitmentFilters: CommitmentFilters = {
  status: "all",
  category: "all",
  search: "",
};

export function filterCommitments(
  commitments: FinancialCommitment[],
  filters: CommitmentFilters,
): FinancialCommitment[] {
  const search = filters.search.trim().toLowerCase();

  return commitments.filter((commitment) => {
    const matchesStatus =
      filters.status === "all" || commitment.status === filters.status;

    const matchesCategory =
      filters.category === "all" || commitment.category === filters.category;

    const matchesSearch =
      !search || commitment.title.toLowerCase().includes(search);

    return matchesStatus && matchesCategory && matchesSearch;
  });
}
