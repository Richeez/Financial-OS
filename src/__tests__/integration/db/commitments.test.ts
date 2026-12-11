import { afterEach, describe, expect, it } from "vitest";

import { db } from "@/lib/db";
import {
    cancelCommitment,
    createCommitment,
    deleteCommitment,
    getCommitment,
    getCommitments,
    payCommitment,
    updateCommitment,
} from "@/lib/db/commitments";
import { useDatabase } from "./helpers";

useDatabase();

const commitmentInput = {
  title: "Electricity bill",
  amount: 15000,
  category: "bill" as const,
  dueDate: "2026-12-15",
};

describe("Commitments database operations", () => {
  afterEach(async () => {
    await db.commitments.clear();
    await db.transactions.clear();
  });

  describe("createCommitment", () => {
    it("creates a pending commitment", async () => {
      const id = await createCommitment(commitmentInput);
      const commitment = await getCommitment(id);

      expect(commitment).toMatchObject({
        ...commitmentInput,
        status: "pending",
      });
      expect(commitment?.createdAt).toBeDefined();
    });

    it("trims whitespace from the title", async () => {
      const id = await createCommitment({
        ...commitmentInput,
        title: "  Electricity bill  ",
      });

      const commitment = await getCommitment(id);

      expect(commitment?.title).toBe("Electricity bill");
    });

    it("rejects an empty title", async () => {
      await expect(
        createCommitment({ ...commitmentInput, title: "  " }),
      ).rejects.toThrow("Commitment title is required.");
    });

    it("rejects zero or negative amounts", async () => {
      await expect(
        createCommitment({ ...commitmentInput, amount: 0 }),
      ).rejects.toThrow("Commitment amount must be greater than zero.");

      await expect(
        createCommitment({ ...commitmentInput, amount: -100 }),
      ).rejects.toThrow("Commitment amount must be greater than zero.");
    });

    it("rejects non-finite amounts", async () => {
      await expect(
        createCommitment({
          ...commitmentInput,
          amount: Number.NaN,
        }),
      ).rejects.toThrow("Commitment amount must be greater than zero.");
    });

    it("rejects invalid calendar dates", async () => {
      await expect(
        createCommitment({
          ...commitmentInput,
          dueDate: "2026-02-31",
        }),
      ).rejects.toThrow("Please provide a valid commitment due date.");
    });

    it("rejects incorrectly formatted dates", async () => {
      await expect(
        createCommitment({
          ...commitmentInput,
          dueDate: "15-12-2026",
        }),
      ).rejects.toThrow("Please provide a valid commitment due date.");
    });
  });

  describe("getCommitments", () => {
    it("returns commitments ordered by due date", async () => {
      await createCommitment({
        ...commitmentInput,
        title: "Internet",
        dueDate: "2026-12-20",
      });

      await createCommitment({
        ...commitmentInput,
        title: "Electricity",
        dueDate: "2026-12-10",
      });

      const commitments = await getCommitments();

      expect(commitments.map((item) => item.title)).toEqual([
        "Electricity",
        "Internet",
      ]);
    });

    it("returns an empty array when there are no commitments", async () => {
      await expect(getCommitments()).resolves.toEqual([]);
    });
  });

  describe("updateCommitment", () => {
    it("updates a pending commitment", async () => {
      const id = await createCommitment(commitmentInput);

      await updateCommitment(id, {
        ...commitmentInput,
        title: "Updated electricity bill",
        amount: 20000,
      });

      const commitment = await getCommitment(id);

      expect(commitment).toMatchObject({
        title: "Updated electricity bill",
        amount: 20000,
        status: "pending",
      });
      expect(commitment?.updatedAt).toBeDefined();
    });

    it("rejects updates for a missing commitment", async () => {
      await expect(updateCommitment(999, commitmentInput)).rejects.toThrow(
        "Commitment not found.",
      );
    });
  });

  describe("cancelCommitment", () => {
    it("cancels a pending commitment", async () => {
      const id = await createCommitment(commitmentInput);

      await cancelCommitment(id);

      const commitment = await getCommitment(id);

      expect(commitment?.status).toBe("cancelled");
      expect(commitment?.updatedAt).toBeDefined();
    });

    it("rejects cancellation of a missing commitment", async () => {
      await expect(cancelCommitment(999)).rejects.toThrow(
        "Commitment not found.",
      );
    });
  });

  describe("deleteCommitment", () => {
    it("deletes a pending commitment", async () => {
      const id = await createCommitment(commitmentInput);

      await deleteCommitment(id);

      await expect(getCommitment(id)).resolves.toBeUndefined();
    });

    it("deletes a cancelled commitment", async () => {
      const id = await createCommitment(commitmentInput);

      await cancelCommitment(id);
      await deleteCommitment(id);

      await expect(getCommitment(id)).resolves.toBeUndefined();
    });

    it("rejects deletion of a missing commitment", async () => {
      await expect(deleteCommitment(999)).rejects.toThrow(
        "Commitment not found.",
      );
    });
  });

  describe("payCommitment", () => {
    it("marks a commitment as paid and creates an expense transaction", async () => {
      const id = await createCommitment(commitmentInput);

      const transactionId = await payCommitment(id);

      const commitment = await getCommitment(id);
      const transaction = await db.transactions.get(transactionId);

      expect(commitment?.status).toBe("paid");
      expect(commitment?.paidAt).toBeDefined();

      expect(transaction).toMatchObject({
        type: "expense",
        amount: 15000,
        category: "other",
        description: "Electricity bill",
      });
    });

    it("maps commitment categories to transaction categories", async () => {
      const cases = [
        { category: "bill", expected: "other" },
        { category: "debt", expected: "debt" },
        { category: "savings", expected: "savings" },
        { category: "family", expected: "family" },
        { category: "other", expected: "other" },
      ] as const;

      for (const testCase of cases) {
        const id = await createCommitment({
          ...commitmentInput,
          category: testCase.category,
        });

        const transactionId = await payCommitment(id);
        const transaction = await db.transactions.get(transactionId);

        expect(transaction?.category).toBe(testCase.expected);
      }
    });

    it("rejects paying a commitment more than once", async () => {
      const id = await createCommitment(commitmentInput);

      await payCommitment(id);

      await expect(payCommitment(id)).rejects.toThrow(
        "Only pending commitments can be paid.",
      );

      expect(await db.transactions.count()).toBe(1);
    });

    it("rejects paying a cancelled commitment", async () => {
      const id = await createCommitment(commitmentInput);

      await cancelCommitment(id);

      await expect(payCommitment(id)).rejects.toThrow(
        "Only pending commitments can be paid.",
      );

      expect(await db.transactions.count()).toBe(0);
    });

    it("rejects paying a missing commitment", async () => {
      await expect(payCommitment(999)).rejects.toThrow("Commitment not found.");

      expect(await db.transactions.count()).toBe(0);
    });

    it("does not create a transaction when payment is rejected", async () => {
      const id = await createCommitment(commitmentInput);

      await cancelCommitment(id);

      await expect(payCommitment(id)).rejects.toThrow();

      expect(await db.transactions.count()).toBe(0);
    });
  });
});
