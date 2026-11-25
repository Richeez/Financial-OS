import {
    createTransaction,
    deleteTransaction,
    getTransactions,
    updateTransaction,
} from "@/lib/db/transactions";

import { Transaction } from "@/lib/db/types/finance";

export async function addTransaction(
  transaction: Omit<Transaction, "id" | "createdAt">,
) {
  return createTransaction({
    ...transaction,
    createdAt: new Date().toISOString(),
  });
}

export async function editTransaction(
  id: number,
  transaction: Partial<Transaction>,
) {
  return updateTransaction(id, transaction);
}

export async function removeTransaction(id: number) {
  return deleteTransaction(id);
}

export async function listTransactions() {
  return getTransactions();
}
