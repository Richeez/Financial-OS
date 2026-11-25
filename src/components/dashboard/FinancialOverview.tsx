"use client";

import {
  calculateAvailableBalance,
  calculateExpenses,
  calculateIncome,
} from "@/lib/finance/calculations";

import { useTransactions } from "@/hooks/use-transactions";
import { formatAmount } from "@/utils";

export function FinancialOverview() {
  const transactions = useTransactions();

  const income = calculateIncome(transactions);

  const expenses = calculateExpenses(transactions);

  const balance = calculateAvailableBalance(transactions);

  function formatCurrency(amount: number) {
    return formatAmount(amount, "NGN", {
      abbreviationStartFrom: 1_000,
    }).abbreviated;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-xl border p-5">
        <p className="text-sm text-muted-foreground">Income</p>

        <p className="mt-2 text-2xl font-bold">{formatCurrency(income)}</p>
      </div>

      <div className="rounded-xl border p-5">
        <p className="text-sm text-muted-foreground">Expenses</p>

        <p className="mt-2 text-2xl font-bold">{formatCurrency(expenses)}</p>
      </div>

      <div className="rounded-xl border p-5">
        <p className="text-sm text-muted-foreground">Available</p>

        <p className="mt-2 text-2xl font-bold">{formatCurrency(balance)}</p>
      </div>
    </div>
  );
}
