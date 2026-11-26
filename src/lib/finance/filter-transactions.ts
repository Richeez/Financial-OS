import type { Transaction } from "@/lib/db/types/finance";
import type { TransactionFilters } from "@/lib/finance/transaction-filters";

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const search = filters.search.trim().toLowerCase();

  return transactions.filter((transaction) => {
    if (filters.type !== "all" && transaction.type !== filters.type) {
      return false;
    }

    if (
      filters.category !== "all" &&
      transaction.category !== filters.category
    ) {
      return false;
    }

    if (filters.month && !transaction.date.startsWith(filters.month)) {
      return false;
    }

    if (search) {
      const searchableText = [
        transaction.description,
        transaction.category ?? "",
        transaction.type,
      ]
        .join(" ")
        .toLowerCase();

      if (!searchableText.includes(search)) {
        return false;
      }
    }

    return true;
  });
}
