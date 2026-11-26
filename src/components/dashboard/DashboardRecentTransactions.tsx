import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

import type { Transaction } from "@/lib/db/types/finance";
import { formatAmount } from "@/utils";

interface DashboardRecentTransactionsProps {
  transactions: Transaction[];
}

export function DashboardRecentTransactions({
  transactions,
}: DashboardRecentTransactionsProps) {
  const recentTransactions = transactions.slice(0, 5);

  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Recent transactions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Latest activity for the selected month
          </p>
        </div>
      </div>

      {recentTransactions.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No transactions recorded for this month.
        </p>
      ) : (
        <div className="divide-y">
          {recentTransactions.map((transaction) => {
            const isIncome = transaction.type === "income";

            return (
              <div
                key={transaction.id ?? transaction.createdAt}
                className="flex items-center justify-between gap-3 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      isIncome
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="h-5 w-5" />
                    ) : (
                      <ArrowUpRight className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {transaction.description}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {transaction.date.slice(0, 10)}
                      {transaction.category ? ` · ${transaction.category}` : ""}
                    </p>
                  </div>
                </div>

                <p
                  className={`shrink-0 text-sm font-semibold ${
                    isIncome ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {isIncome ? "+" : "-"}
                  {formatAmount(transaction.amount).abbreviated}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
