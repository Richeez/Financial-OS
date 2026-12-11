import type { Budget, Transaction } from "@/lib/db/types/finance";
import { formatAmount } from "@/utils";
import { Wallet } from "lucide-react";
import { EmptyState } from "../shared/empty-state";

interface BudgetProgressProps {
  budget?: Budget;
  transactions: Transaction[];
}

const CATEGORIES = [
  {
    key: "food",
    label: "Food",
  },
  {
    key: "transport",
    label: "Transport",
  },
  {
    key: "data",
    label: "Data",
  },
  {
    key: "family",
    label: "Family support",
  },
  {
    key: "miscellaneous",
    label: "Miscellaneous",
  },
] as const;

export function BudgetProgress({ budget, transactions }: BudgetProgressProps) {
  if (!budget) {
    return (
      <EmptyState
        icon={<Wallet className="h-6 w-6" />}
        title="No budgets created"
        description="Create a monthly budget to start tracking your spending."
      />
    );
  }

  return (
    <section
      data-testid="budget-progress"
      className="rounded-2xl border bg-card p-5"
    >
      <div className="mb-6">
        <h2 className="font-semibold">Budget utilization</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Actual spending compared with your monthly plan
        </p>
      </div>

      <div className="space-y-5">
        {CATEGORIES?.map(({ key, label }) => {
          const planned = budget[key];

          const actual = transactions
            .filter(
              (transaction) =>
                transaction.type === "expense" && transaction.category === key,
            )
            .reduce((total, transaction) => total + transaction.amount, 0);

          const percentage =
            planned > 0 ? Math.min((actual / planned) * 100, 100) : 0;

          const exceeded = actual > planned;

          return (
            <div key={key}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">{label}</p>

                  <p className="text-xs text-muted-foreground">
                    {formatAmount(actual).abbreviated} of{" "}
                    {formatAmount(planned).abbreviated}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold ${
                    exceeded ? "text-destructive" : "text-muted-foreground"
                  }`}
                >
                  {((actual / Math.max(planned, 1)) * 100).toFixed(0)}%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all ${
                    exceeded ? "bg-destructive" : "bg-primary"
                  }`}
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
