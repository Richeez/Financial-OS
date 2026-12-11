"use client";

import { useBudget } from "@/hooks/use-budget";
import { useTransactions } from "@/hooks/use-transactions";
import {
  calculateCategoryTotal,
  calculateTotalBudget,
} from "@/lib/finance/calculations";
import { formatAmount, formatMonth } from "@/utils";
import { Wallet } from "lucide-react";
import { useMemo } from "react";
import { EmptyState } from "../shared/empty-state";

interface BudgetOverviewProps {
  month: string;
}

const categories = [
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
    label: "Family Support",
  },
  {
    key: "miscellaneous",
    label: "Miscellaneous",
  },
] as const;

export function BudgetOverview({ month }: BudgetOverviewProps) {
  const budget = useBudget(month);
  const transactions = useTransactions(month);

  const actualTransactions = transactions ?? [];

  function formatCurrency(amount: number) {
    return formatAmount(amount).abbreviated;
  }

  const totalBudget = useMemo(() => {
    if (!budget) return 0;

    return calculateTotalBudget(budget);
  }, [budget]);

  const totalSpent = useMemo(() => {
    return actualTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + transaction.amount, 0);
  }, [actualTransactions]);

  if (!budget) {
    return (
      <EmptyState
        icon={<Wallet className="h-6 w-6" />}
        title="No budgets created"
        description={`No budget has been created for ${formatMonth(month)} yet.`}
      />
    );
  }

  const overallPercentage =
    totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              {formatMonth(month)} budget
            </p>

            <h2 className="mt-1 text-2xl font-semibold">
              {formatCurrency(totalBudget)}
            </h2>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-sm text-muted-foreground">Actual spending</p>

            <p className="mt-1 text-xl font-semibold">
              {formatCurrency(totalSpent)}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-muted-foreground">Budget used</span>

            <span className="font-medium">{overallPercentage.toFixed(0)}%</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${overallPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {categories?.map((category) => {
          const planned = budget[category.key];

          const actual = calculateCategoryTotal(
            actualTransactions,
            category.key,
          );

          const percentage =
            planned > 0 ? Math.min((actual / planned) * 100, 100) : 0;

          const remaining = planned - actual;
          const isOverBudget = remaining < 0;

          return (
            <div key={category.key} className="rounded-xl border bg-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium">{category.label}</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatCurrency(actual)} of {formatCurrency(planned)}
                  </p>
                </div>

                <span
                  className={`text-sm font-medium ${
                    isOverBudget ? "text-destructive" : "text-muted-foreground"
                  }`}
                >
                  {isOverBudget
                    ? `${formatCurrency(Math.abs(remaining))} over`
                    : `${formatCurrency(remaining)} left`}
                </span>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all ${
                    isOverBudget ? "bg-destructive" : "bg-primary"
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                {percentage.toFixed(0)}% used
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
