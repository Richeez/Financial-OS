import { describe, expect, it } from "vitest";

import type { DashboardData } from "@/hooks/use-dashboard-data";
import {
    calculateFinancialHealthScore,
    clampScore,
    getBalanceSafetyScore,
    getBudgetScore,
    getCashFlowScore,
    getDebtScore,
    getSavingsScore,
} from "@/lib/finance/health-score";

function createDashboardData(
  overrides: Partial<DashboardData> = {},
): DashboardData {
  return {
    transactions: [],
    monthlyTransactions: [],
    budget: undefined,
    goals: [],
    settings: undefined,
    commitments: [],
    outstandingCommitments: [],

    income: 100_000,
    expenses: 40_000,
    cashFlow: 60_000,
    availableBalance: 50_000,

    totalBudget: 100_000,
    budgetActual: 40_000,
    budgetRemaining: 60_000,
    budgetUtilization: 40,

    totalCommitments: 0,
    safeToSpend: 50_000,

    goalTarget: 0,
    goalCurrent: 0,
    debtTarget: 0,
    debtCurrent: 0,
    savingsTarget: 0,
    savingsCurrent: 0,

    budgetPacing: {} as DashboardData["budgetPacing"],
    budgetGuidance: [],

    ...overrides,
  };
}

function createMinimumBalanceSettings(minimumBalance: number) {
  return {
    minimumBalance,
    openingBalance: 0,
  } as NonNullable<DashboardData["settings"]>;
}

describe("clampScore", () => {
  it("returns scores within the 0–100 range unchanged", () => {
    expect(clampScore(50)).toBe(50);
    expect(clampScore(80)).toBe(80);
  });

  it("caps scores above 100", () => {
    expect(clampScore(120)).toBe(100);
  });

  it("prevents negative scores", () => {
    expect(clampScore(-20)).toBe(0);
  });

  it("rejects non-finite values", () => {
    expect(() => clampScore(Number.NaN)).toThrow();
    expect(() => clampScore(Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe("getCashFlowScore", () => {
  it("returns null when there is no income", () => {
    const data = createDashboardData({
      income: 0,
      cashFlow: 0,
    });

    expect(getCashFlowScore(data)).toBeNull();
  });

  it.each([
    { cashFlow: 30, expected: 100 },
    { cashFlow: 20, expected: 90 },
    { cashFlow: 10, expected: 80 },
    { cashFlow: 5, expected: 70 },
    { cashFlow: 0, expected: 50 },
  ])(
    "scores cash flow of $cashFlow as $expected when income is 100",
    ({ cashFlow, expected }) => {
      const data = createDashboardData({
        income: 100,
        cashFlow,
      });

      expect(getCashFlowScore(data)).toBe(expected);
    },
  );

  it("reduces the score when expenses exceed income", () => {
    const data = createDashboardData({
      income: 100,
      cashFlow: -20,
    });

    expect(getCashFlowScore(data)).toBe(30);
  });
});

describe("getBalanceSafetyScore", () => {
  it("returns zero when available balance is negative", () => {
    const data = createDashboardData({
      availableBalance: -1,
    });

    expect(getBalanceSafetyScore(data)).toBe(0);
  });

  it("returns 100 when there is a positive balance and no minimum is set", () => {
    const data = createDashboardData({
      availableBalance: 10_000,
    });

    expect(getBalanceSafetyScore(data)).toBe(100);
  });

  it("returns 50 when both balance and minimum balance are zero", () => {
    const data = createDashboardData({
      availableBalance: 0,
      settings: createMinimumBalanceSettings(0),
    });

    expect(getBalanceSafetyScore(data)).toBe(50);
  });

  it("scores a balance below the minimum proportionally", () => {
    const data = createDashboardData({
      availableBalance: 2_500,
      settings: createMinimumBalanceSettings(5_000),
    });

    expect(getBalanceSafetyScore(data)).toBe(50);
  });

  it("returns 100 when the minimum balance is met", () => {
    const data = createDashboardData({
      availableBalance: 5_000,
      settings: createMinimumBalanceSettings(5_000),
    });

    expect(getBalanceSafetyScore(data)).toBe(100);
  });

  it("does not exceed 100 when the balance is above the minimum", () => {
    const data = createDashboardData({
      availableBalance: 10_000,
      settings: createMinimumBalanceSettings(5_000),
    });

    expect(getBalanceSafetyScore(data)).toBe(100);
  });
});

describe("getBudgetScore", () => {
  it("returns null when no budget is set", () => {
    const data = createDashboardData({
      totalBudget: 0,
      budgetUtilization: 0,
    });

    expect(getBudgetScore(data)).toBeNull();
  });

  it.each([
    { utilization: 0, expected: 100 },
    { utilization: 80, expected: 100 },
    { utilization: 90, expected: 85 },
    { utilization: 100, expected: 70 },
    { utilization: 110, expected: 50 },
    { utilization: 120, expected: 30 },
    { utilization: 130, expected: 22.5 },
    { utilization: 200, expected: 0 },
  ])(
    "scores budget utilization of $utilization% as $expected",
    ({ utilization, expected }) => {
      const data = createDashboardData({
        totalBudget: 100_000,
        budgetUtilization: utilization,
      });

      expect(getBudgetScore(data)).toBe(expected);
    },
  );
});

describe("getSavingsScore", () => {
  it("returns null when no savings target exists", () => {
    const data = createDashboardData({
      savingsTarget: 0,
      savingsCurrent: 0,
    });

    expect(getSavingsScore(data)).toBeNull();
  });

  it("calculates partial savings progress", () => {
    const data = createDashboardData({
      savingsTarget: 100_000,
      savingsCurrent: 50_000,
    });

    expect(getSavingsScore(data)).toBe(50);
  });

  it("returns 100 when the savings target is achieved", () => {
    const data = createDashboardData({
      savingsTarget: 100_000,
      savingsCurrent: 100_000,
    });

    expect(getSavingsScore(data)).toBe(100);
  });

  it("caps savings progress at 100", () => {
    const data = createDashboardData({
      savingsTarget: 100_000,
      savingsCurrent: 150_000,
    });

    expect(getSavingsScore(data)).toBe(100);
  });
});

describe("getDebtScore", () => {
  it("returns null when no debt target exists", () => {
    const data = createDashboardData({
      debtTarget: 0,
      debtCurrent: 0,
    });

    expect(getDebtScore(data)).toBeNull();
  });

  it("calculates partial debt repayment progress", () => {
    const data = createDashboardData({
      debtTarget: 100_000,
      debtCurrent: 50_000,
    });

    expect(getDebtScore(data)).toBe(50);
  });

  it("returns 100 when the repayment target is achieved", () => {
    const data = createDashboardData({
      debtTarget: 100_000,
      debtCurrent: 100_000,
    });

    expect(getDebtScore(data)).toBe(100);
  });

  it("caps debt repayment progress at 100", () => {
    const data = createDashboardData({
      debtTarget: 100_000,
      debtCurrent: 150_000,
    });

    expect(getDebtScore(data)).toBe(100);
  });
});

describe("calculateFinancialHealthScore", () => {
  it("returns unavailable when no financial data exists", () => {
    const data = createDashboardData({
      income: 0,
      expenses: 0,
      cashFlow: 0,
      availableBalance: 0,
      totalBudget: 0,
      budgetUtilization: 0,
      savingsTarget: 0,
      debtTarget: 0,
    });

    expect(calculateFinancialHealthScore(data)).toMatchObject({
      status: "unavailable",
      score: null,
    });
  });

  it("calculates a score using all five available factors", () => {
    const data = createDashboardData({
      income: 100,
      cashFlow: 30,
      availableBalance: 5_000,
      settings: createMinimumBalanceSettings(5_000),
      totalBudget: 100,
      budgetUtilization: 80,
      savingsTarget: 100,
      savingsCurrent: 80,
      debtTarget: 100,
      debtCurrent: 60,
    });

    // Cash flow: 100 × 20
    // Balance:   100 × 15
    // Budget:    100 × 25
    // Savings:    80 × 20
    // Debt:       60 × 20
    // Total: 8,800 / 100 = 88
    expect(calculateFinancialHealthScore(data)).toEqual({
      status: "available",
      score: 88,
      risk: "low",
    });
  });

  it("normalizes weights when savings and debt factors are unavailable", () => {
    const data = createDashboardData({
      income: 100,
      cashFlow: 0,
      availableBalance: 5_000,
      settings: createMinimumBalanceSettings(5_000),
      totalBudget: 100,
      budgetUtilization: 80,
      savingsTarget: 0,
      debtTarget: 0,
    });

    // (50 × 20 + 100 × 15 + 100 × 25) / 60 = 83.33
    expect(calculateFinancialHealthScore(data)).toEqual({
      status: "available",
      score: 83,
      risk: "low",
    });
  });

  it.each([
    { balance: 59, expectedScore: 59, risk: "high" },
    { balance: 60, expectedScore: 60, risk: "moderate" },
    { balance: 79, expectedScore: 79, risk: "moderate" },
    { balance: 80, expectedScore: 80, risk: "low" },
  ] as const)(
    "classifies a score of $expectedScore correctly",
    ({ balance, expectedScore, risk }) => {
      const data = createDashboardData({
        income: 0,
        expenses: 0,
        cashFlow: 0,
        availableBalance: balance,
        settings: createMinimumBalanceSettings(100),
        totalBudget: 0,
        budgetUtilization: 0,
        savingsTarget: 0,
        debtTarget: 0,
      });

      expect(calculateFinancialHealthScore(data)).toEqual({
        status: "available",
        score: expectedScore,
        risk,
      });
    },
  );

  it("rejects NaN income", () => {
    const data = createDashboardData({
      income: Number.NaN,
    });

    expect(() => calculateFinancialHealthScore(data)).toThrow(
      "Invalid financial health value: income.",
    );
  });

  it("rejects negative expenses", () => {
    const data = createDashboardData({
      expenses: -100,
    });

    expect(() => calculateFinancialHealthScore(data)).toThrow(
      "expenses cannot be negative.",
    );
  });

  it("rejects infinite budget utilization", () => {
    const data = createDashboardData({
      budgetUtilization: Number.POSITIVE_INFINITY,
    });

    expect(() => calculateFinancialHealthScore(data)).toThrow(
      "Invalid financial health value: budgetUtilization.",
    );
  });

  it("rejects negative savings targets", () => {
    const data = createDashboardData({
      savingsTarget: -100,
    });

    expect(() => calculateFinancialHealthScore(data)).toThrow(
      "savingsTarget cannot be negative.",
    );
  });

  it("rejects negative debt repayment progress", () => {
    const data = createDashboardData({
      debtCurrent: -100,
    });

    expect(() => calculateFinancialHealthScore(data)).toThrow(
      "debtCurrent cannot be negative.",
    );
  });
});
