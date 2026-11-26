import { db } from "@/lib/db";
import { FinancialGoal } from "./types/finance";

export async function getGoals() {
  return db.goals.orderBy("createdAt").reverse().toArray();
}

export async function getGoal(id: number) {
  return db.goals.get(id);
}

export async function createGoal(
  goal: Omit<FinancialGoal, "id" | "createdAt">,
) {
  return db.goals.add({
    ...goal,
    createdAt: new Date().toISOString(),
  });
}

export async function updateGoal(id: number, goal: Partial<FinancialGoal>) {
  return db.goals.update(id, {
    ...goal,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteGoal(id: number): Promise<void> {
  await db.transaction("rw", db.goals, db.transactions, async () => {
    const goal = await db.goals.get(id);

    if (!goal) {
      throw new Error("Goal not found.");
    }

    // Find all transactions associated with this goal.
    const relatedTransactions = await db.transactions
      .where("goalId")
      .equals(id)
      .toArray();

    // Delete all associated transactions.
    await db.transactions.bulkDelete(
      relatedTransactions.flatMap((transaction) =>
        transaction.id !== undefined ? [transaction.id] : [],
      ),
    );

    // Delete the goal.
    await db.goals.delete(id);
  });
}

export async function contributeToGoal(
  id: number,
  amount: number,
): Promise<void> {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Contribution amount must be greater than zero.");
  }

  await db.transaction("rw", db.goals, db.transactions, async () => {
    const goal = await db.goals.get(id);

    if (!goal) {
      throw new Error("Goal not found.");
    }

    const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);

    if (remaining <= 0) {
      throw new Error("This goal has already reached its target.");
    }

    const contribution = Math.min(amount, remaining);
    const now = new Date().toISOString();

    await db.goals.update(id, {
      currentAmount: goal.currentAmount + contribution,
      updatedAt: now,
    });

    await db.transactions.add({
      type: "expense",
      amount: contribution,
      category: getGoalTransactionCategory(goal.type),
      description: `Contribution to ${goal.name}`,
      date: now,
      createdAt: now,
      updatedAt: now,
      goalId: id,
    });
  });
}

function getGoalTransactionCategory(
  type: FinancialGoal["type"],
): "debt" | "savings" | "investment" | "other" {
  switch (type) {
    case "debt":
      return "debt";

    case "savings":
      return "savings";

    case "investment":
      return "investment";

    case "purchase":
    case "other":
      return "other";
  }
}
