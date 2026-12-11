import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import CommitmentsPage from "@/app/(dashboard)/commitments/page";
import { useCommitmentSummary } from "@/hooks/use-commitment-summary";
import {
  cancelCommitment,
  deleteCommitment,
  payCommitment,
} from "@/lib/db/commitments";
import type { FinancialCommitment } from "@/lib/db/types/finance";

vi.mock("@/hooks/use-commitment-summary", () => ({
  useCommitmentSummary: vi.fn(),
}));

vi.mock("@/lib/db/commitments", () => ({
  cancelCommitment: vi.fn(),
  deleteCommitment: vi.fn(),
  payCommitment: vi.fn(),
}));

vi.mock("@/utils", () => ({
  getCurrentMonth: () => "2026-12",
  formatAmount: (amount: number) => ({
    full: `₦${amount.toLocaleString("en-NG")}`,
    abbreviated: `₦${amount.toLocaleString("en-NG")}`,
  }),
}));

vi.mock("@/components/commitments/commitment-form", () => ({
  CommitmentForm: ({
    commitment,
    onSuccess,
  }: {
    commitment?: FinancialCommitment;
    onSuccess: () => void;
  }) => (
    <div>
      <p>
        {commitment ? `Editing ${commitment.title}` : "Creating commitment"}
      </p>
      <button type="button" onClick={onSuccess}>
        Complete form
      </button>
    </div>
  ),
}));

const mockUseCommitmentSummary = vi.mocked(useCommitmentSummary);
const mockPayCommitment = vi.mocked(payCommitment);
const mockCancelCommitment = vi.mocked(cancelCommitment);
const mockDeleteCommitment = vi.mocked(deleteCommitment);

const commitments: FinancialCommitment[] = [
  {
    id: 1,
    title: "Electricity bill",
    amount: 15000,
    category: "bill",
    dueDate: "2026-12-15",
    status: "pending",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 2,
    title: "Internet subscription",
    amount: 5000,
    category: "bill",
    dueDate: "2026-12-20",
    status: "paid",
    createdAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: 3,
    title: "Family support",
    amount: 10000,
    category: "family",
    dueDate: "2026-12-05",
    status: "cancelled",
    createdAt: "2026-12-03T10:00:00.000Z",
  },
];

const summary = {
  commitments,
  pending: [commitments[0]],
  overdue: [],
  dueThisMonth: [commitments[0]],
  paid: [commitments[1]],
  totalOutstanding: 15000,
  totalOverdue: 0,
  totalDueThisMonth: 15000,
  totalPaid: 5000,
};

describe("CommitmentsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseCommitmentSummary.mockReturnValue(
      summary as ReturnType<typeof useCommitmentSummary>,
    );

    mockPayCommitment.mockResolvedValue(1);
    mockCancelCommitment.mockResolvedValue(undefined);
    mockDeleteCommitment.mockResolvedValue(undefined);
  });

  it("renders the page heading and description", () => {
    render(<CommitmentsPage />);

    expect(
      screen.getByRole("heading", { name: "Financial commitments" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/keep track of upcoming bills/i),
    ).toBeInTheDocument();
  });

  it("renders commitment summary cards", () => {
    render(<CommitmentsPage />);

    expect(screen.getByText("Outstanding")).toBeInTheDocument();
    expect(screen.getByText("Overdue")).toBeInTheDocument();
    expect(screen.getByText("Due this month")).toBeInTheDocument();
    expect(screen.getByText("Paid", { selector: "p" })).toBeInTheDocument();
    expect(screen.getAllByText("₦15,000")).toHaveLength(3);
    expect(screen.getAllByText("₦5,000")).toHaveLength(2);
  });

  it("renders all commitment records and their statuses", () => {
    render(<CommitmentsPage />);

    expect(screen.getByText("Electricity bill")).toBeInTheDocument();
    expect(screen.getByText("Internet subscription")).toBeInTheDocument();
    expect(screen.getByText("Family support")).toBeInTheDocument();

    expect(screen.getByText("pending")).toBeInTheDocument();
    expect(screen.getByText("paid")).toBeInTheDocument();
    expect(screen.getByText("cancelled")).toBeInTheDocument();
  });

  it("opens the create commitment dialog", async () => {
    const user = userEvent.setup();

    render(<CommitmentsPage />);

    await user.click(screen.getByRole("button", { name: /add commitment/i }));

    expect(screen.getByText("Creating commitment")).toBeInTheDocument();
  });

  it("closes the create dialog after successful submission", async () => {
    const user = userEvent.setup();

    render(<CommitmentsPage />);

    await user.click(screen.getByRole("button", { name: /add commitment/i }));

    await user.click(screen.getByRole("button", { name: "Complete form" }));

    await waitFor(() => {
      expect(screen.queryByText("Creating commitment")).not.toBeInTheDocument();
    });
  });

  it("pays a pending commitment", async () => {
    const user = userEvent.setup();

    render(<CommitmentsPage />);

    await user.click(
      screen.getByRole("button", { name: "Pay Electricity bill" }),
    );

    await waitFor(() => {
      expect(mockPayCommitment).toHaveBeenCalledWith(1);
    });
  });

  it("cancels a pending commitment", async () => {
    const user = userEvent.setup();

    render(<CommitmentsPage />);

    await user.click(
      screen.getByRole("button", {
        name: "Cancel Electricity bill",
      }),
    );

    await waitFor(() => {
      expect(mockCancelCommitment).toHaveBeenCalledWith(1);
    });
  });

  it("deletes a cancelled commitment", async () => {
    const user = userEvent.setup();

    render(<CommitmentsPage />);

    await user.click(
      screen.getByRole("button", {
        name: "Delete Family support",
      }),
    );

    await waitFor(() => {
      expect(mockDeleteCommitment).toHaveBeenCalledWith(3);
    });
  });

  it("does not show payment actions for paid commitments", () => {
    mockUseCommitmentSummary.mockReturnValue({
      ...summary,
      commitments: [commitments[1]],
      pending: [],
      overdue: [],
      dueThisMonth: [],
      paid: [commitments[1]],
      totalOutstanding: 0,
      totalOverdue: 0,
      totalDueThisMonth: 0,
      totalPaid: 5000,
    } as ReturnType<typeof useCommitmentSummary>);

    render(<CommitmentsPage />);

    expect(
      screen.queryByRole("button", {
        name: "Pay Internet subscription",
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Cancel Internet subscription",
      }),
    ).not.toBeInTheDocument();
  });

  it("shows an error when a payment fails", async () => {
    const user = userEvent.setup();

    mockPayCommitment.mockRejectedValueOnce(
      new Error("Only pending commitments can be paid."),
    );

    render(<CommitmentsPage />);

    await user.click(
      screen.getByRole("button", { name: "Pay Electricity bill" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Only pending commitments can be paid.",
    );
  });

  it("renders the empty state when there are no commitments", () => {
    mockUseCommitmentSummary.mockReturnValue({
      commitments: [],
      pending: [],
      overdue: [],
      dueThisMonth: [],
      paid: [],
      totalOutstanding: 0,
      totalOverdue: 0,
      totalDueThisMonth: 0,
      totalPaid: 0,
    } as ReturnType<typeof useCommitmentSummary>);

    render(<CommitmentsPage />);

    expect(screen.getByText("No commitments yet")).toBeInTheDocument();
  });

  it("renders loading skeletons while summary data is unavailable", () => {
    mockUseCommitmentSummary.mockReturnValue(
      undefined as ReturnType<typeof useCommitmentSummary>,
    );

    const { container } = render(<CommitmentsPage />);

    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(6);
  });
});
