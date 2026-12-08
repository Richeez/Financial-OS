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

vi.mock("@/components/dashboard/GoalProgress", () => ({
  GoalProgress: () => <div data-testid="goal-progress" />,
}));

vi.mock("@/components/dashboard/FinancialHealthScore", () => ({
  FinancialHealthScore: () => <div data-testid="financial-health-score" />,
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
};

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useDashboardData).mockReturnValue(undefined);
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
