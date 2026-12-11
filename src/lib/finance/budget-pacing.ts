import type { Budget, Transaction } from "@/lib/db/types/finance";
import { AVERAGE_WEEKS_PER_MONTH } from "./budget-breakdown";

export type BudgetCategory =
  | "food"
  | "transport"
  | "data"
  | "family"
  | "miscellaneous";

export type BudgetPacingStatus =
  | "under_pace"
  | "on_track"
  | "over_pace"
  | "over_budget";

export interface BudgetCategoryPacing {
  category: BudgetCategory;
  budget: number;
  actual: number;
  expected: number;
  remaining: number;
  variance: number;
  weeksPerMonth: number;
  weeklyTarget: number;
  dailyAllowance: number;
  weeklyAllowance: number;
  status: BudgetPacingStatus;
}

export interface BudgetPacingResult {
  month: string;
  asOfDate: string;
  daysInMonth: number;
  elapsedDays: number;
  remainingDays: number;
  elapsedWeeks: number;
  remainingWeeks: number;
  totalBudget: number;
  totalActual: number;
  totalExpected: number;
  totalRemaining: number;
  totalVariance: number;
  dailyAllowance: number;
  weeklyAllowance: number;
  categories: BudgetCategoryPacing[];
}

const CATEGORIES: BudgetCategory[] = [
  "food",
  "transport",
  "data",
  "family",
  "miscellaneous",
];

function getDaysInMonth(month: string): number {
  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}

function getElapsedDays(
  month: string,
  asOfDate: string,
  daysInMonth: number,
): number {
  const monthStart = `${month}-01`;
  const monthEnd = `${month}-${String(daysInMonth).padStart(2, "0")}`;

  if (asOfDate < monthStart) return 0;
  if (asOfDate > monthEnd) return daysInMonth;

  return Number(asOfDate.slice(8, 10));
}

function getPacingStatus(
  actual: number,
  expected: number,
  budget: number,
): BudgetPacingStatus {
  if (actual > budget) return "over_budget";
  if (actual > expected) return "over_pace";
  if (actual < expected) return "under_pace";

  return "on_track";
}

function getCategoryWeeksPerMonth(
  budget: Budget | undefined,
  category: BudgetCategory,
): number {
  const breakdown = budget?.breakdowns?.[category];

  if (breakdown?.method === "formula" && breakdown.frequency !== undefined) {
    if (!Number.isFinite(breakdown.frequency) || breakdown.frequency <= 0) {
      throw new Error(`Invalid pacing frequency for ${category}.`);
    }

    return breakdown.frequency;
  }

  return AVERAGE_WEEKS_PER_MONTH;
}

function sumCategoryExpenses(
  transactions: Transaction[],
  category: BudgetCategory,
  month: string,
  cutoffDate: string,
): number {
  return transactions
    .filter((transaction) => {
      const transactionDate = transaction.date.slice(0, 10);

      return (
        transaction.type === "expense" &&
        transaction.category === category &&
        transactionDate >= `${month}-01` &&
        transactionDate <= cutoffDate
      );
    })
    .reduce((total, transaction) => {
      if (!Number.isFinite(transaction.amount) || transaction.amount < 0) {
        throw new Error(`Invalid transaction amount for ${category}.`);
      }

      const nextTotal = total + transaction.amount;

      if (!Number.isFinite(nextTotal)) {
        throw new Error(`Total expenses are too large for ${category}.`);
      }

      return nextTotal;
    }, 0);
}

export function calculateBudgetPacing({
  month,
  budget,
  transactions,
  asOfDate,
}: {
  month: string;
  budget?: Budget;
  transactions: Transaction[];
  asOfDate: string;
}): BudgetPacingResult {
  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new Error("Invalid budget month.");
  }

  const [year, monthNumber] = month.split("-").map(Number);

  if (monthNumber < 1 || monthNumber > 12 || year < 1) {
    throw new Error("Invalid budget month.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOfDate)) {
    throw new Error("Invalid as-of date.");
  }

  const parsedDate = new Date(`${asOfDate}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== asOfDate
  ) {
    throw new Error("Invalid as-of date.");
  }

  const daysInMonth = getDaysInMonth(month);
  const elapsedDays = getElapsedDays(month, asOfDate, daysInMonth);
  const remainingDays = daysInMonth - elapsedDays;

  const elapsedWeeks = elapsedDays / 7;
  const remainingWeeks = remainingDays / 7;

  const monthEnd = `${month}-${String(daysInMonth).padStart(2, "0")}`;
  const cutoffDate = asOfDate > monthEnd ? monthEnd : asOfDate;

  const categories: BudgetCategoryPacing[] = CATEGORIES.map((category) => {
    const categoryBudget = budget?.[category] ?? 0;

    if (!Number.isFinite(categoryBudget) || categoryBudget < 0) {
      throw new Error(`Invalid budget amount for ${category}.`);
    }

    const actual = sumCategoryExpenses(
      transactions,
      category,
      month,
      cutoffDate,
    );

    const weeksPerMonth = getCategoryWeeksPerMonth(budget, category);
    const weeklyTarget = categoryBudget / weeksPerMonth;

    const expected = Math.min(categoryBudget, weeklyTarget * elapsedWeeks);

    const remaining = categoryBudget - actual;

    const weeklyAllowance =
      remainingWeeks > 0 ? Math.max(remaining, 0) / remainingWeeks : 0;

    return {
      category,
      budget: categoryBudget,
      actual,
      expected,
      remaining,
      variance: actual - expected,
      weeksPerMonth,
      weeklyTarget,
      dailyAllowance:
        remainingDays > 0 ? Math.max(remaining, 0) / remainingDays : 0,
      weeklyAllowance,
      status: getPacingStatus(actual, expected, categoryBudget),
    };
  });

  const totalBudget = categories.reduce(
    (total, item) => total + item.budget,
    0,
  );

  const totalActual = categories.reduce(
    (total, item) => total + item.actual,
    0,
  );

  const totalExpected = categories.reduce(
    (total, item) => total + item.expected,
    0,
  );

  const totalRemaining = totalBudget - totalActual;

  const weeklyAllowance =
    remainingWeeks > 0 ? Math.max(totalRemaining, 0) / remainingWeeks : 0;

  return {
    month,
    asOfDate,
    daysInMonth,
    elapsedDays,
    remainingDays,
    elapsedWeeks,
    remainingWeeks,
    totalBudget,
    totalActual,
    totalExpected,
    totalRemaining,
    totalVariance: totalActual - totalExpected,
    dailyAllowance:
      remainingDays > 0 ? Math.max(totalRemaining, 0) / remainingDays : 0,
    weeklyAllowance,
    categories,
  };
}
