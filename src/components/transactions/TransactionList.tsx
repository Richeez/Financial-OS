"use client";

import { ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react";

import { useTransactions } from "@/hooks/use-transactions";

import { removeTransaction } from "@/lib/finance/transactions";
import { formatAmount } from "@/utils";

const categoryLabels: Record<string, string> = {
  food: "Food",
  transport: "Transport",
  data: "Data",
  family: "Family Support",
  miscellaneous: "Miscellaneous",
  debt: "Debt",
  savings: "Savings",
  investment: "Investment",
  other: "Other",
};

export function TransactionList({ length }: { length?: number }) {
  const transactions = useTransactions();

  function formatCurrency(amount: number) {
    return formatAmount(amount).abbreviated;
  }

  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <p className="font-medium">No transactions yet</p>

        <p className="mt-1 text-sm text-muted-foreground">
          Add your first transaction to start tracking your finances.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions
        ?.slice(0, length ?? transactions.length)
        ?.map((transaction) => {
          const income = transaction.type === "income";

          return (
            <div
              key={transaction.id}
              className="flex items-center gap-3 rounded-xl border bg-card p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  income
                    ? "bg-emerald-500/10 text-emerald-600"
                    : "bg-red-500/10 text-red-600"
                }`}
              >
                {income ? (
                  <ArrowDownLeft className="h-5 w-5" />
                ) : (
                  <ArrowUpRight className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {transaction.description}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {transaction.category
                    ? categoryLabels[transaction.category]
                    : "Income"}{" "}
                  · {transaction.date}
                </p>
              </div>

              <div className="text-right">
                <p
                  className={`text-sm font-semibold ${
                    income ? "text-emerald-600" : "text-foreground"
                  }`}
                >
                  {income ? "+" : "-"}
                  {formatCurrency(transaction.amount)}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    transaction.id && removeTransaction(transaction.id)
                  }
                  className="mt-1 text-muted-foreground cursor-pointer hover:text-destructive"
                  aria-label="Delete transaction"
                >
                  <Trash2 className="ml-auto h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
    </div>
  );
}
