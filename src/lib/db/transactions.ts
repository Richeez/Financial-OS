import { db } from "@/lib/db";
import { Transaction } from "@/lib/db/types/finance";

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
  data: Partial<Transaction>,
) {
  return db.transactions.update(id, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteTransaction(id: number) {
  return db.transactions.delete(id);
}
