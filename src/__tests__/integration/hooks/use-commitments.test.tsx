import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCommitments } from "@/hooks/use-commitments";
import { createCommitment } from "@/lib/db/commitments";
import { useDatabase } from "../db/helpers";

useDatabase();

describe("useCommitments", () => {
  it("returns an empty array when there are no commitments", async () => {
    const { result } = renderHook(() => useCommitments());

    await waitFor(() => {
      expect(result.current).toEqual([]);
    });
  });

  it("returns saved commitments", async () => {
    await createCommitment({
      title: "Electricity bill",
      amount: 8000,
      category: "bill",
      dueDate: "2026-12-15",
    });

    const { result } = renderHook(() => useCommitments());

    await waitFor(() => {
      expect(result.current).toHaveLength(1);
      expect(result.current?.[0]).toMatchObject({
        title: "Electricity bill",
        amount: 8000,
        category: "bill",
        status: "pending",
      });
    });
  });

  it("reactively updates when a commitment is created", async () => {
    const { result } = renderHook(() => useCommitments());

    await waitFor(() => {
      expect(result.current).toEqual([]);
    });

    await createCommitment({
      title: "Internet subscription",
      amount: 5000,
      category: "bill",
      dueDate: "2026-12-20",
    });

    await waitFor(() => {
      expect(result.current).toHaveLength(1);
      expect(result.current?.[0].title).toBe("Internet subscription");
    });
  });

  it("returns commitments ordered by due date", async () => {
    await createCommitment({
      title: "Internet subscription",
      amount: 5000,
      category: "bill",
      dueDate: "2026-12-20",
    });

    await createCommitment({
      title: "Electricity bill",
      amount: 8000,
      category: "bill",
      dueDate: "2026-12-10",
    });

    const { result } = renderHook(() => useCommitments());

    await waitFor(() => {
      expect(result.current).toHaveLength(2);
      expect(result.current?.[0].title).toBe("Electricity bill");
      expect(result.current?.[1].title).toBe("Internet subscription");
    });
  });
});
