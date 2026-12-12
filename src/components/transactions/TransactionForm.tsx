"use client";

import { FormEvent, useState } from "react";

import {
  TransactionFormValues,
  transactionSchema,
} from "@/lib/validation/transaction";

import { addTransaction } from "@/lib/finance/transactions";
import { Grid } from "../ui/Grid";

interface TransactionFormProps {
  onSuccess?: () => void;
}

const categories = [
  ["food", "Food"],
  ["transport", "Transport"],
  ["data", "Data"],
  ["family", "Family Support"],
  ["miscellaneous", "Miscellaneous"],
  ["debt", "Debt"],
  ["savings", "Savings"],
  ["investment", "Investment"],
  ["other", "Other"],
] as const;

export function TransactionForm({ onSuccess }: TransactionFormProps) {
  const [type, setType] = useState<TransactionFormValues["type"]>("expense");

  const [amount, setAmount] = useState("");

  const [category, setCategory] = useState("");

  const [description, setDescription] = useState("");

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrors({});

    const result = transactionSchema.safeParse({
      type,
      amount,
      category: type === "expense" ? category : undefined,
      description,
      date,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];

        if (typeof field === "string" && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }

      setErrors(nextErrors);

      return;
    }

    setIsSubmitting(true);

    try {
      await addTransaction({
        type: result.data.type,
        amount: result.data.amount,
        category:
          result.data.type === "expense" ? result.data.category : undefined,
        description: result.data.description,
        date: result.data.date,
      });

      setAmount("");
      setCategory("");
      setDescription("");

      onSuccess?.();
    } catch {
      setErrors({
        form: "Unable to save the transaction.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errors.form && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {errors.form}
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium">
          Transaction type
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setType("expense")}
            className={`rounded-lg border px-4 py-3 text-sm font-medium ${
              type === "expense"
                ? "border-destructive bg-destructive/10 text-destructive"
                : "border-border cursor-pointer"
            }`}
          >
            Expense
          </button>

          <button
            type="button"
            onClick={() => setType("income")}
            className={`rounded-lg border px-4 py-3 text-sm font-medium ${
              type === "income"
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-600"
                : "border-border cursor-pointer"
            }`}
          >
            Income
          </button>
        </div>
      </div>
      <Grid>
        <div>
          <label htmlFor="amount" className="mb-2 block text-sm font-medium">
            Amount
          </label>

          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              ₦
            </span>

            <input
              id="amount"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0"
              className="w-full h-11 rounded-lg border bg-background py-3 pl-8 pr-4 outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {errors.amount && (
            <p className="mt-1 text-xs text-destructive">{errors.amount}</p>
          )}
        </div>

        {type === "expense" && (
          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-medium"
            >
              Category
            </label>

            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full h-11 rounded-lg border bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select category</option>

              {categories?.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            {errors.category && (
              <p className="mt-1 text-xs text-destructive">{errors.category}</p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-medium"
          >
            Description
          </label>

          <input
            id="description"
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="e.g. Lunch"
            className="w-full h-11 rounded-lg border bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
          />

          {errors.description && (
            <p className="mt-1 text-xs text-destructive">
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="date" className="mb-2 block text-sm font-medium">
            Date
          </label>

          <input
            id="date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="w-full h-11 rounded-lg border bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
          />

          {errors.date && (
            <p className="mt-1 text-xs text-destructive">{errors.date}</p>
          )}
        </div>
      </Grid>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Saving..." : "Save Transaction"}
      </button>
    </form>
  );
}
