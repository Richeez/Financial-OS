"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";

import { BudgetOverview } from "@/components/budget/BudgetOverview";
import { BudgetModal } from "@/components/modals/BudgetModal";
import { useBudget } from "@/hooks/use-budget";
import { saveBudget } from "@/lib/db/budget";
import { Budget } from "@/lib/db/types/finance";
import { DEFAULT_BUDGET } from "@/lib/finance/default-budget";
import { formatAmount, getCurrentMonth } from "@/utils";

export default function BudgetPage() {
  const [month, setMonth] = useState(getCurrentMonth());
  const [isEditing, setIsEditing] = useState(false);

  const budget = useBudget(month);

  async function createDefaultBudget() {
    const newBudget: Budget = {
      month,
      ...DEFAULT_BUDGET,
    };

    await saveBudget(newBudget);
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Financial planning</p>

            <h1 className="text-2xl font-bold tracking-tight">Budget</h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Compare your planned spending with what you actually spend.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="h-10 rounded-md border bg-background px-3 text-sm"
            />

            {budget ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
              >
                <Pencil className="h-4 w-4" />
                Edit
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
              >
                Create Budget
              </button>
            )}
          </div>
        </div>

        <BudgetOverview month={month} />

        {budget && (
          <div className="mt-8 rounded-xl border bg-card p-5">
            <h2 className="font-semibold">Planned monthly allocation</h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <BudgetItem label="Food" amount={budget.food} />

              <BudgetItem label="Transport" amount={budget.transport} />

              <BudgetItem label="Data" amount={budget.data} />

              <BudgetItem label="Family" amount={budget.family} />

              <BudgetItem label="Miscellaneous" amount={budget.miscellaneous} />
            </div>
          </div>
        )}
      </div>
      {isEditing && (
        <BudgetModal
          month={month}
          budget={budget}
          onClose={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}

function BudgetItem({ label, amount }: { label: string; amount: number }) {
  function formatCurrency(amount: number) {
    return formatAmount(amount, "NGN", {
      abbreviationStartFrom: 1_000,
    }).abbreviated;
  }
  return (
    <div className="rounded-lg bg-muted/50 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>

      <p className="mt-1 font-semibold">{formatCurrency(amount)}</p>
    </div>
  );
}
