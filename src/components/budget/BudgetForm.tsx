"use client";

import { saveBudget } from "@/lib/db/budget";
import { Budget } from "@/lib/db/types/finance";
import { budgetSchema } from "@/lib/validation/budget";
import { FormEvent, useState } from "react";

interface BudgetFormProps {
  month: string;
  budget?: Budget;
  onSuccess: () => void;
}

export function BudgetForm({ month, budget, onSuccess }: BudgetFormProps) {
  const [values, setValues] = useState({
    food: budget?.food ?? 18000,
    transport: budget?.transport ?? 26000,
    data: budget?.data ?? 10000,
    family: budget?.family ?? 23000,
    miscellaneous: budget?.miscellaneous ?? 15000,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateValue(field: keyof typeof values, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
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
      });

      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <BudgetField
        label="Food"
        value={values.food}
        error={errors.food}
        onChange={(value) => updateValue("food", value)}
      />

      <BudgetField
        label="Transport"
        value={values.transport}
        error={errors.transport}
        onChange={(value) => updateValue("transport", value)}
      />

      <BudgetField
        label="Data"
        value={values.data}
        error={errors.data}
        onChange={(value) => updateValue("data", value)}
      />

      <BudgetField
        label="Family Support"
        value={values.family}
        error={errors.family}
        onChange={(value) => updateValue("family", value)}
      />

      <BudgetField
        label="Miscellaneous"
        value={values.miscellaneous}
        error={errors.miscellaneous}
        onChange={(value) => updateValue("miscellaneous", value)}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {isSubmitting ? "Saving..." : "Save Budget"}
      </button>
    </form>
  );
}

function BudgetField({
  label,
  value,
  error,
  onChange,
}: {
  label: string;
  value: number;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>

      <input
        type="number"
        min="0"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
      />

      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
