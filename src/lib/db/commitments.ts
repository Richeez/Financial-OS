import { db } from "@/lib/db";
import type {
    CommitmentCategory,
    FinancialCommitment,
} from "@/lib/db/types/finance";

export type CreateCommitmentInput = Pick<
  FinancialCommitment,
  "title" | "amount" | "category" | "dueDate"
>;

export type UpdateCommitmentInput = CreateCommitmentInput;

const CATEGORY_MAPPING: Record<
  CommitmentCategory,
  NonNullable<import("@/lib/db/types/finance").Transaction["category"]>
> = {
  bill: "other",
  debt: "debt",
  savings: "savings",
  family: "family",
  other: "other",
};

function isValidDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateCommitment(input: CreateCommitmentInput) {
  if (!input.title.trim()) {
    throw new Error("Commitment title is required.");
  }

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error("Commitment amount must be greater than zero.");
  }

  if (!input.category) {
    throw new Error("Commitment category is required.");
  }

  if (
    !isValidDateOnly(input.dueDate) ||
    Number.isNaN(Date.parse(`${input.dueDate}T00:00:00`))
  ) {
    throw new Error("Please provide a valid commitment due date.");
  }
}

export async function createCommitment(input: CreateCommitmentInput) {
  validateCommitment(input);

  const now = new Date().toISOString();

  const commitment: FinancialCommitment = {
    ...input,
    title: input.title.trim(),
    status: "pending",
    createdAt: now,
  };

  return db.commitments.add(commitment);
}

export async function getCommitments() {
  return db.commitments.orderBy("dueDate").toArray();
}

export async function getCommitment(id: number) {
  return db.commitments.get(id);
}

export async function updateCommitment(
  id: number,
  updates: UpdateCommitmentInput,
) {
  validateCommitment(updates);

  await db.transaction("rw", db.commitments, async () => {
    const existing = await db.commitments.get(id);

    if (!existing) {
      throw new Error("Commitment not found.");
    }

    if (existing.status !== "pending") {
      throw new Error("Only pending commitments can be edited.");
    }

    await db.commitments.update(id, {
      ...updates,
      title: updates.title.trim(),
      updatedAt: new Date().toISOString(),
    });
  });
}

export async function cancelCommitment(id: number) {
  await db.transaction("rw", db.commitments, async () => {
    const existing = await db.commitments.get(id);

    if (!existing) {
      throw new Error("Commitment not found.");
    }

    if (existing.status !== "pending") {
      throw new Error("Only pending commitments can be cancelled.");
    }

    await db.commitments.update(id, {
      status: "cancelled",
      updatedAt: new Date().toISOString(),
    });
  });
}

export async function deleteCommitment(id: number) {
  await db.transaction("rw", db.commitments, async () => {
    const existing = await db.commitments.get(id);

    if (!existing) {
      throw new Error("Commitment not found.");
    }

    if (existing.status === "paid") {
      throw new Error("Paid commitments cannot be deleted.");
    }

    await db.commitments.delete(id);
  });
}

/**
 * Marks a commitment as paid and records its expense transaction atomically.
 */
export async function payCommitment(id: number) {
  return db.transaction("rw", db.commitments, db.transactions, async () => {
    const commitment = await db.commitments.get(id);

    if (!commitment) {
      throw new Error("Commitment not found.");
    }

    if (commitment.status !== "pending") {
      throw new Error("Only pending commitments can be paid.");
    }

    const now = new Date().toISOString();
    const paidDate = now.slice(0, 10);

    const transactionId = await db.transactions.add({
      type: "expense",
      amount: commitment.amount,
      category: CATEGORY_MAPPING[commitment.category],
      description: commitment.title,
      date: paidDate,
      createdAt: now,
    });

    await db.commitments.update(id, {
      status: "paid",
      paidAt: now,
      updatedAt: now,
    });

    return transactionId;
  });
}
