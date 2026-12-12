"use client";

import { Calculator } from "lucide-react";
import { useMemo, useState } from "react";

import type { BudgetBreakdowns } from "@/lib/db/types/finance";
import {
  AVERAGE_WEEKS_PER_MONTH,
  calculateBudgetBreakdown,
  type BudgetBreakdown,
  type BudgetBreakdownItem,
} from "@/lib/finance/budget-breakdown";
import { formatAmount } from "@/utils";
import { Accordion } from "../accordion/Accordion";

const categories = [
  { label: "Food", value: "food" },
  { label: "Transport", value: "transport" },
  { label: "Data", value: "data" },
  { label: "Family", value: "family" },
  { label: "Miscellaneous", value: "miscellaneous" },
] as const;

type BudgetCategory = (typeof categories)[number]["value"];

interface BudgetBreakdownEditorProps {
  initialBreakdowns?: BudgetBreakdowns;
  onApply: (
    amounts: Partial<Record<BudgetCategory, number>>,
    breakdowns: BudgetBreakdowns,
  ) => void;
}

const initialBreakdowns: Record<BudgetCategory, BudgetBreakdown> = {
  food: {
    method: "formula",
    unitCost: 1750,
    quantity: 3,
    frequency: AVERAGE_WEEKS_PER_MONTH,
  },
  transport: {
    method: "formula",
    unitCost: 1000,
    quantity: 6,
    frequency: AVERAGE_WEEKS_PER_MONTH,
  },
  data: {
    method: "fixed",
    amount: 10000,
  },
  family: {
    method: "fixed",
    amount: 20000,
  },
  miscellaneous: {
    method: "fixed",
    amount: 15000,
  },
};

function formatCurrency(amount: string | number) {
  return formatAmount(amount, "NGN", {
    decimalVisibleFrom: 0,
  }).full;
}

export function BudgetBreakdownEditor({
  initialBreakdowns: savedBreakdowns,
  onApply,
}: BudgetBreakdownEditorProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const [breakdowns, setBreakdowns] = useState<
    Record<BudgetCategory, BudgetBreakdown>
  >(() => ({
    ...initialBreakdowns,
    ...savedBreakdowns,
  }));

  const result = useMemo(() => {
    try {
      const items: BudgetBreakdownItem[] = categories.map(({ value }) => ({
        category: value,
        breakdown: breakdowns[value],
      }));

      return {
        calculation: calculateBudgetBreakdown(items),
        error: null,
      };
    } catch (error) {
      return {
        calculation: null,
        error:
          error instanceof Error
            ? error.message
            : "Unable to calculate this budget.",
      };
    }
  }, [breakdowns]);

  function updateBreakdown(
    category: BudgetCategory,
    updates: Partial<BudgetBreakdown>,
  ) {
    setBreakdowns((current) => ({
      ...current,
      [category]: {
        ...current[category],
        ...updates,
      },
    }));
  }

  function handleApply() {
    if (!result.calculation) return;

    const amounts = Object.fromEntries(
      result.calculation.items.map((item) => [item.category, item.amount]),
    ) as Partial<Record<BudgetCategory, number>>;

    const breakdownValues = Object.fromEntries(
      categories.map(({ value }) => [value, { ...breakdowns[value] }]),
    ) as BudgetBreakdowns;

    onApply(amounts, breakdownValues);
    setIsExpanded(false);
  }

  return (
    <Accordion
      open={isExpanded}
      onOpenChange={(prev) => setIsExpanded(prev)}
      title="Calculate your budget"
      activeBgColor=""
      inactiveBgColor=""
      desc="Optional: break down how you arrived at each amount."
      leftIcon={
        <div className="rounded-lg bg-primary/10 p-2 text-primary">
          <Calculator className="h-5 w-5" />
        </div>
      }
    >
      <div className="space-y-5 border-t p-4">
        {categories.map(({ label, value }) => {
          const breakdown = breakdowns[value];

          const amount =
            result.calculation?.items.find((item) => item.category === value)
              ?.amount ?? 0;

          return (
            <div key={value} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-medium">{label}</h3>

                <select
                  aria-label={`${label} calculation method`}
                  value={breakdown.method}
                  onChange={(event) =>
                    updateBreakdown(value, {
                      method: event.target.value as "fixed" | "formula",
                    })
                  }
                  className="h-9 rounded-md border bg-background px-2 text-sm"
                >
                  <option value="fixed">Fixed amount</option>
                  <option value="formula">Formula</option>
                </select>
              </div>

              {breakdown.method === "fixed" ? (
                <div>
                  <label
                    htmlFor={`budget-${value}-amount`}
                    className="mb-1.5 block text-sm text-muted-foreground"
                  >
                    Monthly amount (₦)
                  </label>

                  <input
                    id={`budget-${value}-amount`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={breakdown.amount ?? ""}
                    onChange={(event) =>
                      updateBreakdown(value, {
                        amount:
                          event.target.value === ""
                            ? 0
                            : Number(event.target.value),
                      })
                    }
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor={`budget-${value}-unit`}
                      className="mb-1.5 block text-sm text-muted-foreground"
                    >
                      Cost per unit (₦)
                    </label>

                    <input
                      id={`budget-${value}-unit`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={breakdown.unitCost ?? ""}
                      onChange={(event) =>
                        updateBreakdown(value, {
                          unitCost:
                            event.target.value === ""
                              ? 0
                              : Number(event.target.value),
                        })
                      }
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`budget-${value}-quantity`}
                      className="mb-1.5 block text-sm text-muted-foreground"
                    >
                      Times per week
                    </label>

                    <input
                      id={`budget-${value}-quantity`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={breakdown.quantity ?? ""}
                      onChange={(event) =>
                        updateBreakdown(value, {
                          quantity:
                            event.target.value === ""
                              ? 0
                              : Number(event.target.value),
                        })
                      }
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    />
                  </div>

                  <div className="w-full">
                    <label
                      htmlFor={`budget-${value}-frequency`}
                      className="mb-1.5 block text-sm text-muted-foreground"
                    >
                      Weeks per month
                    </label>

                    <input
                      id={`budget-${value}-frequency`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={breakdown.frequency ?? ""}
                      onChange={(event) =>
                        updateBreakdown(value, {
                          frequency:
                            event.target.value === ""
                              ? 0
                              : Number(event.target.value),
                        })
                      }
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    />
                  </div>
                  <p className="text-xs col-span-full text-muted-foreground w-full">
                    Monthly amount = Cost per unit × Times per week × Weeks per
                    month.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2">
                <span className="text-sm text-muted-foreground">
                  Calculated monthly amount
                </span>

                <span className="text-sm font-semibold tabular-nums">
                  {formatCurrency(amount)}
                </span>
              </div>
            </div>
          );
        })}

        {result.error && (
          <p role="alert" className="text-sm text-destructive">
            {result.error}
          </p>
        )}

        <div className="flex items-center justify-between border-t pt-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Total calculated budget
            </p>

            <p className="text-xl font-bold tabular-nums">
              {formatCurrency(result.calculation?.total ?? 0)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleApply}
            disabled={!result.calculation}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium cursor-pointer text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Apply to budget
          </button>
        </div>
      </div>
    </Accordion>
  );
}
