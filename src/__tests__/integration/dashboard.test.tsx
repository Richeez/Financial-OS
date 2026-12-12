import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import DashboardPage from "@/app/(dashboard)/page";
import type { DashboardData } from "@/hooks/use-dashboard-data";
import { useDashboardData } from "@/hooks/use-dashboard-data";

vi.mock("@/hooks/use-dashboard-data", () => ({
  useDashboardData: vi.fn(),
}));

vi.mock("@/utils", () => ({
  getCurrentMonth: () => "2026-12",
  formatMonth: (month: string) => `Formatted ${month}`,
}));

vi.mock("@/components/dashboard/FinancialSummary", () => ({
  FinancialSummary: ({ data }: { data: DashboardData }) => (
    <div data-testid="financial-summary">Income: {data.income}</div>
  ),
}));

vi.mock("@/components/dashboard/SpendingByCategory", () => ({
  SpendingByCategory: () => <div data-testid="spending-by-category" />,
}));

vi.mock("@/components/dashboard/MonthlyCashFlow", () => ({
  MonthlyCashFlow: ({ selectedMonth }: { selectedMonth: string }) => (
    <div data-testid="monthly-cash-flow">{selectedMonth}</div>
  ),
}));

vi.mock("@/components/dashboard/BudgetProgress", () => ({
  BudgetProgress: () => <div data-testid="budget-progress" />,
}));

vi.mock("@/components/dashboard/budget-performance", () => ({
  BudgetPerformance: ({
    pacing,
    guidance,
  }: {
    pacing: DashboardData["budgetPacing"];
    guidance: DashboardData["budgetGuidance"];
  }) => (
    <div
      data-testid="budget-performance"
      data-month={pacing.month}
      data-budget={pacing.totalBudget}
      data-actual={pacing.totalActual}
      data-guidance-count={guidance.length}
    />
  ),
}));

vi.mock("@/components/dashboard/UpcomingCommitments", () => ({
  UpcomingCommitments: () => <div data-testid="upcoming-commitments" />,
}));

vi.mock("@/components/dashboard/GoalProgress", () => ({
  GoalProgress: () => <div data-testid="goal-progress" />,
}));

vi.mock("@/components/dashboard/FinancialHealthScore", () => ({
  FinancialHealthScore: ({ data }: { data: DashboardData }) => (
    <div
      data-testid="financial-health-score"
      data-income={data.income}
      data-expenses={data.expenses}
      data-balance={data.availableBalance}
      data-budget={data.totalBudget}
    />
  ),
}));

vi.mock("@/components/dashboard/DashboardRecentTransactions", () => ({
  DashboardRecentTransactions: () => <div data-testid="recent-transactions" />,
}));

vi.mock("@/components/modals/TransactionModal", () => ({
  TransactionModal: ({
    open,
    onClose,
  }: {
    open: boolean;
    onClose: () => void;
  }) => (
    <div data-testid="transaction-modal" data-open={String(open)}>
      {open && (
        <button type="button" onClick={onClose}>
          Close modal
        </button>
      )}
    </div>
  ),
}));

const dashboardData: DashboardData = {
  transactions: [],
  monthlyTransactions: [],
  budget: undefined,
  goals: [],
  settings: undefined,
  commitments: [],
  outstandingCommitments: [],

  income: 50000,
  expenses: 20000,
  cashFlow: 30000,
  availableBalance: 80000,

  totalBudget: 25000,
  budgetActual: 10000,
  budgetRemaining: 15000,
  budgetUtilization: 40,

  goalTarget: 100000,
  goalCurrent: 30000,
  debtTarget: 30000,
  debtCurrent: 10000,
  savingsTarget: 50000,
  savingsCurrent: 20000,

  totalCommitments: 15000,
  safeToSpend: 65000,

  budgetPacing: {
    pacingAvailable: true,
    month: "2026-12",
    asOfDate: "2026-12-09",
    daysInMonth: 31,
    elapsedDays: 9,
    remainingDays: 22,
    elapsedWeeks: 9 / 7,
    remainingWeeks: 22 / 7,
    totalBudget: 25000,
    totalActual: 10000,
    totalExpected: 7258.06,
    totalRemaining: 15000,
    totalVariance: 2741.94,
    dailyAllowance: 681.82,
    weeklyAllowance: 4772.73,
    categories: [],
  },

  budgetGuidance: [],
};

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useDashboardData).mockReturnValue(undefined);
  });

  it("passes the selected month's budget pacing and guidance to BudgetPerformance", () => {
    vi.mocked(useDashboardData).mockReturnValue(dashboardData);

    render(<DashboardPage />);

    const budgetPerformance = screen.getByTestId("budget-performance");

    expect(budgetPerformance).toHaveAttribute("data-month", "2026-12");
    expect(budgetPerformance).toHaveAttribute("data-budget", "25000");
    expect(budgetPerformance).toHaveAttribute("data-actual", "10000");
    expect(budgetPerformance).toHaveAttribute("data-guidance-count", "0");
  });

  it("passes dashboard financial data to FinancialHealthScore", () => {
    vi.mocked(useDashboardData).mockReturnValue(dashboardData);

    render(<DashboardPage />);

    const healthScore = screen.getByTestId("financial-health-score");

    expect(healthScore).toHaveAttribute("data-income", "50000");
    expect(healthScore).toHaveAttribute("data-expenses", "20000");
    expect(healthScore).toHaveAttribute("data-balance", "80000");
    expect(healthScore).toHaveAttribute("data-budget", "25000");
  });

  it("updates the adviser widgets when the selected month changes", () => {
    vi.mocked(useDashboardData).mockImplementation((month) => ({
      ...dashboardData,
      budgetPacing: {
        ...dashboardData.budgetPacing,
        month,
      },
    }));

    render(<DashboardPage />);

    fireEvent.change(screen.getByLabelText("Select dashboard month"), {
      target: { value: "2027-01" },
    });

    expect(screen.getByTestId("budget-performance")).toHaveAttribute(
      "data-month",
      "2027-01",
    );

    expect(useDashboardData).toHaveBeenLastCalledWith("2027-01");
  });

  it("passes the selected month's budget pacing and guidance to BudgetPerformance", () => {
    vi.mocked(useDashboardData).mockReturnValue(dashboardData);

    render(<DashboardPage />);

    const budgetPerformance = screen.getByTestId("budget-performance");

    expect(budgetPerformance).toHaveAttribute("data-month", "2026-12");
    expect(budgetPerformance).toHaveAttribute("data-budget", "25000");
    expect(budgetPerformance).toHaveAttribute("data-actual", "10000");
    expect(budgetPerformance).toHaveAttribute("data-guidance-count", "0");
  });

  it("passes dashboard financial data to FinancialHealthScore", () => {
    vi.mocked(useDashboardData).mockReturnValue(dashboardData);

    render(<DashboardPage />);

    const healthScore = screen.getByTestId("financial-health-score");

    expect(healthScore).toHaveAttribute("data-income", "50000");
    expect(healthScore).toHaveAttribute("data-expenses", "20000");
    expect(healthScore).toHaveAttribute("data-balance", "80000");
    expect(healthScore).toHaveAttribute("data-budget", "25000");
  });

  it("updates the adviser widgets when the selected month changes", () => {
    vi.mocked(useDashboardData).mockImplementation((month) => ({
      ...dashboardData,
      budgetPacing: {
        ...dashboardData.budgetPacing,
        month,
      },
    }));

    render(<DashboardPage />);

    fireEvent.change(screen.getByLabelText("Select dashboard month"), {
      target: { value: "2027-01" },
    });

    expect(screen.getByTestId("budget-performance")).toHaveAttribute(
      "data-month",
      "2027-01",
    );

    expect(useDashboardData).toHaveBeenLastCalledWith("2027-01");
  });

  it("renders the dashboard heading and description", () => {
    render(<DashboardPage />);

    expect(
      screen.getByRole("heading", { name: "Financial Overview" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Track your money, spending and financial goals."),
    ).toBeInTheDocument();
  });

  it("uses the current month as the initial selected month", () => {
    render(<DashboardPage />);

    expect(screen.getByLabelText("Select dashboard month")).toHaveValue(
      "2026-12",
    );

    expect(screen.getByText("Formatted 2026-12")).toBeInTheDocument();

    expect(useDashboardData).toHaveBeenCalledWith("2026-12");
  });

  it("renders four loading skeletons while dashboard data is unavailable", () => {
    render(<DashboardPage />);

    expect(document.querySelectorAll(".animate-pulse")).toHaveLength(4);

    expect(screen.queryByTestId("financial-summary")).not.toBeInTheDocument();
  });

  it("renders all dashboard sections when data is available", () => {
    vi.mocked(useDashboardData).mockReturnValue(dashboardData);

    render(<DashboardPage />);

    expect(screen.getByTestId("financial-summary")).toHaveTextContent(
      "Income: 50000",
    );

    expect(screen.getByTestId("spending-by-category")).toBeInTheDocument();
    expect(screen.getByTestId("monthly-cash-flow")).toHaveTextContent(
      "2026-12",
    );
    expect(screen.getByTestId("budget-progress")).toBeInTheDocument();
    expect(screen.getByTestId("budget-performance")).toBeInTheDocument();
    expect(screen.getByTestId("upcoming-commitments")).toBeInTheDocument();
    expect(screen.getByTestId("goal-progress")).toBeInTheDocument();
    expect(screen.getByTestId("financial-health-score")).toBeInTheDocument();
    expect(screen.getByTestId("recent-transactions")).toBeInTheDocument();

    expect(document.querySelectorAll(".animate-pulse")).toHaveLength(0);
  });

  it("updates the selected month and requests dashboard data for that month", () => {
    vi.mocked(useDashboardData).mockReturnValue(dashboardData);

    render(<DashboardPage />);

    const monthInput = screen.getByLabelText("Select dashboard month");

    fireEvent.change(monthInput, {
      target: { value: "2027-01" },
    });

    expect(monthInput).toHaveValue("2027-01");
    expect(screen.getByText("Formatted 2027-01")).toBeInTheDocument();

    expect(useDashboardData).toHaveBeenLastCalledWith("2027-01");

    expect(screen.getByTestId("monthly-cash-flow")).toHaveTextContent(
      "2027-01",
    );
  });

  it("opens the transaction modal when Add transaction is clicked", () => {
    render(<DashboardPage />);

    expect(screen.getByTestId("transaction-modal")).toHaveAttribute(
      "data-open",
      "false",
    );

    fireEvent.click(screen.getByRole("button", { name: "Add transaction" }));

    expect(screen.getByTestId("transaction-modal")).toHaveAttribute(
      "data-open",
      "true",
    );
  });

  it("closes the transaction modal when onClose is triggered", () => {
    render(<DashboardPage />);

    fireEvent.click(screen.getByRole("button", { name: "Add transaction" }));

    expect(screen.getByTestId("transaction-modal")).toHaveAttribute(
      "data-open",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Close modal" }));

    expect(screen.getByTestId("transaction-modal")).toHaveAttribute(
      "data-open",
      "false",
    );
  });
});
