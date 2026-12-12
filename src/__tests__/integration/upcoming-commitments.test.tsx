
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { UpcomingCommitments } from "@/components/dashboard/upcoming-commitments";
import type { FinancialCommitment } from "@/lib/db/types/finance";

const mockCommitments: FinancialCommitment[] = [
  {
    id: 1,
    title: "Family support",
    amount: 10000,
    category: "family",
    dueDate: "2026-12-10",
    status: "pending",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 2,
    title: "Electricity bill",
    amount: 8500,
    category: "bill",
    dueDate: "2026-12-05",
    status: "pending",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 3,
    title: "Internet subscription",
    amount: 5000,
    category: "bill",
    dueDate: "2026-12-08",
    status: "pending",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 4,
    title: "Debt repayment",
    amount: 15000,
    category: "debt",
    dueDate: "2026-12-12",
    status: "pending",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 5,
    title: "Paid commitment",
    amount: 3000,
    category: "other",
    dueDate: "2026-12-03",
    status: "paid",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
];

describe("UpcomingCommitments", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 8, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the widget heading and description", () => {
    render(<UpcomingCommitments commitments={mockCommitments} />);

    expect(
      screen.getByRole("heading", { name: "Outstanding commitments" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Payments and obligations to take care of"),
    ).toBeInTheDocument();
  });

  it("displays pending commitments only", () => {
    render(<UpcomingCommitments commitments={mockCommitments} />);

    expect(screen.getByText("Electricity bill")).toBeInTheDocument();
    expect(screen.getByText("Family support")).toBeInTheDocument();
    expect(screen.queryByText("Paid commitment")).not.toBeInTheDocument();
  });

  it("sorts commitments by due date", () => {
    render(<UpcomingCommitments commitments={mockCommitments} />);

    const titles = screen
      .getAllByText(/Electricity bill|Internet subscription|Family support|Debt repayment/)
      .map((element) => element.textContent);

    expect(titles).toEqual([
      "Electricity bill",
      "Internet subscription",
      "Family support",
      "Debt repayment",
    ]);
  });

  it("highlights overdue commitments", () => {
    render(<UpcomingCommitments commitments={mockCommitments} />);

    expect(screen.getByText("Overdue")).toBeInTheDocument();
  });

  it("identifies commitments due today", () => {
    render(<UpcomingCommitments commitments={mockCommitments} />);

    expect(screen.getByText("Due today")).toBeInTheDocument();
  });

  it("displays the default maximum of four commitments", () => {
    render(<UpcomingCommitments commitments={mockCommitments} />);

    expect(screen.getByText("Electricity bill")).toBeInTheDocument();
    expect(screen.getByText("Internet subscription")).toBeInTheDocument();
    expect(screen.getByText("Family support")).toBeInTheDocument();
    expect(screen.getByText("Debt repayment")).toBeInTheDocument();
  });

  it("respects a custom display limit", () => {
    render(
      <UpcomingCommitments commitments={mockCommitments} limit={2} />,
    );

    expect(screen.getByText("Electricity bill")).toBeInTheDocument();
    expect(screen.getByText("Internet subscription")).toBeInTheDocument();
    expect(screen.queryByText("Family support")).not.toBeInTheDocument();

    expect(screen.getByText("View 2 more commitments")).toBeInTheDocument();
  });

  it("shows an empty state when there are no pending commitments", () => {
    const paidCommitments = mockCommitments.filter(
      (commitment) => commitment.status === "paid",
    );

    render(<UpcomingCommitments commitments={paidCommitments} />);

    expect(screen.getByText("You're all caught up")).toBeInTheDocument();

    expect(
      screen.getByText(
        "You have no outstanding commitments at the moment.",
      ),
    ).toBeInTheDocument();
  });

  it("links to the commitments page", () => {
    render(<UpcomingCommitments commitments={mockCommitments} />);

    const links = screen.getAllByRole("link", { name: /view all/i });

    expect(links[0]).toHaveAttribute("href", "/commitments");
  });
});
