import type { DashboardData } from "@/hooks/use-dashboard-data";

export type FinancialHealthResult =
  | {
      status: "unavailable";
      score: null;
      message: string;
    }
  | {
      status: "available";
      score: number;
      risk: "low" | "moderate" | "high";
    };

type HealthComponent = {
  score: number | null;
  weight: number;
};

function assertFinite(value: number, field: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid financial health value: ${field}.`);
  }
}

function assertNonNegative(value: number, field: string): void {
  assertFinite(value, field);

  if (value < 0) {
    throw new Error(`${field} cannot be negative.`);
  }
}

function validateHealthData(data: DashboardData): void {
  assertNonNegative(data.income, "income");
  assertNonNegative(data.expenses, "expenses");
  assertFinite(data.cashFlow, "cashFlow");
  assertFinite(data.availableBalance, "availableBalance");

  assertNonNegative(data.settings?.minimumBalance ?? 0, "minimumBalance");

  assertNonNegative(data.totalBudget, "totalBudget");
  assertNonNegative(data.budgetUtilization, "budgetUtilization");

  assertNonNegative(data.savingsTarget, "savingsTarget");
  assertNonNegative(data.savingsCurrent, "savingsCurrent");

  assertNonNegative(data.debtTarget, "debtTarget");
  assertNonNegative(data.debtCurrent, "debtCurrent");

  assertFinite(data.settings?.openingBalance ?? 0, "openingBalance");
}

export function clampScore(value: number): number {
  assertFinite(value, "score");

  return Math.min(Math.max(value, 0), 100);
}

export function getCashFlowScore(data: DashboardData): number | null {
  if (data.income <= 0) return null;

  const ratio = data.cashFlow / data.income;

  if (ratio >= 0.3) return 100;
  if (ratio >= 0.2) return 90;
  if (ratio >= 0.1) return 80;
  if (ratio > 0) return 70;
  if (ratio === 0) return 50;

  return clampScore(50 + ratio * 100);
}

export function getBalanceSafetyScore(data: DashboardData): number {
  const minimumBalance = data.settings?.minimumBalance ?? 0;

  if (data.availableBalance < 0) return 0;

  if (minimumBalance <= 0) {
    return data.availableBalance > 0 ? 100 : 50;
  }

  if (data.availableBalance >= minimumBalance) return 100;

  return clampScore((data.availableBalance / minimumBalance) * 100);
}

export function getBudgetScore(data: DashboardData): number | null {
  if (data.totalBudget <= 0) return null;

  const utilization = data.budgetUtilization;

  if (utilization <= 80) return 100;

  if (utilization <= 100) {
    return clampScore(100 - (utilization - 80) * 1.5);
  }

  if (utilization <= 120) {
    return clampScore(70 - (utilization - 100) * 2);
  }

  return clampScore(30 - (utilization - 120) * 0.75);
}

export function getSavingsScore(data: DashboardData): number | null {
  if (data.savingsTarget <= 0) return null;

  if (data.savingsCurrent >= data.savingsTarget) return 100;

  return clampScore((data.savingsCurrent / data.savingsTarget) * 100);
}

export function getDebtScore(data: DashboardData): number | null {
  if (data.debtTarget <= 0) return null;

  if (data.debtCurrent >= data.debtTarget) return 100;

  return clampScore((data.debtCurrent / data.debtTarget) * 100);
}

function hasFinancialData(data: DashboardData): boolean {
  return (
    data.income > 0 ||
    data.expenses > 0 ||
    data.totalBudget > 0 ||
    data.savingsTarget > 0 ||
    data.debtTarget > 0 ||
    data.availableBalance !== 0 ||
    (data.settings?.openingBalance ?? 0) !== 0
  );
}

function getRiskLevel(score: number): "low" | "moderate" | "high" {
  if (score >= 80) return "low";
  if (score >= 60) return "moderate";

  return "high";
}

export function calculateFinancialHealthScore(
  data: DashboardData,
): FinancialHealthResult {
  validateHealthData(data);

  if (!hasFinancialData(data)) {
    return {
      status: "unavailable",
      score: null,
      message:
        "Your financial health score will appear once you start recording financial activity or setting budgets and financial goals.",
    };
  }

  const components: HealthComponent[] = [
    { score: getCashFlowScore(data), weight: 20 },
    { score: getBalanceSafetyScore(data), weight: 15 },
    { score: getBudgetScore(data), weight: 25 },
    { score: getSavingsScore(data), weight: 20 },
    { score: getDebtScore(data), weight: 20 },
  ];

  const availableComponents = components.filter(
    (component): component is HealthComponent & { score: number } =>
      component.score !== null,
  );

  const availableWeight = availableComponents.reduce(
    (total, component) => total + component.weight,
    0,
  );

  if (availableWeight === 0) {
    return {
      status: "unavailable",
      score: null,
      message: "There isn't enough financial data to calculate your score yet.",
    };
  }

  const weightedScore = availableComponents.reduce(
    (total, component) => total + component.score * component.weight,
    0,
  );

  const score = Math.round(weightedScore / availableWeight);

  return {
    status: "available",
    score,
    risk: getRiskLevel(score),
  };
}
