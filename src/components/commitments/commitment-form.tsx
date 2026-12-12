"use client";

import { FormEvent, useState } from "react";

import { createCommitment, updateCommitment } from "@/lib/db/commitments";
import type { FinancialCommitment } from "@/lib/db/types/finance";
import { commitmentSchema } from "@/lib/validation/commitment";

interface CommitmentFormProps {
  commitment?: FinancialCommitment;
  onSuccess: () => void;
}

type CommitmentFormState = {
  title: string;
  amount: string;
  category: "bill" | "debt" | "savings" | "family" | "other";
  dueDate: string;
};

const DEFAULT_VALUES: CommitmentFormState = {
  title: "",
  amount: "",
  category: "bill",
  dueDate: "",
};

export function CommitmentForm({ commitment, onSuccess }: CommitmentFormProps) {
  const [values, setValues] = useState<CommitmentFormState>({
    title: commitment?.title ?? DEFAULT_VALUES.title,
    amount: commitment ? String(commitment.amount) : DEFAULT_VALUES.amount,
    category: commitment?.category ?? DEFAULT_VALUES.category,
    dueDate: commitment?.dueDate ?? DEFAULT_VALUES.dueDate,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateValue<K extends keyof CommitmentFormState>(
    field: K,
    value: CommitmentFormState[K],
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = commitmentSchema.safeParse(values);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};

      result.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (typeof field === "string" && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });

      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setFormError("");
    setIsSubmitting(true);

    try {
      if (commitment?.id !== undefined) {
        await updateCommitment(commitment.id, result.data);
      } else {
        await createCommitment(result.data);
      }

      onSuccess();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save commitment. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="commitment-title"
          className="mb-1.5 block text-sm font-medium"
        >
          Commitment title
        </label>

        <input
          id="commitment-title"
          type="text"
          value={values.title}
          onChange={(event) => updateValue("title", event.target.value)}
          placeholder="e.g. Electricity bill"
          maxLength={100}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        />

        {errors.title && (
          <p className="mt-1 text-xs text-destructive">{errors.title}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="commitment-amount"
          className="mb-1.5 block text-sm font-medium"
        >
          Amount (₦)
        </label>

        <input
          id="commitment-amount"
          type="number"
          min="0"
          step="0.01"
          value={values.amount}
          onChange={(event) => updateValue("amount", event.target.value)}
          placeholder="Enter amount"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        />

        {errors.amount && (
          <p className="mt-1 text-xs text-destructive">{errors.amount}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="commitment-category"
          className="mb-1.5 block text-sm font-medium"
        >
          Category
        </label>

        <select
          id="commitment-category"
          value={values.category}
          onChange={(event) =>
            updateValue(
              "category",
              event.target.value as CommitmentFormState["category"],
            )
          }
          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="bill">Bills</option>
          <option value="debt">Debt repayment</option>
          <option value="savings">Savings</option>
          <option value="family">Family support</option>
          <option value="other">Other</option>
        </select>

        {errors.category && (
          <p className="mt-1 text-xs text-destructive">{errors.category}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="commitment-due-date"
          className="mb-1.5 block text-sm font-medium"
        >
          Due date
        </label>

        <input
          id="commitment-due-date"
          type="date"
          value={values.dueDate}
          onChange={(event) => updateValue("dueDate", event.target.value)}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        />

        {errors.dueDate && (
          <p className="mt-1 text-xs text-destructive">{errors.dueDate}</p>
        )}
      </div>

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {isSubmitting
          ? "Saving..."
          : commitment
            ? "Update Commitment"
            : "Save Commitment"}
      </button>
    </form>
  );
}
