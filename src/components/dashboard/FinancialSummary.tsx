"use client";

import {
  calculateAvailableBalance,
  calculateExpenses,
  calculateIncome,
} from "@/lib/finance/calculations";

import { useTransactions } from "@/hooks/use-transactions";
import { formatAmount } from "@/utils";

export function FinancialSummary() {
  const transactions = useTransactions();

  const income = calculateIncome(transactions);

  const expenses = calculateExpenses(transactions);

  const balance = calculateAvailableBalance(transactions);

  const cards = [
    {
      label: "Income",
      value: income,
      description: "Money received",
    },
    {
      label: "Expenses",
      value: expenses,
      description: "Money spent",
    },
    {
      label: "Available",
      value: balance,
      description: "Current net balance",
    },
  ];

  function formatCurrency(amount: number) {
    return formatAmount(amount, "NGN", {
      abbreviationStartFrom: 1_000,
    }).abbreviated;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">{card.label}</p>

          <p className="mt-2 text-2xl font-bold tracking-tight">
            {formatCurrency(card.value)}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {card.description}
          </p>
        </div>
      ))}
    </div>
  );
}
