"use client";

import { Plus, Target } from "lucide-react";
import { useState } from "react";

import { GoalCard } from "@/components/goals/GoalCard";
import { GoalModal } from "@/components/modals/GoalModal";
import { EmptyState } from "@/components/shared/empty-state";
import Button from "@/components/ui/Button";
import { useGoals } from "@/hooks/use-goals";
import { FinancialGoal } from "@/lib/db/types/finance";
import { formatAmount } from "@/utils";

export default function GoalsPage() {
  const goals = useGoals();

  const [isCreating, setIsCreating] = useState(false);

  const [editingGoal, setEditingGoal] = useState<FinancialGoal | undefined>();

  const totalTarget =
    goals?.reduce((total, goal) => total + goal.targetAmount, 0) ?? 0;

  const totalCurrent =
    goals?.reduce((total, goal) => total + goal.currentAmount, 0) ?? 0;

  const overallProgress =
    totalTarget > 0 ? Math.min((totalCurrent / totalTarget) * 100, 100) : 0;

  function formatCurrency(amount: number) {
    return formatAmount(amount).abbreviated;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Financial targets</p>

            <h1 className="text-2xl font-bold tracking-tight">Goals</h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Track your debt, savings and financial goals.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="inline-flex h-10 items-center cursor-pointer justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
            Add Goal
          </button>
        </div>

        {goals && goals.length > 0 && (
          <div className="mb-8 rounded-xl border bg-card p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Overall progress
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {formatCurrency(totalCurrent)}
                </p>

                <p className="text-sm text-muted-foreground">
                  of {formatCurrency(totalTarget)}
                </p>
              </div>

              <p className="text-lg font-semibold">
                {overallProgress.toFixed(0)}%
              </p>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${overallProgress}%`,
                }}
              />
            </div>
          </div>
        )}

        {!goals?.length ? (
          <EmptyState
            icon={<Target className="h-6 w-6" />}
            title="No financial goals yet"
            description="Create your first financial goal to start tracking your progress."
            action={
              <Button
                type="button"
                onClick={() => setIsCreating(true)}
                className="mt-5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Create a goal
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {goals?.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onEdit={setEditingGoal} />
            ))}
          </div>
        )}
      </div>

      <GoalModal isOpen={isCreating} onClose={() => setIsCreating(false)} />

      <GoalModal
        isOpen={Object.values(editingGoal || {}).length > 0}
        goal={editingGoal}
        onClose={() => setEditingGoal(undefined)}
      />
    </div>
  );
}
