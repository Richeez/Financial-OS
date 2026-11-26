import { db } from "@/lib/db";
import type { Transaction } from "@/lib/db/types/finance";
export type UpdateTransactionInput = Pick<
  Transaction,
  "amount" | "type" | "category" | "description" | "date"
>;

export async function createTransaction(transaction: Transaction) {
  return db.transactions.add(transaction);
}

export async function getTransactions() {
  return db.transactions.orderBy("date").reverse().toArray();
}

export async function getTransaction(id: number) {
  return db.transactions.get(id);
}

export async function updateTransaction(
  id: number,
  updates: UpdateTransactionInput,
): Promise<void> {
  if (!Number.isFinite(updates.amount) || updates.amount <= 0) {
    throw new Error("Transaction amount must be greater than zero.");
  }

  await db.transaction("rw", db.transactions, db.goals, async () => {
    const existing = await db.transactions.get(id);

    if (!existing) {
      throw new Error("Transaction not found.");
    }

    const now = new Date().toISOString();

    if (existing.goalId !== undefined) {
      if (
        updates.type !== "expense" ||
        updates.category !== existing.category
      ) {
        throw new Error(
          "The type and category of a goal contribution cannot be changed.",
        );
      }

      const goal = await db.goals.get(existing.goalId);

      if (!goal) {
        throw new Error("The associated goal could not be found.");
      }

      const maximumAmount =
        goal.targetAmount - goal.currentAmount + existing.amount;

      if (updates.amount > maximumAmount) {
        throw new Error(
          `The maximum contribution for this goal is ${maximumAmount}.`,
        );
      }

      const difference = updates.amount - existing.amount;

      await db.goals.update(existing.goalId, {
        currentAmount: goal.currentAmount + difference,
        updatedAt: now,
      });
    }

    await db.transactions.update(id, {
      ...updates,
      updatedAt: now,
    });
  });
}

export async function deleteTransaction(id: number): Promise<void> {
  await db.transaction("rw", db.transactions, db.goals, async () => {
    const transaction = await db.transactions.get(id);

    if (!transaction) {
      throw new Error("Transaction not found.");
    }

    if (transaction.goalId !== undefined) {
      const goal = await db.goals.get(transaction.goalId);

      if (!goal) {
        throw new Error("The associated goal could not be found.");
      }

      if (goal.currentAmount < transaction.amount) {
        throw new Error(
          "Cannot delete this contribution because the goal balance is inconsistent.",
        );
      }

      await db.goals.update(transaction.goalId, {
        currentAmount: goal.currentAmount - transaction.amount,
        updatedAt: new Date().toISOString(),
      });
    }

    await db.transactions.delete(id);
  });
}
