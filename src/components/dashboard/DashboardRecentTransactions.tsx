import { ArrowDownLeft, ArrowRight, ArrowUpRight, Receipt } from "lucide-react";

import type { Transaction } from "@/lib/db/types/finance";
import { formatAmount } from "@/utils";
import Link from "next/link";
import { EmptyState } from "../shared/empty-state";

interface DashboardRecentTransactionsProps {
  transactions: Transaction[];
}

export function DashboardRecentTransactions({
  transactions,
}: DashboardRecentTransactionsProps) {
  const recentTransactions = transactions.slice(0, 5);

  return (
    <section
      data-testid="recent-transactions"
      className="rounded-2xl border bg-card p-5"
    >
      <div className="mb-5 flex items-center gap-2 justify-between">
        <div>
          <h2 className="font-semibold">Recent transactions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Latest activity for the selected month
          </p>
        </div>
        <Link
          href="/transactions"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {recentTransactions?.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No transactions yet"
          description="Your income and expenses will appear here once you record your first transaction."
        />
      ) : (
        <div className="divide-y">
          {recentTransactions?.map((transaction) => {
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
