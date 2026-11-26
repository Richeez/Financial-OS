"use client";

import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";

import { deleteTransaction } from "@/lib/db/transactions";
import type { Transaction } from "@/lib/db/types/finance";
import { formatAmount } from "@/utils";

interface TransactionDeleteModalProps {
  transaction: Transaction | null;
  open: boolean;
  onClose: () => void;
}

export function TransactionDeleteModal({
  transaction,
  open,
  onClose,
}: TransactionDeleteModalProps) {
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  if (!open || !transaction) {
    return null;
  }

  async function handleDelete() {
    if (transaction?.id === undefined) {
      setError("This transaction cannot be deleted.");
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await deleteTransaction(transaction.id);

      onClose();
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete transaction.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Delete transaction?</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                This action cannot be undone.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="cursor-pointer rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-xl bg-muted/50 p-4">
          <p className="text-sm font-medium">{transaction.description}</p>

          <p
            className={`mt-1 text-lg font-bold ${
              transaction.type === "income"
                ? "text-emerald-600"
                : "text-rose-600"
            }`}
          >
            {transaction.type === "income" ? "+" : "-"}
            {formatAmount(transaction.amount).abbreviated}
          </p>
        </div>

        {transaction.goalId !== undefined && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-700">
            This is linked to a financial goal. Deleting it will also reverse
            the contribution from that goal.
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="cursor-pointer rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="cursor-pointer rounded-lg bg-destructive px-4 py-2.5 text-sm font-semibold text-destructive-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}
