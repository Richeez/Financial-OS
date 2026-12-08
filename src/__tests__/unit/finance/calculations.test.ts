import { describe, expect, it } from "vitest";

import type { Transaction } from "@/lib/db/types/finance";

import {
    calculateAvailableBalance,
    calculateBudgetRemaining,
    calculateCategoryTotal,
    calculateExpenses,
    calculateGoalRemaining,
    calculateIncome,
    calculateProgress,
    calculateTotalBudget,
} from "@/lib/finance/calculations";

const createTransaction = (
  overrides: Partial<Transaction> & Pick<Transaction, "type" | "amount">,
): Transaction => ({
  description: "Test transaction",
  date: "2026-12-01",
  createdAt: "2026-12-01T10:00:00.000Z",
  ...overrides,
});

const transactions: Transaction[] = [
  createTransaction({
    type: "income",
    amount: 150000,
    description: "Salary",
  }),
  createTransaction({
    type: "income",
    amount: 50000,
    description: "Freelance",
  }),
  createTransaction({
    type: "expense",
    amount: 18000,
    category: "food",
    description: "Groceries",
  }),
  createTransaction({
    type: "expense",
    amount: 10000,
    category: "data",
    description: "Internet",
  }),
  createTransaction({
    type: "expense",
    amount: 26000,
    category: "transport",
    description: "Transport",
  }),
  createTransaction({
    type: "expense",
    amount: 5000,
    category: "food",
    description: "Lunch",
  }),
];

describe("calculateIncome", () => {
  it("calculates total income", () => {
    expect(calculateIncome(transactions)).toBe(200000);
  });

  it("returns zero when there are no transactions", () => {
    expect(calculateIncome([])).toBe(0);
  });

  it("returns zero when there are no income transactions", () => {
    expect(
      calculateIncome(
        transactions.filter((transaction) => transaction.type === "expense"),
      ),
    ).toBe(0);
  });

  it("does not include expenses in the income total", () => {
    expect(
      calculateIncome([
        createTransaction({ type: "income", amount: 1000 }),
        createTransaction({ type: "expense", amount: 500 }),
      ]),
    ).toBe(1000);
  });
});

describe("calculateExpenses", () => {
  it("calculates total expenses", () => {
    expect(calculateExpenses(transactions)).toBe(59000);
  });

  it("returns zero when there are no transactions", () => {
    expect(calculateExpenses([])).toBe(0);
  });

  it("returns zero when there are no expense transactions", () => {
    expect(
      calculateExpenses(
        transactions.filter((transaction) => transaction.type === "income"),
      ),
    ).toBe(0);
  });

  it("does not include income in the expense total", () => {
    expect(
      calculateExpenses([
        createTransaction({ type: "income", amount: 1000 }),
        createTransaction({ type: "expense", amount: 500 }),
      ]),
    ).toBe(500);
  });
});

describe("calculateCategoryTotal", () => {
  it("calculates expenses for a specific category", () => {
    expect(calculateCategoryTotal(transactions, "food")).toBe(23000);
  });

  it("does not include transactions from other categories", () => {
    expect(calculateCategoryTotal(transactions, "data")).toBe(10000);
  });

  it("does not include income transactions with the same category", () => {
    const data = [
      createTransaction({
        type: "income",
        amount: 50000,
        category: "food",
      }),
      createTransaction({
        type: "expense",
        amount: 10000,
        category: "food",
      }),
    ];

    expect(calculateCategoryTotal(data, "food")).toBe(10000);
  });

  it("returns zero when the category has no expenses", () => {
    expect(calculateCategoryTotal(transactions, "investment")).toBe(0);
  });

  it("returns zero for an empty transaction list", () => {
    expect(calculateCategoryTotal([], "food")).toBe(0);
  });
});

describe("calculateAvailableBalance", () => {
  it("calculates income minus expenses", () => {
    expect(calculateAvailableBalance(transactions)).toBe(141000);
  });

  it("returns zero when income and expenses are equal", () => {
    const data = [
      createTransaction({ type: "income", amount: 50000 }),
      createTransaction({ type: "expense", amount: 50000 }),
    ];

    expect(calculateAvailableBalance(data)).toBe(0);
  });

  it("returns a negative balance when expenses exceed income", () => {
    const data = [
      createTransaction({ type: "income", amount: 20000 }),
      createTransaction({ type: "expense", amount: 30000 }),
    ];

    expect(calculateAvailableBalance(data)).toBe(-10000);
  });

  it("returns zero for an empty transaction list", () => {
    expect(calculateAvailableBalance([])).toBe(0);
  });
});

describe("calculateProgress", () => {
  it("calculates goal progress as a percentage", () => {
    expect(calculateProgress(250, 1000)).toBe(25);
  });

  it("returns 100 when the target is reached", () => {
    expect(calculateProgress(1000, 1000)).toBe(100);
  });

  it("caps progress at 100 when the target is exceeded", () => {
    expect(calculateProgress(1500, 1000)).toBe(100);
  });

  it("returns zero when the target is zero", () => {
    expect(calculateProgress(500, 0)).toBe(0);
  });

  it("returns zero when the target is negative", () => {
    expect(calculateProgress(500, -100)).toBe(0);
  });

  it("returns zero when current progress is zero", () => {
    expect(calculateProgress(0, 1000)).toBe(0);
  });

  it("does not return negative progress", () => {
    expect(calculateProgress(-100, 1000)).toBe(0);
  });
});

describe("calculateTotalBudget", () => {
  it("calculates the sum of all budget categories", () => {
    expect(
      calculateTotalBudget({
        food: 18000,
        transport: 26000,
        data: 10000,
        family: 23000,
        miscellaneous: 15000,
      }),
    ).toBe(92000);
  });

  it("returns zero when every budget category is zero", () => {
    expect(
      calculateTotalBudget({
        food: 0,
        transport: 0,
        data: 0,
        family: 0,
        miscellaneous: 0,
      }),
    ).toBe(0);
  });

  it("handles a single funded category", () => {
    expect(
      calculateTotalBudget({
        food: 0,
        transport: 0,
        data: 10000,
        family: 0,
        miscellaneous: 0,
      }),
    ).toBe(10000);
  });
});

describe("calculateBudgetRemaining", () => {
  it("calculates the remaining budget", () => {
    expect(calculateBudgetRemaining(50000, 20000)).toBe(30000);
  });

  it("returns zero when the budget is fully spent", () => {
    expect(calculateBudgetRemaining(50000, 50000)).toBe(0);
  });

  it("returns a negative value when spending exceeds the budget", () => {
    expect(calculateBudgetRemaining(50000, 60000)).toBe(-10000);
  });

  it("handles a zero budget", () => {
    expect(calculateBudgetRemaining(0, 10000)).toBe(-10000);
  });
});

describe("calculateGoalRemaining", () => {
  it("calculates the remaining amount to reach a goal", () => {
    expect(calculateGoalRemaining(25000, 100000)).toBe(75000);
  });

  it("returns zero when the target is reached", () => {
    expect(calculateGoalRemaining(100000, 100000)).toBe(0);
  });

  it("returns zero when the target is exceeded", () => {
    expect(calculateGoalRemaining(120000, 100000)).toBe(0);
  });

  it("returns the full target when current progress is zero", () => {
    expect(calculateGoalRemaining(0, 100000)).toBe(100000);
  });

  it("handles a zero target", () => {
    expect(calculateGoalRemaining(0, 0)).toBe(0);
  });
});
