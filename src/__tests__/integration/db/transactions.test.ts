import { describe, expect, it } from "vitest";

import { db } from "@/lib/db";
import {
    createTransaction,
    deleteTransaction,
    getTransaction,
    getTransactions,
    updateTransaction,
} from "@/lib/db/transactions";

import { useDatabase } from "./helpers";

useDatabase();

const transactionInput = {
  type: "expense" as const,
  amount: 5000,
  category: "food" as const,
  description: "Groceries",
  date: "2026-12-01",
  createdAt: "2026-12-01T10:00:00.000Z",
};

describe("Transaction service", () => {
  describe("createTransaction", () => {
    it("creates a transaction", async () => {
      const id = await createTransaction(transactionInput);

      const transaction = await db.transactions.get(id);

      expect(transaction).toMatchObject({
        ...transactionInput,
        id,
      });
    });

    it("creates income transactions", async () => {
      const id = await createTransaction({
        ...transactionInput,
        type: "income",
        amount: 150000,
        category: undefined,
      });

      const transaction = await getTransaction(id);

      expect(transaction?.type).toBe("income");
      expect(transaction?.amount).toBe(150000);
    });
  });

  describe("getTransactions", () => {
    it("returns transactions ordered by date descending", async () => {
      await createTransaction({
        ...transactionInput,
        id: 1,
        date: "2026-12-01",
      });

      await createTransaction({
        ...transactionInput,
        id: 2,
        date: "2026-12-05",
        description: "Transport",
      });

      await createTransaction({
        ...transactionInput,
        id: 3,
        date: "2026-12-03",
        description: "Data",
      });

      const result = await getTransactions();

      expect(result.map((item) => item.date)).toEqual([
        "2026-12-05",
        "2026-12-03",
        "2026-12-01",
      ]);
    });

    it("returns an empty array when no transactions exist", async () => {
      expect(await getTransactions()).toEqual([]);
    });
  });

  describe("getTransaction", () => {
    it("returns a transaction by ID", async () => {
      const id = await createTransaction(transactionInput);

      const result = await getTransaction(id);

      expect(result).toMatchObject(transactionInput);
    });

    it("returns undefined for a missing transaction", async () => {
      expect(await getTransaction(999)).toBeUndefined();
    });
  });

  describe("updateTransaction", () => {
    it("updates an existing transaction", async () => {
      const id = await createTransaction(transactionInput);

      await updateTransaction(id, {
        ...transactionInput,
        amount: 8000,
        description: "Updated groceries",
      });

      const result = await getTransaction(id);

      expect(result?.amount).toBe(8000);
      expect(result?.description).toBe("Updated groceries");
      expect(result?.updatedAt).toBeDefined();
    });

    it("rejects zero amounts", async () => {
      const id = await createTransaction(transactionInput);

      await expect(
        updateTransaction(id, {
          ...transactionInput,
          amount: 0,
        }),
      ).rejects.toThrow("Transaction amount must be greater than zero.");
    });

    it("rejects negative amounts", async () => {
      const id = await createTransaction(transactionInput);

      await expect(
        updateTransaction(id, {
          ...transactionInput,
          amount: -100,
        }),
      ).rejects.toThrow("Transaction amount must be greater than zero.");
    });

    it("rejects non-finite amounts", async () => {
      const id = await createTransaction(transactionInput);

      await expect(
        updateTransaction(id, {
          ...transactionInput,
          amount: Number.NaN,
        }),
      ).rejects.toThrow("Transaction amount must be greater than zero.");
    });

    it("rejects updates to missing transactions", async () => {
      await expect(updateTransaction(999, transactionInput)).rejects.toThrow(
        "Transaction not found.",
      );
    });

    it("does not modify the record after an invalid update", async () => {
      const id = await createTransaction(transactionInput);

      await expect(
        updateTransaction(id, {
          ...transactionInput,
          amount: -100,
        }),
      ).rejects.toThrow();

      const result = await getTransaction(id);

      expect(result?.amount).toBe(transactionInput.amount);
    });
  });

  describe("deleteTransaction", () => {
    it("deletes an existing transaction", async () => {
      const id = await createTransaction(transactionInput);

      await deleteTransaction(id);

      expect(await getTransaction(id)).toBeUndefined();
    });

    it("rejects deleting a missing transaction", async () => {
      await expect(deleteTransaction(999)).rejects.toThrow(
        "Transaction not found.",
      );
    });

    it("does not affect unrelated transactions", async () => {
      const firstId = await createTransaction({
        ...transactionInput,
        id: 1,
      });

      const secondId = await createTransaction({
        ...transactionInput,
        id: 2,
        description: "Transport",
      });

      await deleteTransaction(firstId);

      expect(await getTransaction(firstId)).toBeUndefined();
      expect(await getTransaction(secondId)).toBeDefined();
    });
  });
});
