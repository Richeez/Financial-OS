import { describe, expect, it } from "vitest";

import type { FinancialCommitment } from "@/lib/db/types/finance";
import {
    defaultCommitmentFilters,
    filterCommitments,
} from "@/lib/finance/commitment-filters";

const commitments: FinancialCommitment[] = [
  {
    id: 1,
    title: "Electricity bill",
    amount: 8500,
    category: "bill",
    dueDate: "2026-12-05",
    status: "pending",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 2,
    title: "Debt repayment",
    amount: 15000,
    category: "debt",
    dueDate: "2026-12-12",
    status: "pending",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 3,
    title: "Family support",
    amount: 10000,
    category: "family",
    dueDate: "2026-12-10",
    status: "paid",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 4,
    title: "Water bill",
    amount: 3000,
    category: "bill",
    dueDate: "2026-12-20",
    status: "cancelled",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
];

describe("filterCommitments", () => {
  it("returns all commitments when filters are set to all", () => {
    expect(
      filterCommitments(commitments, defaultCommitmentFilters),
    ).toHaveLength(4);
  });

  it("filters commitments by status", () => {
    const result = filterCommitments(commitments, {
      status: "pending",
      category: "all",
      search: "",
    });

    expect(result).toHaveLength(2);
    expect(result.every((item) => item.status === "pending")).toBe(true);
  });

  it("filters commitments by category", () => {
    const result = filterCommitments(commitments, {
      status: "all",
      category: "bill",
      search: "",
    });

    expect(result).toHaveLength(2);
    expect(result.every((item) => item.category === "bill")).toBe(true);
  });

  it("combines status and category filters", () => {
    const result = filterCommitments(commitments, {
      status: "pending",
      category: "bill",
      search: "",
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Electricity bill");
  });

  it("returns an empty array when nothing matches", () => {
    const result = filterCommitments(commitments, {
      status: "paid",
      category: "debt",
      search: "",
    });

    expect(result).toEqual([]);
  });

  it("does not mutate the original array", () => {
    const original = [...commitments];

    filterCommitments(commitments, {
      status: "pending",
      category: "all",
      search: "",
    });

    expect(commitments).toEqual(original);
  });

  it("searches commitments by title", () => {
    const result = filterCommitments(commitments, {
      status: "all",
      category: "all",
      search: "electricity",
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Electricity bill");
  });

  it("performs case-insensitive searches", () => {
    const result = filterCommitments(commitments, {
      status: "all",
      category: "all",
      search: "DEBT",
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Debt repayment");
  });

  it("combines search with status and category filters", () => {
    const result = filterCommitments(commitments, {
      status: "pending",
      category: "bill",
      search: "electricity",
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Electricity bill");
  });

  it("returns all matching records when search is empty or whitespace", () => {
    const result = filterCommitments(commitments, {
      status: "all",
      category: "all",
      search: "   ",
    });

    expect(result).toHaveLength(4);
  });
});
