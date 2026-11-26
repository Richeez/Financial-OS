"use client";

import { X } from "lucide-react";
import { useState } from "react";

import { contributeToGoal } from "@/lib/db/goals";
import type { FinancialGoal } from "@/lib/db/types/finance";
import { formatAmount } from "@/utils";

interface GoalContributionModalProps {
  goal: FinancialGoal;
  open: boolean;
  onClose: () => void;
}

export function GoalContributionModal({
  goal,
  open,
  onClose,
}: GoalContributionModalProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open) {
    return null;
  }

  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (goal.id === undefined) {
      setError("This goal cannot be updated because it has no ID.");
      return;
    }

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter a valid contribution amount.");
      return;
    }

    if (value > remaining) {
      setError(
        `The maximum contribution is ${formatAmount(remaining).abbreviated}.`,
      );
      return;
    }

    try {
      setSaving(true);

      await contributeToGoal(goal.id, value);

      setAmount("");
      onClose();
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to record contribution.",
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
            <h2 className="text-lg font-semibold">Contribute to {goal.name}</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Record money contributed toward this goal.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-xl bg-muted/50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Current progress</span>

            <span className="font-medium">
              {formatAmount(goal.currentAmount).abbreviated} /{" "}
              {formatAmount(goal.targetAmount).abbreviated}
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{
                width: `${Math.min(
                  (goal.currentAmount / goal.targetAmount) * 100,
                  100,
                )}%`,
              }}
            />
          </div>

          <p className="mt-2 text-xs text-muted-foreground">
            Remaining: {formatAmount(remaining).abbreviated}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="goal-contribution" className="text-sm font-medium">
              Contribution amount
            </label>

            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                ₦
              </span>

              <input
                id="goal-contribution"
                type="number"
                min="0"
                max={remaining}
                step="0.01"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setError("");
                }}
                placeholder="0.00"
                className="w-full rounded-lg border border-input bg-background py-2.5 pl-8 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                autoFocus
              />
            </div>

            {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="cursor-pointer rounded-lg border border-input px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || remaining <= 0}
              className="cursor-pointer rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Recording..." : "Record contribution"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
