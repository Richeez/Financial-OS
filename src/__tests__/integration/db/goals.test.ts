import { describe, expect, it } from "vitest";

import { db } from "@/lib/db";
import {
    contributeToGoal,
    createGoal,
    deleteGoal,
    getGoal,
    getGoals,
    updateGoal,
} from "@/lib/db/goals";

import { useDatabase } from "./helpers";

useDatabase();

const goalInput = {
  name: "Emergency Fund",
  type: "savings" as "savings" | "debt" | "investment" | "purchase" | "other",
  targetAmount: 100000,
  currentAmount: 0,
};

async function seedGoal(overrides: Partial<typeof goalInput> = {}) {
  return createGoal({
    ...goalInput,
    ...overrides,
  });
}

describe("Goal service", () => {
  describe("createGoal", () => {
    it("creates a goal with a creation timestamp", async () => {
      const id = await seedGoal();

      const goal = await getGoal(id);

      expect(goal).toMatchObject({
        ...goalInput,
        id,
      });

      expect(goal?.createdAt).toBeDefined();
    });
  });

  describe("getGoal and getGoals", () => {
    it("returns a goal by ID", async () => {
      const id = await seedGoal();

      expect(await getGoal(id)).toMatchObject({
        name: "Emergency Fund",
      });
    });

    it("returns undefined for a missing goal", async () => {
      expect(await getGoal(999)).toBeUndefined();
    });

    it("returns goals in descending creation order", async () => {
      const firstGoalId = await createGoal({
        ...goalInput,
        name: "First goal",
      });

      const secondGoalId = await createGoal({
        ...goalInput,
        name: "Second goal",
      });

      await db.goals.update(firstGoalId, {
        createdAt: "2026-12-01T10:00:00.000Z",
      });
      await db.goals.update(secondGoalId, {
        createdAt: "2026-12-03T10:00:00.000Z",
      });

      const goals = await getGoals();

      expect(goals.map((goal) => goal.name)).toEqual([
        "Second goal",
        "First goal",
      ]);
    });
  });

  describe("updateGoal", () => {
    it("updates an existing goal", async () => {
      const id = await seedGoal();

      await updateGoal(id, {
        name: "Updated Emergency Fund",
        targetAmount: 200000,
      });

      const result = await getGoal(id);

      expect(result?.name).toBe("Updated Emergency Fund");
      expect(result?.targetAmount).toBe(200000);
      expect(result?.updatedAt).toBeDefined();
    });

    it("returns zero when the goal does not exist", async () => {
      const result = await updateGoal(999, {
        name: "Missing goal",
      });

      expect(result).toBe(0);
    });
  });

  describe("contributeToGoal", () => {
    it("adds a contribution and updates the goal balance", async () => {
      const id = await seedGoal();

      await contributeToGoal(id, 25000);

      const goal = await getGoal(id);
      const transactions = await db.transactions
        .where("goalId")
        .equals(id)
        .toArray();

      expect(goal?.currentAmount).toBe(25000);
      expect(transactions).toHaveLength(1);
      expect(transactions[0]).toMatchObject({
        type: "expense",
        amount: 25000,
        category: "savings",
        goalId: id,
      });
    });

    it("caps a contribution at the remaining target", async () => {
      const id = await seedGoal({
        currentAmount: 80000,
      });

      await contributeToGoal(id, 50000);

      const goal = await getGoal(id);
      const transactions = await db.transactions
        .where("goalId")
        .equals(id)
        .toArray();

      expect(goal?.currentAmount).toBe(100000);
      expect(transactions[0].amount).toBe(20000);
    });

    it.each([0, -100, Number.NaN, Number.POSITIVE_INFINITY])(
      "rejects invalid contribution amount: %s",
      async (amount) => {
        const id = await seedGoal();

        await expect(contributeToGoal(id, amount)).rejects.toThrow(
          "Contribution amount must be greater than zero.",
        );

        expect((await getGoal(id))?.currentAmount).toBe(0);
        expect(await db.transactions.count()).toBe(0);
      },
    );

    it("rejects a contribution to a missing goal", async () => {
      await expect(contributeToGoal(999, 1000)).rejects.toThrow(
        "Goal not found.",
      );

      expect(await db.transactions.count()).toBe(0);
    });

    it("rejects contributions to completed goals", async () => {
      const id = await seedGoal({
        currentAmount: 100000,
      });

      await expect(contributeToGoal(id, 1000)).rejects.toThrow(
        "This goal has already reached its target.",
      );

      expect(await db.transactions.count()).toBe(0);
    });

    it.each([
      ["debt", "debt"],
      ["savings", "savings"],
      ["investment", "investment"],
      ["purchase", "other"],
      ["other", "other"],
    ] as const)(
      "uses the correct transaction category for %s goals",
      async (type, category) => {
        const id = await seedGoal({ type });

        await contributeToGoal(id, 1000);

        const transaction = await db.transactions
          .where("goalId")
          .equals(id)
          .first();

        expect(transaction?.category).toBe(category);
      },
    );
  });

  describe("deleteGoal", () => {
    it("deletes a goal", async () => {
      const id = await seedGoal();

      await deleteGoal(id);

      expect(await getGoal(id)).toBeUndefined();
    });

    it("deletes all transactions associated with the goal", async () => {
      const id = await seedGoal();

      await contributeToGoal(id, 10000);
      await contributeToGoal(id, 15000);

      await deleteGoal(id);

      expect(await db.transactions.where("goalId").equals(id).count()).toBe(0);
    });

    it("preserves transactions unrelated to the deleted goal", async () => {
      const id = await seedGoal();

      await contributeToGoal(id, 10000);

      await db.transactions.add({
        type: "expense",
        amount: 5000,
        category: "food",
        description: "Groceries",
        date: "2026-12-01",
        createdAt: "2026-12-01T10:00:00.000Z",
      });

      await deleteGoal(id);

      expect(await db.transactions.count()).toBe(1);
    });

    it("rejects deleting a missing goal", async () => {
      await expect(deleteGoal(999)).rejects.toThrow("Goal not found.");
    });
  });
});
