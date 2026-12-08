import type { Transaction } from "@/lib/db/types/finance";

export interface TransactionBalance {
  before: number;
  after: number;
}

export function calculateRunningBalances(
  transactions: Transaction[],
  openingBalance = 0,
): Map<number, TransactionBalance> {
  const balances = new Map<number, TransactionBalance>();

  const chronologicalTransactions = [...transactions].sort((a, b) => {
    const dateDifference = a.date.localeCompare(b.date);

    if (dateDifference !== 0) return dateDifference;

    const createdAtDifference = a.createdAt.localeCompare(b.createdAt);

    if (createdAtDifference !== 0) return createdAtDifference;

    return (a.id ?? 0) - (b.id ?? 0);
  });

  let balance = openingBalance;

  for (const transaction of chronologicalTransactions) {
    const before = balance;

    balance +=
      transaction.type === "income" ? transaction.amount : -transaction.amount;

    if (transaction.id !== undefined) {
      balances.set(transaction.id, {
        before,
        after: balance,
      });
    }
  }

  return balances;
}
