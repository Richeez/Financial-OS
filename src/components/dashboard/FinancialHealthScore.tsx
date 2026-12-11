"use client";

import { EmptyState } from "@/components/shared/empty-state";
import type { DashboardData } from "@/hooks/use-dashboard-data";
import {
  calculateFinancialHealthScore,
  getBalanceSafetyScore,
  getBudgetScore,
  getCashFlowScore,
  getDebtScore,
  getSavingsScore,
} from "@/lib/finance/health-score";
import { formatAmount } from "@/utils";
import { Activity } from "lucide-react";

interface FinancialHealthScoreProps {
  data: DashboardData;
}

interface ScoreFactor {
  label: string;
  score: number | null;
  weight: number;
  description: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-600";

  return "text-destructive";
}

function getRiskLabel(risk: "low" | "moderate" | "high"): string {
  switch (risk) {
    case "low":
      return "Strong";
    case "moderate":
      return "Fair";
    case "high":
      return "At risk";
  }
}

export function FinancialHealthScore({ data }: FinancialHealthScoreProps) {
  const healthResult = calculateFinancialHealthScore(data);

  if (healthResult.status === "unavailable") {
    return (
      <EmptyState
        icon={<Activity className="h-6 w-6" />}
        title="Financial health not assessed"
        description={healthResult.message}
        className="py-8"
      />
    );
  }

  const roundedScore = healthResult.score;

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
    {
      label: "Budget control",
      score: getBudgetScore(data),
      weight: 25,
      description:
        "How closely your actual spending matches your monthly budget.",
    },
    {
      label: "Savings progress",
      score: getSavingsScore(data),
      weight: 20,
      description: "Progress toward your savings goal targets.",
    },
    {
      label: "Debt repayment",
      score: getDebtScore(data),
      weight: 20,
      description: "Progress toward your debt repayment targets.",
    },
  ].filter(
    (factor): factor is ScoreFactor & { score: number } =>
      factor.score !== null,
  );

  const availableWeight = factors.reduce(
    (total, factor) => total + factor.weight,
    0,
  );

  return (
    <section
      data-testid="financial-health-score"
      className="rounded-2xl border bg-card p-5 md:p-6"
    >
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
              {getRiskLabel(healthResult.risk)}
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
                  {factor.score !== null ? Math.round(factor.score) : "N/A"}
                </p>

                <p className="text-xs text-muted-foreground">
                  {Math.round((factor.weight / availableWeight) * 100)}% of
                  score
                </p>
              </div>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all ${
                  factor.score !== null && factor.score >= 80
                    ? "bg-emerald-500"
                    : factor.score !== null && factor.score >= 60
                      ? "bg-amber-500"
                      : "bg-destructive"
                }`}
                style={{
                  width: `${factor.score !== null ? factor.score : 0}%`,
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

// "use client";

// import { EmptyState } from "@/components/shared/empty-state";
// import type { DashboardData } from "@/hooks/use-dashboard-data";
// import {
//   getBalanceSafetyScore,
//   getBudgetScore,
//   getCashFlowScore,
//   getDebtScore,
//   getSavingsScore,
// } from "@/lib/finance/health-score";
// import { formatAmount } from "@/utils";
// import { Activity } from "lucide-react";

// interface FinancialHealthScoreProps {
//   data: DashboardData;
// }

// interface ScoreFactor {
//   label: string;
//   score: number | null;
//   weight: number;
//   description: string;
// }

// function getScoreColor(score: number): string {
//   if (score >= 80) {
//     return "text-emerald-600";
//   }

//   if (score >= 60) {
//     return "text-amber-600";
//   }

//   return "text-destructive";
// }

// function getScoreLabel(score: number): string {
//   if (score >= 80) {
//     return "Strong";
//   }

//   if (score >= 60) {
//     return "Fair";
//   }

//   if (score >= 40) {
//     return "Needs attention";
//   }

//   return "At risk";
// }

// export function FinancialHealthScore({ data }: FinancialHealthScoreProps) {
//   const factors: ScoreFactor[] = [
//     {
//       label: "Cash flow",
//       score: getCashFlowScore(data),
//       weight: 20,
//       description: "How much of your income remains after recorded expenses.",
//     },
//     {
//       label: "Balance safety",
//       score: getBalanceSafetyScore(data),
//       weight: 15,
//       description:
//         "How well your available balance meets your minimum balance.",
//     },
//   ];

//   const budgetScore = getBudgetScore(data);

//   if (budgetScore !== null) {
//     factors.push({
//       label: "Budget control",
//       score: budgetScore,
//       weight: 25,
//       description:
//         "How closely your actual spending matches your monthly budget.",
//     });
//   }

//   const savingsScore = getSavingsScore(data);

//   if (savingsScore !== null) {
//     factors.push({
//       label: "Savings progress",
//       score: savingsScore,
//       weight: 20,
//       description: "Percentage of your savings goal targets achieved.",
//     });
//   }

//   const debtScore = getDebtScore(data);

//   if (debtScore !== null) {
//     factors.push({
//       label: "Debt repayment",
//       score: debtScore,
//       weight: 20,
//       description: "Percentage of your debt repayment goal targets achieved.",
//     });
//   }

//   const totalWeight = factors.reduce(
//     (total, factor) => total + factor.weight,
//     0,
//   );

//   const score =
//     totalWeight > 0
//       ? factors.reduce(
//           (total, factor) => total + (factor?.score ?? 0) * factor.weight,
//           0,
//         ) / totalWeight
//       : 0;

//   const roundedScore = Math.round(score);

//   const hasFinancialData =
//     data.income > 0 ||
//     data.expenses > 0 ||
//     data.totalBudget > 0 ||
//     data.savingsTarget > 0 ||
//     data.debtTarget > 0 ||
//     data.availableBalance !== 0 ||
//     (data.settings?.openingBalance ?? 0) > 0;

//   if (!hasFinancialData) {
//     return (
//       <EmptyState
//         icon={<Activity className="h-6 w-6" />}
//         title="No financial data yet"
//         description="Your financial health score will appear once you start recording financial activity or setting budgets and financial goals."
//         className="py-8"
//       />
//     );
//   }

//   return (
//     <section className="rounded-2xl border bg-card p-5 md:p-6">
//       <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
//         <div>
//           <h2 className="font-semibold">Financial health</h2>

//           <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
//             An indicative score based on your recorded cash flow, balance
//             safety, budget control, savings and debt progress.
//           </p>
//         </div>

//         <div className="flex items-center gap-4">
//           <div className="flex h-20 w-20 items-center justify-center rounded-full border-8 border-primary/10">
//             <span
//               className={`text-2xl font-bold ${getScoreColor(roundedScore)}`}
//             >
//               {roundedScore}
//             </span>
//           </div>

//           <div>
//             <p className={`font-semibold ${getScoreColor(roundedScore)}`}>
//               {getScoreLabel(roundedScore)}
//             </p>

//             <p className="text-xs text-muted-foreground">out of 100</p>
//           </div>
//         </div>
//       </div>

//       <div className="mt-8 space-y-5">
//         {factors?.map((factor) => (
//           <div key={factor.label}>
//             <div className="mb-2 flex items-start justify-between gap-4">
//               <div>
//                 <p className="text-sm font-medium">{factor.label}</p>

//                 <p className="mt-0.5 text-xs text-muted-foreground">
//                   {factor.description}
//                 </p>
//               </div>

//               <div className="shrink-0 text-right">
//                 <p className="text-sm font-semibold">
//                   {factor.score !== null ? Math.round(factor.score) : "N/A"}
//                 </p>

//                 <p className="text-xs text-muted-foreground">
//                   {factor.weight}%
//                 </p>
//               </div>
//             </div>

//             <div className="h-2 overflow-hidden rounded-full bg-muted">
//               <div
//                 className={`h-full rounded-full transition-all ${
//                   factor.score !== null && factor.score >= 80
//                     ? "bg-emerald-500"
//                     : factor.score !== null && factor.score >= 60
//                       ? "bg-amber-500"
//                       : "bg-destructive"
//                 }`}
//                 style={{
//                   width: `${factor.score !== null ? factor.score : 0}%`,
//                 }}
//               />
//             </div>
//           </div>
//         ))}
//       </div>

//       <div className="mt-6 grid gap-3 sm:grid-cols-2">
//         <div className="rounded-xl bg-muted/50 p-4">
//           <p className="text-xs text-muted-foreground">Available balance</p>

//           <p className="mt-1 font-semibold">
//             {formatAmount(data.availableBalance).abbreviated}
//           </p>
//         </div>

//         <div className="rounded-xl bg-muted/50 p-4">
//           <p className="text-xs text-muted-foreground">Minimum balance</p>

//           <p className="mt-1 font-semibold">
//             {formatAmount(data.settings?.minimumBalance ?? 0).abbreviated}
//           </p>
//         </div>
//       </div>
//     </section>
//   );
// }
