import type { Budget, Transaction } from "@/lib/db/types/finance";

export type BudgetCategory =
  | "food"
  | "transport"
  | "data"
  | "family"
  | "miscellaneous";

export type BudgetPacingStatus =
  | "unavailable"
  | "under_pace"
  | "on_track"
  | "over_pace"
  | "over_budget";

export interface BudgetCategoryPacing {
  category: BudgetCategory;
  budget: number;
  actual: number;
  expected: number | null;
  remaining: number;
  variance: number | null;
  weeksPerMonth: number | null;
  elapsedWeeks: number | null;
  weeklyTarget: number | null;
  dailyAllowance: number | null;
  weeklyAllowance: number | null;
  pacingAvailable: boolean;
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
  totalExpected: number | null;
  totalRemaining: number;
  totalVariance: number | null;
  dailyAllowance: number | null;
  weeklyAllowance: number | null;
  pacingAvailable: boolean;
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
  expected: number | null,
  budget: number,
): BudgetPacingStatus {
  // Exceeding the allocation is a factual budget issue,
  // regardless of whether a spending pattern is configured.
  if (actual > budget) return "over_budget";

  if (expected === null) return "unavailable";

  if (actual > expected) return "over_pace";
  if (actual < expected) return "under_pace";

  return "on_track";
}

function getCategoryWeeksPerMonth(
  budget: Budget | undefined,
  category: BudgetCategory,
): number | null {
  const breakdown = budget?.breakdowns?.[category];

  // A fixed allocation is a limit, not a spending schedule.
  if (breakdown?.method !== "formula") {
    return null;
  }

  const frequency = breakdown.frequency;

  if (frequency === undefined) {
    return null;
  }

  if (!Number.isFinite(frequency) || frequency <= 0) {
    throw new Error(`Invalid pacing frequency for ${category}.`);
  }

  return frequency;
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
    const pacingAvailable = weeksPerMonth !== null;

    const categoryElapsedWeeks = pacingAvailable ? elapsedWeeks : null;

    const weeklyTarget = pacingAvailable
      ? categoryBudget / weeksPerMonth
      : null;

    const expected =
      weeklyTarget === null || categoryElapsedWeeks === null
        ? null
        : Math.min(categoryBudget, weeklyTarget * categoryElapsedWeeks);

    const remaining = categoryBudget - actual;

    const weeklyAllowance =
      pacingAvailable && remainingWeeks > 0
        ? Math.max(remaining, 0) / remainingWeeks
        : null;

    const dailyAllowance =
      pacingAvailable && remainingDays > 0
        ? Math.max(remaining, 0) / remainingDays
        : null;

    return {
      category,
      budget: categoryBudget,
      actual,
      expected,
      remaining,
      variance: expected === null ? null : actual - expected,
      weeksPerMonth,
      elapsedWeeks: categoryElapsedWeeks,
      weeklyTarget,
      dailyAllowance,
      weeklyAllowance,
      pacingAvailable,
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

  if (!Number.isFinite(totalBudget) || !Number.isFinite(totalActual)) {
    throw new Error("Budget totals are too large.");
  }

  const budgetedCategories = categories.filter((item) => item.budget > 0);

  // Overall pacing is only meaningful when every budgeted category
  // has a formula-based spending pattern.
  const pacingAvailable =
    budgetedCategories.length > 0 &&
    budgetedCategories.every((item) => item.pacingAvailable);

  const totalExpected = pacingAvailable
    ? categories.reduce((total, item) => total + (item.expected ?? 0), 0)
    : null;

  const totalRemaining = totalBudget - totalActual;

  const totalVariance =
    totalExpected === null ? null : totalActual - totalExpected;

  const weeklyAllowance = pacingAvailable
    ? categories.reduce((total, item) => total + (item.weeklyAllowance ?? 0), 0)
    : null;

  const dailyAllowance = pacingAvailable
    ? categories.reduce((total, item) => total + (item.dailyAllowance ?? 0), 0)
    : null;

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
    totalVariance,
    dailyAllowance,
    weeklyAllowance,
    pacingAvailable,
    categories,
  };
}
