"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";

import { deleteGoal } from "@/lib/db/goals";
import { FinancialGoal } from "@/lib/db/types/finance";
import {
  calculateGoalRemaining,
  calculateProgress,
} from "@/lib/finance/calculations";
import { formatAmount } from "@/utils";
import { useState } from "react";
import ConfirmationModal from "../modals/ConfirmationModal";
import { GoalContributionModal } from "../modals/GoalContributionModal";

interface GoalCardProps {
  goal: FinancialGoal;
  onEdit: (goal: FinancialGoal) => void;
}

const typeLabels = {
  debt: "Debt",
  savings: "Savings",
  investment: "Investment",
  purchase: "Purchase",
  other: "Other",
};

export function GoalCard({ goal, onEdit }: GoalCardProps) {
  const [contributionOpen, setContributionOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const progress = calculateProgress(goal.currentAmount, goal.targetAmount);

  const remaining = calculateGoalRemaining(
    goal.currentAmount,
    goal.targetAmount,
  );

  function formatCurrency(amount: number) {
    return formatAmount(amount).abbreviated;
  }

  // async function handleContribution() {
  //   const value = window.prompt(
  //     `How much would you like to add to "${goal.name}"?`,
  //   );

  //   if (!value) return;

  //   const amount = Number(value);

  //   if (!Number.isFinite(amount) || amount <= 0) {
  //     return;
  //   }

  //   await contributeToGoal(goal.id!, amount);
  // }

  async function handleDelete() {
    if (!goal.id) return;

    await deleteGoal(goal.id);
  }

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            {typeLabels[goal.type]}
          </span>

          <h3 className="mt-3 font-semibold">{goal.name}</h3>

          {goal.deadline && (
            <p className="mt-1 text-xs text-muted-foreground">
              Deadline: {goal.deadline}
            </p>
          )}
        </div>

        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => onEdit(goal)}
            className="rounded-md p-2 cursor-pointer hover:bg-muted"
            aria-label={`Edit ${goal.name}`}
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-md cursor-pointer p-2 text-destructive hover:bg-destructive/10"
            aria-label={`Delete ${goal.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-end justify-between gap-3">
          <div>
            <p className="text-xl font-bold">
              {formatCurrency(goal.currentAmount)}
            </p>

            <p className="text-xs text-muted-foreground">
              of {formatCurrency(goal.targetAmount)}
            </p>
          </div>

          <p className="text-sm font-semibold">{progress.toFixed(0)}%</p>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>

        <p className="mt-2 text-xs text-muted-foreground">
          {formatCurrency(remaining)} remaining
        </p>
      </div>

      <button
        type="button"
        onClick={() => setContributionOpen(true)}
        className="mt-5 cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
      >
        <Plus className="h-4 w-4" />
        Contribute
      </button>
      <GoalContributionModal
        goal={goal}
        open={contributionOpen}
        onClose={() => setContributionOpen(false)}
      />

      <ConfirmationModal
        data={goal}
        open={open}
        setOpen={setOpen}
        title="Delete Goal?"
        onConfirm={handleDelete}
      />
    </div>
  );
}
