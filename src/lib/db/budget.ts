import { db } from "@/lib/db";
import { Budget } from "./types/finance";

export async function getBudget(month: string) {
  return db.budgets.where("month").equals(month).first();
}

export async function saveBudget(budget: Budget) {
  const existing = await getBudget(budget.month);

  if (existing?.id !== undefined) {
    await db.budgets.update(existing.id, {
      ...budget,
      id: existing.id,
    });

    return existing.id;
  }

  return db.budgets.add(budget);
}

export async function deleteBudget(month: string) {
  const existing = await getBudget(month);

  if (existing?.id) {
    await db.budgets.delete(existing.id);
  }
}
