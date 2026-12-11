"use client";

import type { DashboardData } from "@/hooks/use-dashboard-data";
import { formatAmount } from "@/utils";

interface FinancialSummaryProps {
  data: DashboardData;
}

export function FinancialSummary({ data }: FinancialSummaryProps) {
  const cards = [
    {
      label: "Available balance",
      value: formatAmount(data.availableBalance).abbreviated,
      description: "Your accumulated financial balance",
      className: "",
    },
    {
      label: "Income",
      value: formatAmount(data.income).abbreviated,
      description: "Received this month",
      className: "text-emerald-600",
    },
    {
      label: "Expenses",
      value: formatAmount(data.expenses).abbreviated,
      description: "Spent this month",
      className: "text-rose-600",
    },
    {
      label: "Outstanding commitments",
      value: formatAmount(data.totalCommitments).abbreviated,
      description: `${data.outstandingCommitments.length} pending commitment${
        data.outstandingCommitments.length === 1 ? "" : "s"
      }`,
      className: data.totalCommitments > 0 ? "text-amber-600" : "",
    },
    {
      label: "Safe-to-spend",
      value: formatAmount(data.safeToSpend).abbreviated,
      description:
        data.safeToSpend < 0
          ? "Your commitments exceed your available balance"
          : "Available after outstanding commitments",
      className: data.safeToSpend < 0 ? "text-rose-600" : "text-emerald-600",
    },
    {
      label: "Budget utilization",
      value: data.totalBudget
        ? `${data.budgetUtilization.toFixed(1)}%`
        : "Not set",
      description: data.totalBudget
        ? `${formatAmount(data.budgetActual).abbreviated} spent of ${formatAmount(data.totalBudget).abbreviated}`
        : "Create a budget for this month",
      className: data.budgetUtilization > 100 ? "text-rose-600" : "",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">{card.label}</p>

          <p
            className={`mt-2 text-2xl font-bold tracking-tight ${card.className}`}
          >
            {card.value}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {card.description}
          </p>
        </div>
      ))}
    </div>
  );
}

// export function FinancialSummary({ data }: FinancialSummaryProps) {
//   const safeToSpend = data.availableBalance - data.budgetRemaining;

//   const cards = [
//     {
//       label: "Available balance",
//       value: formatAmount(data.availableBalance).abbreviated,
//       description: "Your accumulated financial balance",
//       className: "",
//     },
//     {
//       label: "Income",
//       value: formatAmount(data.income).abbreviated,
//       description: "Received this month",
//       className: "text-emerald-600",
//     },
//     {
//       label: "Expenses",
//       value: formatAmount(data.expenses).abbreviated,
//       description: "Spent this month",
//       className: "text-rose-600",
//     },
//     {
//       label: "Budget remaining",
//       value: formatAmount(data.budgetRemaining).abbreviated,
//       description: "Unspent amount in your monthly budget",
//       className: data.budgetRemaining < 0 ? "text-rose-600" : "",
//     },
//     {
//       label: "Safe-to-spend",
//       value: formatAmount(safeToSpend).abbreviated,
//       description:
//         safeToSpend < 0
//           ? "Your reserved budget exceeds your available balance"
//           : "Available balance after reserved budget",
//       className: safeToSpend < 0 ? "text-rose-600" : "text-emerald-600",
//     },
//   ];

//   return (
//     <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
//       {cards.map((card) => (
//         <div key={card.label} className="rounded-2xl border bg-card p-5">
//           <p className="text-sm text-muted-foreground">{card.label}</p>

//           <p
//             className={`mt-2 text-2xl font-bold tracking-tight ${card.className}`}
//           >
//             {card.value}
//           </p>

//           <p className="mt-1 text-xs text-muted-foreground">
//             {card.description}
//           </p>
//         </div>
//       ))}
//     </div>
//   );
// }

// export function FinancialSummary({ data }: FinancialSummaryProps) {
//   const cards = [
//     {
//       label: "Income",
//       value: formatAmount(data.income).abbreviated,
//       description: "Received this month",
//       className: "text-emerald-600",
//     },
//     {
//       label: "Expenses",
//       value: formatAmount(data.expenses).abbreviated,
//       description: "Spent this month",
//       className: "text-rose-600",
//     },
//     {
//       label: "Available balance",
//       value: formatAmount(data.availableBalance).abbreviated,
//       description: "Opening balance + recorded cash flow",
//       className: "",
//     },
//     {
//       label: "Budget utilization",
//       value: data.totalBudget
//         ? `${data.budgetUtilization.toFixed(1)}%`
//         : "Not set",
//       description: data.totalBudget
//         ? `${formatAmount(data.budgetActual).abbreviated} spent of ${formatAmount(data.totalBudget).abbreviated}`
//         : "Create a budget for this month",
//       className: data.budgetUtilization > 100 ? "text-rose-600" : "",
//     },
//   ];

//   return (
//     <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//       {cards?.map((card) => (
//         <div key={card.label} className="rounded-2xl border bg-card p-5">
//           <p className="text-sm text-muted-foreground">{card.label}</p>

//           <p
//             className={`mt-2 text-2xl font-bold tracking-tight ${card.className}`}
//           >
//             {card.value}
//           </p>

//           <p className="mt-1 text-xs text-muted-foreground">
//             {card.description}
//           </p>
//         </div>
//       ))}
//     </div>
//   );
// }
