"use client";

import { BudgetBreakdownEditor } from "@/components/budget/budget-breakdown-editor";
import { saveBudget } from "@/lib/db/budget";
import type { Budget, BudgetBreakdowns } from "@/lib/db/types/finance";
import { budgetSchema } from "@/lib/validation/budget";
import { useState, type FormEvent } from "react";
import { Grid } from "../ui/Grid";

type BudgetFieldName =
  | "food"
  | "transport"
  | "data"
  | "family"
  | "miscellaneous";

type BudgetFormValues = Record<BudgetFieldName, string>;

interface BudgetFormProps {
  month: string;
  budget?: Budget;
  onSuccess: () => void;
}

export function BudgetForm({ month, budget, onSuccess }: BudgetFormProps) {
  const [values, setValues] = useState<BudgetFormValues>({
    food: String(budget?.food ?? 18000),
    transport: String(budget?.transport ?? 26000),
    data: String(budget?.data ?? 10000),
    family: String(budget?.family ?? 23000),
    miscellaneous: String(budget?.miscellaneous ?? 15000),
  });

  const [breakdowns, setBreakdowns] = useState<BudgetBreakdowns>(
    budget?.breakdowns ?? {},
  );
  console.log("🚀 ~ BudgetForm ~ breakdowns:", breakdowns);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateValue(field: BudgetFieldName, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    // A manually edited amount should no longer use its old formula.
    setBreakdowns((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  }

  function handleApplyBreakdown(
    amounts: Partial<Record<BudgetFieldName, number>>,
    nextBreakdowns: BudgetBreakdowns,
  ) {
    setValues((current) => ({
      food: amounts.food !== undefined ? String(amounts.food) : current.food,
      transport:
        amounts.transport !== undefined
          ? String(amounts.transport)
          : current.transport,
      data: amounts.data !== undefined ? String(amounts.data) : current.data,
      family:
        amounts.family !== undefined ? String(amounts.family) : current.family,
      miscellaneous:
        amounts.miscellaneous !== undefined
          ? String(amounts.miscellaneous)
          : current.miscellaneous,
    }));

    setBreakdowns(nextBreakdowns);
    setErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = budgetSchema.safeParse(values);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};

      result.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (typeof field === "string") {
          fieldErrors[field] = issue.message;
        }
      });

      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await saveBudget({
        id: budget?.id,
        month,
        ...result.data,
        breakdowns: Object.keys(breakdowns).length > 0 ? breakdowns : undefined,
      });

      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <BudgetBreakdownEditor
        initialBreakdowns={budget?.breakdowns}
        onApply={handleApplyBreakdown}
      />

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Monthly category limits</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Enter amounts manually or populate them using the budget calculator
            above.
          </p>
        </div>

        <Grid>
          <BudgetField
            label="Food"
            name="food"
            value={values.food}
            error={errors.food}
            onChange={(value) => updateValue("food", value)}
          />

          <BudgetField
            label="Transport"
            name="transport"
            value={values.transport}
            error={errors.transport}
            onChange={(value) => updateValue("transport", value)}
          />

          <BudgetField
            label="Data"
            name="data"
            value={values.data}
            error={errors.data}
            onChange={(value) => updateValue("data", value)}
          />

          <BudgetField
            label="Family Support"
            name="family"
            value={values.family}
            error={errors.family}
            onChange={(value) => updateValue("family", value)}
          />

          <BudgetField
            label="Miscellaneous"
            name="miscellaneous"
            value={values.miscellaneous}
            error={errors.miscellaneous}
            onChange={(value) => updateValue("miscellaneous", value)}
          />
        </Grid>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50 cursor-pointer"
      >
        {isSubmitting ? "Saving..." : "Save Budget"}
      </button>
    </form>
  );
}

function BudgetField({
  label,
  name,
  value,
  error,
  onChange,
}: {
  label: string;
  name: BudgetFieldName;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={`budget-${name}`}
        className="mb-1.5 block text-sm font-medium"
      >
        {label}
      </label>

      <input
        id={`budget-${name}`}
        type="number"
        min="0"
        step="0.01"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `budget-${name}-error` : undefined}
      />

      {error && (
        <p
          id={`budget-${name}-error`}
          className="mt-1 text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
