import type { Transaction } from "@/lib/db/types/finance";
import { formatAmount } from "@/utils";
import { ChartPie } from "lucide-react";
import { EmptyState } from "../shared/empty-state";

interface SpendingByCategoryProps {
  transactions: Transaction[];
}

const CATEGORY_LABELS: Record<string, string> = {
  food: "Food",
  transport: "Transport",
  data: "Data",
  family: "Family support",
  miscellaneous: "Miscellaneous",
  debt: "Debt repayment",
  savings: "Savings",
  investment: "Investment",
  other: "Other",
  uncategorized: "Uncategorized",
};

const CATEGORY_COLORS: Record<string, string> = {
  food: "#16a34a",
  transport: "#2563eb",
  data: "#9333ea",
  family: "#d97706",
  miscellaneous: "#64748b",
  debt: "#dc2626",
  savings: "#0d9488",
  investment: "#7c3aed",
  other: "#475569",
  uncategorized: "#94a3b8",
};

export function SpendingByCategory({ transactions }: SpendingByCategoryProps) {
  const totals = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce<Record<string, number>>((result, transaction) => {
      const category = transaction.category ?? "uncategorized";

      result[category] = (result[category] ?? 0) + transaction.amount;

      return result;
    }, {});

  const categories = Object.entries(totals)
    ?.map(([category, amount]) => ({
      category,
      amount,
      label: CATEGORY_LABELS[category] ?? category,
      color: CATEGORY_COLORS[category] ?? "#64748b",
    }))
    .sort((a, b) => b.amount - a.amount);

  const total = categories.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="mb-6">
        <h2 className="font-semibold">Spending by category</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          How your money was spent this month
        </p>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={<ChartPie className="h-6 w-6" />}
          title="No spending data yet"
          description="Your spending breakdown will appear here once you start recording expenses for this month."
          className="py-8"
        />
      ) : (
        <div className="space-y-5">
          {categories.map((item) => {
            const percentage = total > 0 ? (item.amount / total) * 100 : 0;

            return (
              <div key={item.category} className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="font-medium">
                      {formatAmount(item.amount).abbreviated}
                    </span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}

          <div className="flex items-center justify-between border-t pt-4 text-sm">
            <span className="text-muted-foreground">Total expenses</span>
            <span className="font-semibold">
              {formatAmount(total).abbreviated}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
