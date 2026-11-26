"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";

import { updateTransaction } from "@/lib/db/transactions";
import type { ExpenseCategory, Transaction } from "@/lib/db/types/finance";

const transactionSchema = z.object({
  amount: z.number().positive("Amount must be greater than zero."),
  description: z.string().trim().min(1, "Description is required."),
  date: z.string().min(1, "Date is required."),
});

interface TransactionEditModalProps {
  transaction: Transaction | null;
  open: boolean;
  onClose: () => void;
}

type FormState = {
  amount: string;
  description: string;
  date: string;
};

export function TransactionEditModal({
  transaction,
  open,
  onClose,
}: TransactionEditModalProps) {
  const [form, setForm] = useState<FormState>({
    amount: "",
    description: "",
    date: "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isGoalContribution = transaction?.goalId !== undefined;

  useEffect(() => {
    if (!transaction) {
      return;
    }

    setForm({
      amount: String(transaction.amount),
      description: transaction.description,
      date: transaction.date.slice(0, 10),
    });

    setError("");
  }, [transaction]);

  if (!open || !transaction) {
    return null;
  }

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = transactionSchema.safeParse({
      amount: Number(form.amount),
      description: form.description,
      date: form.date,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid transaction.");
      return;
    }

    if (transaction?.id === undefined) {
      setError("This transaction cannot be updated.");
      return;
    }

    try {
      setSaving(true);

      await updateTransaction(transaction.id, {
        amount: result.data.amount,
        type: transaction.type,
        category: transaction.category as ExpenseCategory | undefined,
        description: result.data.description,
        date: result.data.date,
      });

      onClose();
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to update transaction.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Edit transaction</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Update the transaction details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isGoalContribution && (
          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-700">
            This transaction is linked to a financial goal. Its amount will also
            update the goal's progress.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="transaction-amount" className="text-sm font-medium">
              Amount
            </label>

            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                ₦
              </span>

              <input
                id="transaction-amount"
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(event) => updateField("amount", event.target.value)}
                className="w-full rounded-lg border border-input bg-background py-2.5 pl-8 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="transaction-description"
              className="text-sm font-medium"
            >
              Description
            </label>

            <input
              id="transaction-description"
              type="text"
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label htmlFor="transaction-date" className="text-sm font-medium">
              Date
            </label>

            <input
              id="transaction-date"
              type="date"
              value={form.date}
              onChange={(event) => updateField("date", event.target.value)}
              className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="cursor-pointer rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
