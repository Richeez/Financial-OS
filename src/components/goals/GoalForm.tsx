"use client";

import { createGoal, updateGoal } from "@/lib/db/goals";
import { FinancialGoal, GoalType } from "@/lib/db/types/finance";
import { goalSchema } from "@/lib/validation/goal";
import { FormEvent, useState } from "react";

interface GoalFormProps {
  goal?: FinancialGoal;
  onSuccess: () => void;
}

const goalTypes: {
  value: GoalType;
  label: string;
}[] = [
  {
    value: "debt",
    label: "Debt",
  },
  {
    value: "savings",
    label: "Savings",
  },
  {
    value: "investment",
    label: "Investment",
  },
  {
    value: "purchase",
    label: "Purchase",
  },
  {
    value: "other",
    label: "Other",
  },
];

export function GoalForm({ goal, onSuccess }: GoalFormProps) {
  const [values, setValues] = useState({
    name: goal?.name ?? "",
    type: goal?.type ?? "savings",
    targetAmount: goal?.targetAmount ?? "",
    currentAmount: goal?.currentAmount ?? 0,
    deadline: goal?.deadline ?? "",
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

    const result = goalSchema.safeParse(values);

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
      if (goal?.id) {
        await updateGoal(goal.id, result.data);
      } else {
        await createGoal(result.data);
      }

      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium">Goal name</label>

        <input
          type="text"
          value={values.name}
          onChange={(event) => updateValue("name", event.target.value)}
          placeholder="Emergency Fund"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        />

        {errors.name && (
          <p className="mt-1 text-xs text-destructive">{errors.name}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Goal type</label>

        <select
          value={values.type}
          onChange={(event) => updateValue("type", event.target.value)}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        >
          {goalTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>

        {errors.type && (
          <p className="mt-1 text-xs text-destructive">{errors.type}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          Target amount
        </label>

        <input
          type="number"
          min="0"
          value={values.targetAmount}
          onChange={(event) => updateValue("targetAmount", event.target.value)}
          placeholder="200000"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        />

        {errors.targetAmount && (
          <p className="mt-1 text-xs text-destructive">{errors.targetAmount}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          Current amount
        </label>

        <input
          type="number"
          min="0"
          value={values.currentAmount}
          onChange={(event) => updateValue("currentAmount", event.target.value)}
          placeholder="0"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        />

        {errors.currentAmount && (
          <p className="mt-1 text-xs text-destructive">
            {errors.currentAmount}
          </p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Deadline</label>

        <input
          type="date"
          value={values.deadline}
          onChange={(event) => updateValue("deadline", event.target.value)}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {isSubmitting ? "Saving..." : goal ? "Update Goal" : "Create Goal"}
      </button>
    </form>
  );
}
