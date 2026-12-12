import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useDashboardData } from "@/hooks/use-dashboard-data";
import { db } from "@/lib/db";
import { payCommitment } from "@/lib/db/commitments";
import type {
  Budget,
  FinancialGoal,
  FinancialSettings,
  Transaction,
} from "@/lib/db/types/finance";
import { useDatabase } from "../db/helpers";

useDatabase();

const transactionFixtures: Transaction[] = [
  {
    id: 1,
    type: "income",
    amount: 50000,
    description: "Previous month income",
    date: "2026-11-15",
    createdAt: "2026-11-15T10:00:00.000Z",
  },
  {
    id: 2,
    type: "expense",
    category: "food",
    amount: 10000,
    description: "Previous month food",
    date: "2026-11-20",
    createdAt: "2026-11-20T10:00:00.000Z",
  },
  {
    id: 3,
    type: "income",
    amount: 20000,
    description: "December income",
    date: "2026-12-10",
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: 4,
    type: "expense",
    category: "food",
    amount: 5000,
    description: "December food",
    date: "2026-12-12",
    createdAt: "2026-12-12T10:00:00.000Z",
  },
  {
    id: 5,
    type: "expense",
    category: "debt",
    amount: 3000,
    description: "Debt repayment",
    date: "2026-12-15",
    createdAt: "2026-12-15T10:00:00.000Z",
  },
  {
    id: 6,
    type: "expense",
    category: "other",
    amount: 2000,
    description: "Other expense",
    date: "2026-12-18",
    createdAt: "2026-12-18T10:00:00.000Z",
  },
  {
    id: 7,
    type: "income",
    amount: 90000,
    description: "Future income",
    date: "2027-01-05",
    createdAt: "2027-01-05T10:00:00.000Z",
  },
];

const budgetFixture: Budget = {
  id: 1,
  month: "2026-12",
  food: 8000,
  transport: 4000,
  data: 2000,
  family: 3000,
  miscellaneous: 3000,
};

const goalFixtures: FinancialGoal[] = [
  {
    id: 1,
    name: "Debt repayment",
    type: "debt",
    targetAmount: 30000,
    currentAmount: 10000,
    createdAt: "2026-10-01T10:00:00.000Z",
  },
  {
    id: 2,
    name: "Emergency savings",
    type: "savings",
    targetAmount: 50000,
    currentAmount: 20000,
    createdAt: "2026-10-02T10:00:00.000Z",
  },
  {
    id: 3,
    name: "Laptop",
    type: "purchase",
    targetAmount: 100000,
    currentAmount: 25000,
    createdAt: "2026-10-03T10:00:00.000Z",
  },
];

const settingsFixture: FinancialSettings = {
  id: 1,
  monthlyIncome: 150000,
  tithePercentage: 10,
  minimumBalance: 5000,
  openingBalance: 10000,
};

describe("useDashboardData", () => {
  it("returns empty dashboard data when the database is empty", async () => {
    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current).toBeDefined();
    });

    expect(result.current).toMatchObject({
      transactions: [],
      monthlyTransactions: [],
      budget: undefined,
      goals: [],
      settings: undefined,
      income: 0,
      expenses: 0,
      cashFlow: 0,
      availableBalance: 0,
      totalBudget: 0,
      budgetActual: 0,
      budgetRemaining: 0,
      budgetUtilization: 0,
      goalTarget: 0,
      goalCurrent: 0,
      debtTarget: 0,
      debtCurrent: 0,
      savingsTarget: 0,
      savingsCurrent: 0,
    });
  });

  it("calculates monthly income, expenses and cash flow", async () => {
    await db.transactions.bulkAdd(transactionFixtures);

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.income).toBe(20000);
    });

    expect(result.current?.expenses).toBe(10000);
    expect(result.current?.cashFlow).toBe(10000);
    expect(result.current?.monthlyTransactions).toHaveLength(4);
  });

  it("calculates available balance using transactions up to the selected month end", async () => {
    await db.transactions.bulkAdd(transactionFixtures);
    await db.settings.add(settingsFixture);

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.availableBalance).toBe(60000);
    });
  });

  it("calculates budget totals and utilization using budget categories only", async () => {
    await db.transactions.bulkAdd(transactionFixtures);
    await db.budgets.add(budgetFixture);

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.budget).toBeDefined();
    });

    expect(result.current).toMatchObject({
      totalBudget: 20000,
      budgetActual: 5000,
      budgetRemaining: 15000,
      budgetUtilization: 25,
    });
  });

  it("calculates overall goal, debt and savings totals", async () => {
    await db.goals.bulkAdd(goalFixtures);

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.goalTarget).toBe(180000);
    });

    expect(result.current).toMatchObject({
      goalCurrent: 55000,
      debtTarget: 30000,
      debtCurrent: 10000,
      savingsTarget: 50000,
      savingsCurrent: 20000,
    });
  });

  it("returns all transactions ordered by date descending", async () => {
    await db.transactions.bulkAdd(transactionFixtures);

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.transactions).toHaveLength(7);
    });

    expect(
      result.current?.transactions.map((transaction) => transaction.id),
    ).toEqual([7, 6, 5, 4, 3, 2, 1]);
  });

  it("updates dashboard data when the selected month changes", async () => {
    await db.transactions.bulkAdd(transactionFixtures);

    await db.budgets.bulkAdd([
      budgetFixture,
      {
        id: 2,
        month: "2027-01",
        food: 5000,
        transport: 5000,
        data: 5000,
        family: 5000,
        miscellaneous: 5000,
      },
    ]);

    const { result, rerender } = renderHook(
      ({ month }) => useDashboardData(month),
      {
        initialProps: { month: "2026-12" },
      },
    );

    await waitFor(() => {
      expect(result.current?.income).toBe(20000);
    });

    expect(result.current?.budget?.month).toBe("2026-12");

    rerender({ month: "2027-01" });

    await waitFor(() => {
      expect(result.current?.income).toBe(90000);
    });

    expect(result.current?.monthlyTransactions).toHaveLength(1);
    expect(result.current?.budget?.month).toBe("2027-01");
    expect(result.current?.totalBudget).toBe(25000);
  });

  it("reacts to transaction changes in IndexedDB", async () => {
    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current).toBeDefined();
    });

    expect(result.current?.income).toBe(0);

    await db.transactions.add({
      id: 1,
      type: "income",
      amount: 25000,
      description: "New income",
      date: "2026-12-20",
      createdAt: "2026-12-20T10:00:00.000Z",
    });

    await waitFor(() => {
      expect(result.current?.income).toBe(25000);
    });
  });

  it("carries forward the previous month's balance and deducts current-month expenses", async () => {
    await db.transactions.bulkAdd([
      {
        id: 1,
        type: "income",
        amount: 3100,
        description: "Previous month remaining funds",
        date: "2026-11-25",
        createdAt: "2026-11-25T10:00:00.000Z",
      },
      {
        id: 2,
        type: "expense",
        category: "food",
        amount: 3000,
        description: "December expenses",
        date: "2026-12-05",
        createdAt: "2026-12-05T10:00:00.000Z",
      },
      {
        id: 3,
        type: "income",
        amount: 10000,
        description: "New December income",
        date: "2026-12-10",
        createdAt: "2026-12-10T10:00:00.000Z",
      },
    ]);

    await db.settings.add({
      ...settingsFixture,
      openingBalance: 0,
    });

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.availableBalance).toBe(10100);
    });

    expect(result.current?.income).toBe(10000);
    expect(result.current?.expenses).toBe(3000);
    expect(result.current?.cashFlow).toBe(7000);
  });

  it("subtracts outstanding commitments from available balance", async () => {
    await db.transactions.bulkAdd([
      {
        type: "income",
        amount: 50000,
        description: "Salary",
        date: "2026-12-01",
        createdAt: "2026-12-01T08:00:00.000Z",
      },
    ]);

    await db.commitments.bulkAdd([
      {
        title: "Electricity bill",
        amount: 10000,
        category: "bill",
        dueDate: "2026-12-15",
        status: "pending",
        createdAt: "2026-12-01T09:00:00.000Z",
      },
      {
        title: "Debt repayment",
        amount: 5000,
        category: "debt",
        dueDate: "2026-12-20",
        status: "pending",
        createdAt: "2026-12-01T09:30:00.000Z",
      },
      {
        title: "Already paid",
        amount: 3000,
        category: "bill",
        dueDate: "2026-12-10",
        status: "paid",
        createdAt: "2026-12-01T10:00:00.000Z",
      },
      {
        title: "Cancelled commitment",
        amount: 2000,
        category: "other",
        dueDate: "2026-12-12",
        status: "cancelled",
        createdAt: "2026-12-01T10:30:00.000Z",
      },
    ]);

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.availableBalance).toBe(50000);
      expect(result.current?.totalCommitments).toBe(15000);
      expect(result.current?.safeToSpend).toBe(35000);
    });
  });

  it("excludes commitments due after the selected month", async () => {
    await db.transactions.add({
      type: "income",
      amount: 50000,
      description: "Salary",
      date: "2026-12-01",
      createdAt: "2026-12-01T08:00:00.000Z",
    });

    await db.commitments.add({
      title: "January rent",
      amount: 20000,
      category: "bill",
      dueDate: "2027-01-05",
      status: "pending",
      createdAt: "2026-12-01T09:00:00.000Z",
    });

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.totalCommitments).toBe(0);
      expect(result.current?.safeToSpend).toBe(50000);
    });
  });

  it("updates safe-to-spend when a commitment is paid", async () => {
    await db.transactions.add({
      type: "income",
      amount: 50000,
      description: "Salary",
      date: "2026-12-01",
      createdAt: "2026-12-01T08:00:00.000Z",
    });

    const commitmentId = await db.commitments.add({
      title: "Electricity bill",
      amount: 10000,
      category: "bill",
      dueDate: "2026-12-15",
      status: "pending",
      createdAt: "2026-12-01T09:00:00.000Z",
    });

    const { result } = renderHook(() => useDashboardData("2026-12"));

    await waitFor(() => {
      expect(result.current?.safeToSpend).toBe(40000);
    });

    await payCommitment(commitmentId);

    await waitFor(() => {
      expect(result.current?.availableBalance).toBe(40000);
      expect(result.current?.totalCommitments).toBe(0);
      expect(result.current?.safeToSpend).toBe(40000);
    });
  });
});
