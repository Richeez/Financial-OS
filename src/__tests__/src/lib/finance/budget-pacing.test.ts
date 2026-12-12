import { describe, expect, it } from "vitest";

import type { Budget, Transaction } from "@/lib/db/types/finance";
import { calculateBudgetPacing } from "@/lib/finance/budget-pacing";

const budget: Budget = {
  month: "2026-12",
  food: 30000,
  transport: 26000,
  data: 10000,
  family: 20000,
  miscellaneous: 15000,
};

function createTransaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    type: "expense",
    amount: 1000,
    category: "food",
    description: "Test expense",
    date: "2026-12-05",
    createdAt: "2026-12-05T10:00:00.000Z",
    ...overrides,
  };
}

describe("calculateBudgetPacing", () => {
  it("calculates the number of days in the selected month", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions: [],
      asOfDate: "2026-12-08",
    });

    expect(result.daysInMonth).toBe(31);
    expect(result.elapsedDays).toBe(8);
    expect(result.remainingDays).toBe(23);
  });

  it("handles leap years correctly", () => {
    const result = calculateBudgetPacing({
      month: "2028-02",
      budget: { ...budget, month: "2028-02" },
      transactions: [],
      asOfDate: "2028-02-15",
    });

    expect(result.daysInMonth).toBe(29);
  });

  it("does not calculate expected spending without a formula breakdown", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions: [],
      asOfDate: "2026-12-15",
    });

    expect(result.pacingAvailable).toBe(false);
    expect(result.totalExpected).toBeNull();
    expect(result.totalVariance).toBeNull();

    for (const category of result.categories) {
      expect(category.pacingAvailable).toBe(false);
      expect(category.expected).toBeNull();
      expect(category.variance).toBeNull();
      expect(category.status).toBe("unavailable");
    }
  });

  it("counts only expenses in the selected category and month up to the date", () => {
    const transactions = [
      createTransaction({ amount: 5000 }),
      createTransaction({
        amount: 3000,
        date: "2026-12-10",
      }),
      createTransaction({
        amount: 2000,
        date: "2026-12-20",
      }),
      createTransaction({
        amount: 4000,
        date: "2026-12-05",
        type: "income",
      }),
      createTransaction({
        amount: 6000,
        date: "2026-11-30",
      }),
      createTransaction({
        amount: 7000,
        date: "2026-12-05",
        category: "transport",
      }),
    ];

    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions,
      asOfDate: "2026-12-10",
    });

    const food = result.categories.find((item) => item.category === "food");
    const transport = result.categories.find(
      (item) => item.category === "transport",
    );

    expect(food?.actual).toBe(8000);
    expect(transport?.actual).toBe(7000);
  });

  it("calculates remaining budget without assuming a daily allowance", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions: [createTransaction({ amount: 5000 })],
      asOfDate: "2026-12-11",
    });

    const food = result.categories.find((item) => item.category === "food");

    expect(food?.remaining).toBe(25000);
    expect(food?.dailyAllowance).toBeNull();
    expect(food?.weeklyAllowance).toBeNull();
  });

  it("does not identify under-pace spending without a formula breakdown", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions: [],
      asOfDate: "2026-12-15",
    });

    expect(result.categories[0].status).toBe("unavailable");
  });

  it("identifies spending above expected pace when a formula breakdown exists", () => {
    const budgetWithBreakdowns: Budget = {
      ...budget,
      breakdowns: {
        food: {
          method: "formula",
          unitCost: 2500,
          quantity: 4,
          frequency: 3,
        },
      },
    };

    const result = calculateBudgetPacing({
      month: "2026-12",
      budget: budgetWithBreakdowns,
      transactions: [createTransaction({ amount: 20000 })],
      asOfDate: "2026-12-10",
    });

    const food = result.categories.find((item) => item.category === "food");

    expect(food?.pacingAvailable).toBe(true);
    expect(food?.status).toBe("over_pace");
  });

  it("identifies spending above the category budget without a breakdown", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions: [createTransaction({ amount: 35000 })],
      asOfDate: "2026-12-10",
    });

    expect(result.categories[0].status).toBe("over_budget");
    expect(result.categories[0].pacingAvailable).toBe(false);
    expect(result.categories[0].expected).toBeNull();
  });

  it("calculates total budget, spending, and remaining balance without pacing", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions: [
        createTransaction({ amount: 5000 }),
        createTransaction({
          amount: 3000,
          category: "transport",
        }),
      ],
      asOfDate: "2026-12-10",
    });

    expect(result.totalBudget).toBe(101000);
    expect(result.totalActual).toBe(8000);
    expect(result.totalRemaining).toBe(93000);
    expect(result.totalExpected).toBeNull();
    expect(result.totalVariance).toBeNull();
  });

  it("returns zero amounts when no budget exists", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      transactions: [],
      asOfDate: "2026-12-10",
    });

    expect(result.totalBudget).toBe(0);
    expect(result.totalActual).toBe(0);
    expect(result.totalRemaining).toBe(0);
    expect(result.totalExpected).toBeNull();
    expect(result.pacingAvailable).toBe(false);
    expect(result.categories).toHaveLength(5);
  });

  it("does not count transactions after the selected month", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions: [
        createTransaction({
          amount: 5000,
          date: "2027-01-02",
        }),
      ],
      asOfDate: "2027-01-05",
    });

    expect(result.totalActual).toBe(0);
    expect(result.elapsedDays).toBe(31);
    expect(result.remainingDays).toBe(0);
  });

  it("does not calculate a daily allowance on the final day without pacing", () => {
    const result = calculateBudgetPacing({
      month: "2026-12",
      budget,
      transactions: [],
      asOfDate: "2026-12-31",
    });

    expect(result.remainingDays).toBe(0);
    expect(result.dailyAllowance).toBeNull();
  });

  it("rejects an invalid month", () => {
    expect(() =>
      calculateBudgetPacing({
        month: "2026-13",
        budget,
        transactions: [],
        asOfDate: "2026-12-10",
      }),
    ).toThrow("Invalid budget month.");
  });

  it("rejects an invalid date", () => {
    expect(() =>
      calculateBudgetPacing({
        month: "2026-12",
        budget,
        transactions: [],
        asOfDate: "2026-02-30",
      }),
    ).toThrow("Invalid as-of date.");
  });

  it("uses the saved formula frequency for a category's expected spending", () => {
    const budgetWithBreakdowns: Budget = {
      ...budget,
      breakdowns: {
        food: {
          method: "formula",
          unitCost: 2500,
          quantity: 4,
          frequency: 3,
        },
      },
    };

    const result = calculateBudgetPacing({
      month: "2026-12",
      budget: budgetWithBreakdowns,
      transactions: [],
      asOfDate: "2026-12-14",
    });

    const food = result.categories.find((item) => item.category === "food");

    expect(food?.pacingAvailable).toBe(true);
    expect(food?.expected).toBeCloseTo((30000 / 3) * 2);
    expect(food?.status).toBe("under_pace");
  });

  it("does not calculate pacing for fixed breakdowns", () => {
    const budgetWithBreakdowns: Budget = {
      ...budget,
      breakdowns: {
        food: {
          method: "fixed",
          amount: 30000,
        },
      },
    };

    const result = calculateBudgetPacing({
      month: "2026-12",
      budget: budgetWithBreakdowns,
      transactions: [],
      asOfDate: "2026-12-14",
    });

    const food = result.categories.find((item) => item.category === "food");

    expect(food?.pacingAvailable).toBe(false);
    expect(food?.expected).toBeNull();
    expect(food?.variance).toBeNull();
    expect(food?.status).toBe("unavailable");
  });

  it("does not calculate overall pacing when only one category has a formula breakdown", () => {
    const budgetWithBreakdowns: Budget = {
      ...budget,
      breakdowns: {
        food: {
          method: "formula",
          unitCost: 2500,
          quantity: 4,
          frequency: 3,
        },
      },
    };

    const result = calculateBudgetPacing({
      month: "2026-12",
      budget: budgetWithBreakdowns,
      transactions: [],
      asOfDate: "2026-12-14",
    });

    const food = result.categories.find((item) => item.category === "food");
    const transport = result.categories.find(
      (item) => item.category === "transport",
    );

    expect(food?.pacingAvailable).toBe(true);
    expect(food?.expected).not.toBeNull();

    expect(transport?.pacingAvailable).toBe(false);
    expect(transport?.expected).toBeNull();

    expect(result.pacingAvailable).toBe(false);
    expect(result.totalExpected).toBeNull();
    expect(result.totalVariance).toBeNull();
  });

  it("calculates overall pacing when every budgeted category has a formula breakdown", () => {
    const formulaBreakdown = {
      method: "formula" as const,
      unitCost: 2500,
      quantity: 4,
      frequency: 3,
    };

    const budgetWithBreakdowns: Budget = {
      ...budget,
      breakdowns: {
        food: formulaBreakdown,
        transport: formulaBreakdown,
        data: formulaBreakdown,
        family: formulaBreakdown,
        miscellaneous: formulaBreakdown,
      },
    };

    const result = calculateBudgetPacing({
      month: "2026-12",
      budget: budgetWithBreakdowns,
      transactions: [],
      asOfDate: "2026-12-14",
    });

    expect(result.pacingAvailable).toBe(true);
    expect(result.totalExpected).not.toBeNull();
    expect(result.totalVariance).not.toBeNull();
  });

  it("rejects an invalid saved formula frequency", () => {
    const budgetWithInvalidFrequency: Budget = {
      ...budget,
      breakdowns: {
        food: {
          method: "formula",
          unitCost: 2500,
          quantity: 3,
          frequency: 0,
        },
      },
    };

    expect(() =>
      calculateBudgetPacing({
        month: "2026-12",
        budget: budgetWithInvalidFrequency,
        transactions: [],
        asOfDate: "2026-12-14",
      }),
    ).toThrow("Invalid pacing frequency for food.");
  });

  it("uses the saved formula frequency without changing the monthly budget", () => {
    const budgetWithBreakdowns: Budget = {
      ...budget,
      breakdowns: {
        food: {
          method: "formula",
          unitCost: 2500,
          quantity: 4,
          frequency: 3,
        },
      },
    };

    const result = calculateBudgetPacing({
      month: "2026-12",
      budget: budgetWithBreakdowns,
      transactions: [],
      asOfDate: "2026-12-14",
    });

    const food = result.categories.find((item) => item.category === "food");

    expect(food?.budget).toBe(30000);
    expect(food?.expected).toBeCloseTo(20000);
    expect(food?.remaining).toBe(30000);
  });

  it("rejects invalid transaction amounts", () => {
    expect(() =>
      calculateBudgetPacing({
        month: "2026-12",
        budget,
        transactions: [createTransaction({ amount: Number.NaN })],
        asOfDate: "2026-12-10",
      }),
    ).toThrow("Invalid transaction amount for food.");
  });
});
