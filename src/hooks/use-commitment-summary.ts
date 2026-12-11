"use client";

import { useCommitments } from "@/hooks/use-commitments";
import { useMemo } from "react";

export function useCommitmentSummary(month: string) {
  const commitments = useCommitments();

  return useMemo(() => {
    if (!commitments) return undefined;

    const today = new Date().toISOString().slice(0, 10);
    const monthEnd = new Date(
      Number(month.slice(0, 4)),
      Number(month.slice(5, 7)),
      0,
    )
      .toISOString()
      .slice(0, 10);

    const pending = commitments.filter((item) => item.status === "pending");

    const overdue = pending.filter((item) => item.dueDate < today);

    const dueThisMonth = pending.filter(
      (item) => item.dueDate.startsWith(month) && item.dueDate >= today,
    );

    const paid = commitments.filter((item) => item.status === "paid");

    const totalOutstanding = pending.reduce(
      (total, item) => total + item.amount,
      0,
    );

    const totalOverdue = overdue.reduce(
      (total, item) => total + item.amount,
      0,
    );

    const totalDueThisMonth = dueThisMonth.reduce(
      (total, item) => total + item.amount,
      0,
    );

    const totalPaid = paid.reduce((total, item) => total + item.amount, 0);

    const sorted = [...commitments].sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate),
    );

    return {
      commitments: sorted,
      pending,
      overdue,
      dueThisMonth,
      paid,
      totalOutstanding,
      totalOverdue,
      totalDueThisMonth,
      totalPaid,
    };
  }, [commitments, month]);
}
