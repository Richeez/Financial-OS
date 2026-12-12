import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FinancialHealthScore } from "@/components/dashboard/FinancialHealthScore";
import type { DashboardData } from "@/hooks/use-dashboard-data";

// Keep currency formatting predictable in component tests.
vi.mock("@/utils", () => ({
  formatAmount: (amount: number) => ({
    abbreviated: `₦${amount.toLocaleString("en-NG")}`,
  }),
}));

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

    income: 0,
    expenses: 0,
    cashFlow: 0,
    availableBalance: 0,

    totalBudget: 0,
    budgetActual: 0,
    budgetRemaining: 0,
    budgetUtilization: 0,

    totalCommitments: 0,
    safeToSpend: 0,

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

function createSettings(minimumBalance = 0) {
  return {
    minimumBalance,
    openingBalance: 0,
  } as NonNullable<DashboardData["settings"]>;
}

function createCompleteFinancialData(): DashboardData {
  return createDashboardData({
    income: 100,
    expenses: 70,
    cashFlow: 30,
    availableBalance: 5000,
    totalBudget: 100,
    budgetUtilization: 80,
    savingsTarget: 100,
    savingsCurrent: 80,
    debtTarget: 100,
    debtCurrent: 60,
    settings: createSettings(5000),
  });
}

describe("FinancialHealthScore", () => {
  describe("unavailable state", () => {
    it("renders an empty state when there is no financial data", () => {
      render(<FinancialHealthScore data={createDashboardData()} />);

      expect(
        screen.getByText("Financial health not assessed"),
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "Your financial health score will appear once you start recording financial activity or setting budgets and financial goals.",
        ),
      ).toBeInTheDocument();

      expect(
        screen.queryByTestId("financial-health-score"),
      ).not.toBeInTheDocument();
    });
  });

  describe("score summary", () => {
    it("renders the calculated financial health score", () => {
      render(<FinancialHealthScore data={createCompleteFinancialData()} />);

      const scoreCard = screen.getByTestId("financial-health-score");

      // Weighted score: (100*20 + 100*15 + 100*25 + 80*20 + 60*20) / 100
      expect(within(scoreCard).getByText("88")).toBeInTheDocument();
      expect(within(scoreCard).getByText("Strong")).toBeInTheDocument();
      expect(within(scoreCard).getByText("out of 100")).toBeInTheDocument();
    });

    it.each([
      { balance: 59, minimum: 100, expected: "At risk" },
      { balance: 60, minimum: 100, expected: "Fair" },
      { balance: 79, minimum: 100, expected: "Fair" },
      { balance: 80, minimum: 100, expected: "Strong" },
    ])(
      "renders '$expected' for a balance score of $balance",
      ({ balance, minimum, expected }) => {
        const data = createDashboardData({
          availableBalance: balance,
          settings: createSettings(minimum),
        });

        render(<FinancialHealthScore data={data} />);

        expect(screen.getByText(expected)).toBeInTheDocument();
      },
    );

    it("applies the correct score color for a strong score", () => {
      render(<FinancialHealthScore data={createCompleteFinancialData()} />);

      const score = screen.getByText("88");

      expect(score).toHaveClass("text-emerald-600");
    });
  });

  describe("score factors", () => {
    it("renders all five factors when all are available", () => {
      render(<FinancialHealthScore data={createCompleteFinancialData()} />);

      expect(screen.getByText("Cash flow")).toBeInTheDocument();
      expect(screen.getByText("Balance safety")).toBeInTheDocument();
      expect(screen.getByText("Budget control")).toBeInTheDocument();
      expect(screen.getByText("Savings progress")).toBeInTheDocument();
      expect(screen.getByText("Debt repayment")).toBeInTheDocument();
    });

    it("renders the factor descriptions", () => {
      render(<FinancialHealthScore data={createCompleteFinancialData()} />);

      expect(
        screen.getByText(
          "How much of your income remains after recorded expenses.",
        ),
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "How well your available balance meets your minimum balance.",
        ),
      ).toBeInTheDocument();

      expect(
        screen.getByText("Progress toward your savings goal targets."),
      ).toBeInTheDocument();
    });

    it("excludes factors whose scores are unavailable", () => {
      const data = createDashboardData({
        availableBalance: 5000,
        settings: createSettings(5000),
      });

      render(<FinancialHealthScore data={data} />);

      expect(screen.getByText("Balance safety")).toBeInTheDocument();

      expect(screen.queryByText("Cash flow")).not.toBeInTheDocument();
      expect(screen.queryByText("Budget control")).not.toBeInTheDocument();
      expect(screen.queryByText("Savings progress")).not.toBeInTheDocument();
      expect(screen.queryByText("Debt repayment")).not.toBeInTheDocument();
    });

    it("normalizes the displayed weight when only one factor is available", () => {
      const data = createDashboardData({
        availableBalance: 5000,
        settings: createSettings(5000),
      });

      render(<FinancialHealthScore data={data} />);

      expect(screen.getByText("100% of score")).toBeInTheDocument();
      expect(screen.queryByText("15% of score")).not.toBeInTheDocument();
    });

    it("displays the original weights when all factors are available", () => {
      render(<FinancialHealthScore data={createCompleteFinancialData()} />);

      expect(screen.getAllByText("20% of score")).toHaveLength(3);
      expect(screen.getByText("15% of score")).toBeInTheDocument();
      expect(screen.getByText("25% of score")).toBeInTheDocument();
    });

    it("renders rounded factor scores", () => {
      const data = createDashboardData({
        income: 100,
        cashFlow: 5,
        availableBalance: 5000,
        settings: createSettings(5000),
      });

      render(<FinancialHealthScore data={data} />);

      // Cash flow score = 70; balance safety score = 100.
      expect(screen.getByText("70")).toBeInTheDocument();
      expect(screen.getByText("100")).toBeInTheDocument();
    });
  });

  describe("progress bars", () => {
    it("renders a progress bar for every available factor", () => {
      const { container } = render(
        <FinancialHealthScore data={createCompleteFinancialData()} />,
      );

      const progressBars = container.querySelectorAll(
        '[data-testid="financial-health-score"] .h-full',
      );

      expect(progressBars).toHaveLength(5);
    });

    it("sets progress bar widths according to factor scores", () => {
      const { container } = render(
        <FinancialHealthScore data={createCompleteFinancialData()} />,
      );

      const progressBars = container.querySelectorAll(
        '[data-testid="financial-health-score"] .h-full',
      );

      expect(progressBars[0]).toHaveStyle({ width: "100%" });
      expect(progressBars[1]).toHaveStyle({ width: "100%" });
      expect(progressBars[2]).toHaveStyle({ width: "100%" });
      expect(progressBars[3]).toHaveStyle({ width: "80%" });
      expect(progressBars[4]).toHaveStyle({ width: "60%" });
    });
  });

  describe("balance summaries", () => {
    it("displays the available balance and minimum balance", () => {
      const data = createDashboardData({
        availableBalance: 5000,
        settings: createSettings(2000),
      });

      render(<FinancialHealthScore data={data} />);

      expect(screen.getByText("Available balance")).toBeInTheDocument();
      expect(screen.getByText("Minimum balance")).toBeInTheDocument();

      expect(screen.getByText("₦5,000")).toBeInTheDocument();
      expect(screen.getByText("₦2,000")).toBeInTheDocument();
    });

    it("defaults the minimum balance to zero when settings are unavailable", () => {
      const data = createDashboardData({
        availableBalance: 5000,
      });

      render(<FinancialHealthScore data={data} />);

      expect(screen.getByText("Minimum balance")).toBeInTheDocument();
      expect(screen.getByText("₦0")).toBeInTheDocument();
    });
  });
});
