import type { FinancialGoal } from "@/lib/db/types/finance";
import { calculateProgress } from "@/lib/finance/calculations";
import { formatAmount } from "@/utils";
import { Target } from "lucide-react";
import { EmptyState } from "../shared/empty-state";

interface GoalProgressProps {
  goals: FinancialGoal[];
}

function ProgressGroup({
  title,
  goals,
}: {
  title: string;
  goals: FinancialGoal[];
}) {
  const target = goals.reduce((total, goal) => total + goal.targetAmount, 0);
  const current = goals.reduce((total, goal) => total + goal.currentAmount, 0);
  const progress = calculateProgress(current, target);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatAmount(current).abbreviated} of{" "}
            {formatAmount(target).abbreviated}
          </p>
        </div>

        <span className="text-sm font-semibold">{progress.toFixed(1)}%</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export function GoalProgress({ goals }: GoalProgressProps) {
  const debtGoals = goals.filter((goal) => goal.type === "debt");
  const savingsGoals = goals.filter((goal) => goal.type === "savings");
  const otherGoals = goals.filter(
    (goal) => goal.type !== "debt" && goal.type !== "savings",
  );

  return (
    <section
      data-testid="goal-progress"
      className="rounded-2xl border bg-card p-5"
    >
      <div className="mb-6">
        <h2 className="font-semibold">Financial progress</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Progress based on recorded goal contributions
        </p>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={<Target className="h-6 w-6" />}
          title="No financial goals yet"
          description="No financial goals yet. Create a goal to start tracking your progress."
        />
      ) : (
        <div className="space-y-6">
          {debtGoals.length > 0 && (
            <ProgressGroup title="Debt repayment" goals={debtGoals} />
          )}

          {savingsGoals.length > 0 && (
            <ProgressGroup title="Savings" goals={savingsGoals} />
          )}

          {otherGoals.length > 0 && (
            <div className="space-y-4 border-t pt-5">
              <p className="text-sm font-medium">Other goals</p>

              {otherGoals?.map((goal) => {
                const progress = calculateProgress(
                  goal.currentAmount,
                  goal.targetAmount,
                );

                return (
                  <div key={goal.id ?? goal.name} className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm">{goal.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatAmount(goal.currentAmount).abbreviated} of{" "}
                          {formatAmount(goal.targetAmount).abbreviated}
                        </p>
                      </div>

                      <span className="shrink-0 text-sm font-medium">
                        {progress.toFixed(1)}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
