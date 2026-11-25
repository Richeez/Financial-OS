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

export async function deleteGoal(id: number) {
  return db.goals.delete(id);
}

export async function contributeToGoal(id: number, amount: number) {
  const goal = await db.goals.get(id);

  if (!goal) {
    throw new Error("Goal not found");
  }

  const newAmount = Math.min(goal.currentAmount + amount, goal.targetAmount);

  await db.goals.update(id, {
    currentAmount: newAmount,
    updatedAt: new Date().toISOString(),
  });
}
