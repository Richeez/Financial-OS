"use client";

import { useLiveQuery } from "dexie-react-hooks";

import { db } from "@/lib/db";
import type {
    Budget,
    FinancialGoal,
    FinancialSettings,
    Transaction,
} from "@/lib/db/types/finance";
import {
    calculateExpenses,
    calculateIncome,
    calculateTotalBudget,
} from "@/lib/finance/calculations";

const BUDGET_CATEGORIES = [
  "food",
  "transport",
  "data",
  "family",
  "miscellaneous",
  "savings",
] as const;

export interface DashboardData {
  transactions: Transaction[];
  monthlyTransactions: Transaction[];
  budget: Budget | undefined;
  goals: FinancialGoal[];
  settings: FinancialSettings | undefined;
  income: number;
  expenses: number;
  cashFlow: number;
  availableBalance: number;
  totalBudget: number;
  budgetActual: number;
  budgetRemaining: number;
  budgetUtilization: number;
  goalTarget: number;
  goalCurrent: number;
  debtTarget: number;
  debtCurrent: number;
  savingsTarget: number;
  savingsCurrent: number;
}

function getMonthEnd(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(year, monthNumber, 0).getDate();

  return `${month}-${String(lastDay).padStart(2, "0")}`;
}

export function useDashboardData(month: string) {
  const data = useLiveQuery(async (): Promise<DashboardData> => {
    const [transactions, budget, goals, settings] = await Promise.all([
      db.transactions.orderBy("date").reverse().toArray(),
      db.budgets.where("month").equals(month).first(),
      db.goals.toArray(),
      db.settings.toCollection().first(),
    ]);

    const monthlyTransactions = transactions.filter((transaction) =>
      transaction.date.startsWith(month),
    );

    const monthEnd = getMonthEnd(month);

    // Calculate the balance at the end of the selected month.
    const transactionsUpToMonth = transactions.filter(
      (transaction) => transaction.date.slice(0, 10) <= monthEnd,
    );

    const income = calculateIncome(monthlyTransactions);
    const expenses = calculateExpenses(monthlyTransactions);

    const totalBudget = budget ? calculateTotalBudget(budget) : 0;

    // Only include categories covered by the current budget.
    const budgetActual = monthlyTransactions
      .filter(
        (transaction) =>
          transaction.type === "expense" &&
          transaction.category !== undefined &&
          BUDGET_CATEGORIES.includes(
            transaction.category as (typeof BUDGET_CATEGORIES)[number],
          ),
      )
      .reduce((total, transaction) => total + transaction.amount, 0);

    const goalTarget = goals.reduce(
      (total, goal) => total + goal.targetAmount,
      0,
    );

    const goalCurrent = goals.reduce(
      (total, goal) => total + goal.currentAmount,
      0,
    );

    const debtGoals = goals.filter((goal) => goal.type === "debt");
    const savingsGoals = goals.filter((goal) => goal.type === "savings");

    const debtTarget = debtGoals.reduce(
      (total, goal) => total + goal.targetAmount,
      0,
    );

    const debtCurrent = debtGoals.reduce(
      (total, goal) => total + goal.currentAmount,
      0,
    );

    const savingsTarget = savingsGoals.reduce(
      (total, goal) => total + goal.targetAmount,
      0,
    );

    const savingsCurrent = savingsGoals.reduce(
      (total, goal) => total + goal.currentAmount,
      0,
    );

    return {
      transactions,
      monthlyTransactions,
      budget,
      goals,
      settings,
      income,
      expenses,
      cashFlow: income - expenses,
      availableBalance:
        (settings?.openingBalance ?? 0) +
        calculateIncome(transactionsUpToMonth) -
        calculateExpenses(transactionsUpToMonth),
      totalBudget,
      budgetActual,
      budgetRemaining: totalBudget - budgetActual,
      budgetUtilization:
        totalBudget > 0 ? (budgetActual / totalBudget) * 100 : 0,
      goalTarget,
      goalCurrent,
      debtTarget,
      debtCurrent,
      savingsTarget,
      savingsCurrent,
    };
  }, [month]);

  return data;
}
