"use client";

import type { DashboardData } from "@/hooks/use-dashboard-data";
import { formatAmount } from "@/utils";

interface FinancialHealthScoreProps {
  data: DashboardData;
}

interface ScoreFactor {
  label: string;
  score: number;
  weight: number;
  description: string;
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(value, 100));
}

function getCashFlowScore(data: DashboardData): number {
  if (data.income <= 0) {
    return 0;
  }

  return clampScore((data.cashFlow / data.income) * 100);
}

function getBalanceSafetyScore(data: DashboardData): number {
  const minimumBalance = data.settings?.minimumBalance ?? 0;

  if (minimumBalance <= 0) {
    return data.availableBalance >= 0 ? 100 : 0;
  }

  return clampScore((data.availableBalance / minimumBalance) * 100);
}

function getBudgetScore(data: DashboardData): number | null {
  if (!data.totalBudget) {
    return null;
  }

  const utilization = data.budgetUtilization;

  if (utilization <= 80) {
    return 100;
  }

  if (utilization <= 100) {
    return clampScore(100 - (utilization - 80) * 1.5);
  }

  if (utilization <= 120) {
    return clampScore(70 - (utilization - 100) * 2);
  }

  return clampScore(30 - (utilization - 120) * 0.75);
}

function getSavingsScore(data: DashboardData): number | null {
  if (data.savingsTarget <= 0) {
    return null;
  }

  return clampScore((data.savingsCurrent / data.savingsTarget) * 100);
}

function getDebtScore(data: DashboardData): number | null {
  if (data.debtTarget <= 0) {
    return null;
  }

  return clampScore((data.debtCurrent / data.debtTarget) * 100);
}

function getScoreColor(score: number): string {
  if (score >= 80) {
    return "text-emerald-600";
  }

  if (score >= 60) {
    return "text-amber-600";
  }

  return "text-destructive";
}

function getScoreLabel(score: number): string {
  if (score >= 80) {
    return "Strong";
  }

  if (score >= 60) {
    return "Fair";
  }

  if (score >= 40) {
    return "Needs attention";
  }

  return "At risk";
}

export function FinancialHealthScore({ data }: FinancialHealthScoreProps) {
  const factors: ScoreFactor[] = [
    {
      label: "Cash flow",
      score: getCashFlowScore(data),
      weight: 20,
      description: "How much of your income remains after recorded expenses.",
    },
    {
      label: "Balance safety",
      score: getBalanceSafetyScore(data),
      weight: 15,
      description:
        "How well your available balance meets your minimum balance.",
    },
  ];

  const budgetScore = getBudgetScore(data);

  if (budgetScore !== null) {
    factors.push({
      label: "Budget control",
      score: budgetScore,
      weight: 25,
      description:
        "How closely your actual spending matches your monthly budget.",
    });
  }

  const savingsScore = getSavingsScore(data);

  if (savingsScore !== null) {
    factors.push({
      label: "Savings progress",
      score: savingsScore,
      weight: 20,
      description: "Percentage of your savings goal targets achieved.",
    });
  }

  const debtScore = getDebtScore(data);

  if (debtScore !== null) {
    factors.push({
      label: "Debt repayment",
      score: debtScore,
      weight: 20,
      description: "Percentage of your debt repayment goal targets achieved.",
    });
  }

  const totalWeight = factors.reduce(
    (total, factor) => total + factor.weight,
    0,
  );

  const score =
    totalWeight > 0
      ? factors.reduce(
          (total, factor) => total + factor.score * factor.weight,
          0,
        ) / totalWeight
      : 0;

  const roundedScore = Math.round(score);

  return (
    <section className="rounded-2xl border bg-card p-5 md:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-semibold">Financial health</h2>

          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            An indicative score based on your recorded cash flow, balance
            safety, budget control, savings and debt progress.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-8 border-primary/10">
            <span
              className={`text-2xl font-bold ${getScoreColor(roundedScore)}`}
            >
              {roundedScore}
            </span>
          </div>

          <div>
            <p className={`font-semibold ${getScoreColor(roundedScore)}`}>
              {getScoreLabel(roundedScore)}
            </p>

            <p className="text-xs text-muted-foreground">out of 100</p>
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-5">
        {factors.map((factor) => (
          <div key={factor.label}>
            <div className="mb-2 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium">{factor.label}</p>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  {factor.description}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold">
                  {Math.round(factor.score)}
                </p>

                <p className="text-xs text-muted-foreground">
                  {factor.weight}%
                </p>
              </div>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all ${
                  factor.score >= 80
                    ? "bg-emerald-500"
                    : factor.score >= 60
                      ? "bg-amber-500"
                      : "bg-destructive"
                }`}
                style={{
                  width: `${factor.score}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-muted/50 p-4">
          <p className="text-xs text-muted-foreground">Available balance</p>

          <p className="mt-1 font-semibold">
            {formatAmount(data.availableBalance).abbreviated}
          </p>
        </div>

        <div className="rounded-xl bg-muted/50 p-4">
          <p className="text-xs text-muted-foreground">Minimum balance</p>

          <p className="mt-1 font-semibold">
            {formatAmount(data.settings?.minimumBalance ?? 0).abbreviated}
          </p>
        </div>
      </div>
    </section>
  );
}

// import type { DashboardData } from "@/hooks/use-dashboard-data";

// interface FinancialHealthScoreProps {
//   data: DashboardData;
// }

// interface HealthFactor {
//   label: string;
//   score: number;
//   weight: number;
//   description: string;
// }

// function clamp(value: number, min: number, max: number) {
//   return Math.min(Math.max(value, min), max);
// }

// export function FinancialHealthScore({ data }: FinancialHealthScoreProps) {
//   const factors: HealthFactor[] = [];

//   if (data.income > 0) {
//     const cashFlowRatio = data.cashFlow / data.income;

//     factors.push({
//       label: "Cash flow",
//       score: clamp(cashFlowRatio / 0.2, 0, 1) * 35,
//       weight: 35,
//       description:
//         data.cashFlow >= 0
//           ? "Your recorded income is higher than your expenses."
//           : "Your recorded expenses exceed your income.",
//     });
//   }

//   if (data.totalBudget > 0) {
//     const utilization = data.budgetUtilization;

//     const budgetScore =
//       utilization <= 80
//         ? 25
//         : utilization <= 100
//           ? 25 - ((utilization - 80) / 20) * 7
//           : Math.max(0, 18 - (utilization - 100) * 0.5);

//     factors.push({
//       label: "Budget control",
//       score: clamp(budgetScore, 0, 25),
//       weight: 25,
//       description: `${utilization.toFixed(1)}% of your planned budget has been used.`,
//     });
//   }

//   if (data.savingsTarget > 0) {
//     const progress = Math.min(data.savingsCurrent / data.savingsTarget, 1);

//     factors.push({
//       label: "Savings progress",
//       score: progress * 20,
//       weight: 20,
//       description: `${(progress * 100).toFixed(1)}% of your savings goal targets has been achieved.`,
//     });
//   }

//   if (data.debtTarget > 0) {
//     const progress = Math.min(data.debtCurrent / data.debtTarget, 1);

//     factors.push({
//       label: "Debt repayment",
//       score: progress * 20,
//       weight: 20,
//       description: `${(progress * 100).toFixed(1)}% of your debt repayment targets have been recorded.`,
//     });
//   }

//   const availableWeight = factors.reduce(
//     (total, factor) => total + factor.weight,
//     0,
//   );

//   const score =
//     availableWeight > 0
//       ? Math.round(
//           (factors.reduce((total, factor) => total + factor.score, 0) /
//             availableWeight) *
//             100,
//         )
//       : null;

//   const rating =
//     score === null
//       ? "Not enough data"
//       : score >= 80
//         ? "Strong"
//         : score >= 60
//           ? "Fair"
//           : score >= 40
//             ? "Needs attention"
//             : "At risk";

//   return (
//     <section className="rounded-2xl border bg-card p-5">
//       <div className="mb-6">
//         <h2 className="font-semibold">Financial health</h2>
//         <p className="mt-1 text-sm text-muted-foreground">
//           An indicative score based on your recorded financial activity
//         </p>
//       </div>

//       <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
//         <div className="flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border-8 border-primary/15">
//           <span className="text-3xl font-bold">
//             {score === null ? "—" : score}
//           </span>
//           <span className="text-xs text-muted-foreground">out of 100</span>
//         </div>

//         <div className="min-w-0 flex-1">
//           <p className="text-lg font-semibold">{rating}</p>
//           <p className="mt-1 text-sm text-muted-foreground">
//             {score === null
//               ? "Record income, set a budget or create financial goals to begin your assessment."
//               : `Your score uses ${availableWeight} of 100 available weighting points.`}
//           </p>
//         </div>
//       </div>

//       {factors.length > 0 && (
//         <div className="mt-6 space-y-4 border-t pt-5">
//           {factors.map((factor) => (
//             <div key={factor.label} className="space-y-2">
//               <div className="flex items-center justify-between gap-3">
//                 <p className="text-sm font-medium">{factor.label}</p>
//                 <p className="text-xs text-muted-foreground">
//                   {Math.round(factor.score)} / {factor.weight}
//                 </p>
//               </div>

//               <div className="h-2 overflow-hidden rounded-full bg-muted">
//                 <div
//                   className="h-full rounded-full bg-primary"
//                   style={{
//                     width: `${(factor.score / factor.weight) * 100}%`,
//                   }}
//                 />
//               </div>

//               <p className="text-xs text-muted-foreground">
//                 {factor.description}
//               </p>
//             </div>
//           ))}
//         </div>
//       )}

//       <p className="mt-5 border-t pt-4 text-xs text-muted-foreground">
//         This is a personal tracking indicator, not a credit score or a
//         professional financial assessment. Savings and debt scores use
//         cumulative goal progress, not monthly contributions.
//       </p>
//     </section>
//   );
// }
