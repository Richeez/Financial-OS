"use client";

import type { DashboardData } from "@/hooks/use-dashboard-data";
import { formatAmount } from "@/utils";

interface FinancialSummaryProps {
  data: DashboardData;
}

export function FinancialSummary({ data }: FinancialSummaryProps) {
  const cards = [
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
      label: "Available balance",
      value: formatAmount(data.availableBalance).abbreviated,
      description: "Opening balance + recorded cash flow",
      className: "",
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
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards?.map((card) => (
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

// "use client";

// import {
//   calculateAvailableBalance,
//   calculateExpenses,
//   calculateIncome,
// } from "@/lib/finance/calculations";

// import { useTransactions } from "@/hooks/use-transactions";
// import { formatAmount } from "@/utils";

// export function FinancialSummary() {
//   const transactions = useTransactions();

//   const income = calculateIncome(transactions);

//   const expenses = calculateExpenses(transactions);

//   const balance = calculateAvailableBalance(transactions);

//   const cards = [
//     {
//       label: "Income",
//       value: income,
//       description: "Money received",
//     },
//     {
//       label: "Expenses",
//       value: expenses,
//       description: "Money spent",
//     },
//     {
//       label: "Available",
//       value: balance,
//       description: "Current net balance",
//     },
//   ];

//   function formatCurrency(amount: number) {
//     return formatAmount(amount).abbreviated;
//   }

//   return (
//     <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
//       {cards?.map((card) => (
//         <div key={card.label} className="rounded-2xl border bg-card p-5">
//           <p className="text-sm text-muted-foreground">{card.label}</p>

//           <p className="mt-2 text-2xl font-bold tracking-tight">
//             {formatCurrency(card.value)}
//           </p>

//           <p className="mt-1 text-xs text-muted-foreground">
//             {card.description}
//           </p>
//         </div>
//       ))}
//     </div>
//   );
// }
