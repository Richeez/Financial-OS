import { describe, expect, it } from "vitest";

import { db } from "@/lib/db";
import { deleteBudget, getBudget, saveBudget } from "@/lib/db/budget";

import { useDatabase } from "./helpers";

useDatabase();

const budgetInput = {
  month: "2026-12",
  food: 18000,
  transport: 26000,
  data: 10000,
  family: 23000,
  miscellaneous: 15000,
};

describe("Budget service", () => {
  describe("saveBudget", () => {
    it("creates a new budget", async () => {
      const id = await saveBudget(budgetInput);

      const budget = await db.budgets.get(id);

      expect(budget).toMatchObject(budgetInput);
    });

    it("updates an existing budget for the same month", async () => {
      const firstId = await saveBudget(budgetInput);

      const secondId = await saveBudget({
        ...budgetInput,
        food: 25000,
      });

      expect(secondId).toBe(firstId);

      const budgets = await db.budgets.toArray();

      expect(budgets).toHaveLength(1);
      expect(budgets[0].food).toBe(25000);
    });

    it("creates separate budgets for different months", async () => {
      await db.budgets.add({
        ...budgetInput,
        id: 1,
      });

      await db.budgets.add({
        ...budgetInput,
        id: 2,
        month: "2027-01",
      });

      expect(await db.budgets.count()).toBe(2);
      expect(await getBudget("2026-12")).toBeDefined();
      expect(await getBudget("2027-01")).toBeDefined();
    });
  });

  describe("getBudget", () => {
    it("returns a budget for the requested month", async () => {
      await saveBudget(budgetInput);

      const result = await getBudget("2026-12");

      expect(result).toMatchObject(budgetInput);
    });

    it("returns undefined when the month has no budget", async () => {
      expect(await getBudget("2027-01")).toBeUndefined();
    });
  });

  describe("deleteBudget", () => {
    it("deletes a budget by month", async () => {
      await saveBudget(budgetInput);

      await deleteBudget("2026-12");

      expect(await getBudget("2026-12")).toBeUndefined();
    });

    it("does nothing when the budget does not exist", async () => {
      await expect(deleteBudget("2027-01")).resolves.toBeUndefined();

      expect(await db.budgets.count()).toBe(0);
    });
  });
});
