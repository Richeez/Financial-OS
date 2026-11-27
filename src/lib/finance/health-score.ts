import type { DashboardData } from "@/hooks/use-dashboard-data";

export function clampScore(value: number): number {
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

  if (data.availableBalance < 0) {
    return 0;
  }

  if (minimumBalance <= 0) {
    return data.availableBalance > 0 ? 100 : 50;
  }

  return clampScore((data.availableBalance / minimumBalance) * 100);
}

export function getBudgetScore(data: DashboardData): number | null {
  if (!data.totalBudget) return null;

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

  return clampScore((data.savingsCurrent / data.savingsTarget) * 100);
}

export function getDebtScore(data: DashboardData): number | null {
  if (data.debtTarget <= 0) return null;

  return clampScore((data.debtCurrent / data.debtTarget) * 100);
}

export type HealthComponent = {
  score: number | null;
  weight: number;
};

export function calculateFinancialHealthScore(data: DashboardData): number {
  const components: HealthComponent[] = [
    {
      score: getCashFlowScore(data),
      weight: 20,
    },
    {
      score: getBalanceSafetyScore(data),
      weight: 15,
    },
    {
      score: getBudgetScore(data),
      weight: 25,
    },
    {
      score: getSavingsScore(data),
      weight: 20,
    },
    {
      score: getDebtScore(data),
      weight: 20,
    },
  ];

  const availableWeight = components.reduce(
    (total, component) =>
      component.score === null ? total : total + component.weight,
    0,
  );

  if (availableWeight === 0) return 0;

  const weightedScore = components.reduce(
    (total, component) =>
      component.score === null
        ? total
        : total + component.score * component.weight,
    0,
  );

  return Math.round(weightedScore / availableWeight);
}
