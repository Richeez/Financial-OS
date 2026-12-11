"use client";

import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

import type { FinancialCommitment } from "@/lib/db/types/finance";
import { EmptyState } from "../shared/empty-state";

interface UpcomingCommitmentsProps {
  commitments: FinancialCommitment[];
  limit?: number;
}

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function getLocalDateString() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDueDate(dateString: string) {
  const [year, month, day] = dateString.slice(0, 10).split("-").map(Number);

  return dateFormatter.format(new Date(year, month - 1, day));
}

function getDueStatus(dueDate: string, today: string) {
  const daysDifference =
    (new Date(`${dueDate}T00:00:00`).getTime() -
      new Date(`${today}T00:00:00`).getTime()) /
    (1000 * 60 * 60 * 24);

  if (daysDifference < 0) {
    return {
      label: "Overdue",
      className: "text-red-600",
      icon: AlertCircle,
    };
  }

  if (daysDifference === 0) {
    return {
      label: "Due today",
      className: "text-amber-600",
      icon: CalendarClock,
    };
  }

  return {
    label: `Due in ${Math.ceil(daysDifference)} days`,
    className: "text-muted-foreground",
    icon: CalendarClock,
  };
}

export function UpcomingCommitments({
  commitments,
  limit = 4,
}: UpcomingCommitmentsProps) {
  const today = getLocalDateString();

  const pendingCommitments = commitments
    .filter((commitment) => commitment.status === "pending")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const visibleCommitments = pendingCommitments.slice(0, limit);

  return (
    <section
      data-testid="upcoming-commitments"
      className="rounded-xl border bg-card p-5"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Outstanding commitments</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Payments and obligations to take care of
          </p>
        </div>

        <Link
          href="/commitments"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {visibleCommitments.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          icon={<CheckCircle2 className="mb-3 h-8 w-8 text-muted-foreground" />}
          description=" You have no outstanding commitments at the moment."
        />
      ) : (
        <div className="divide-y">
          {visibleCommitments?.map((commitment) => {
            const status = getDueStatus(commitment.dueDate, today);
            const StatusIcon = status.icon;

            return (
              <div
                key={
                  commitment.id ?? `${commitment.title}-${commitment.dueDate}`
                }
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {commitment.title}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className="text-muted-foreground">
                      {formatDueDate(commitment.dueDate)}
                    </span>

                    <span className="text-muted-foreground">·</span>

                    <span
                      className={`inline-flex items-center gap-1 ${status.className}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {status.label}
                    </span>
                  </div>
                </div>

                <p className="shrink-0 text-sm font-semibold tabular-nums">
                  {currencyFormatter.format(commitment.amount)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {pendingCommitments.length > limit && (
        <Link
          href="/commitments"
          className="mt-4 block border-t pt-4 text-center text-sm text-muted-foreground hover:text-foreground"
        >
          View {pendingCommitments.length - limit} more commitments
        </Link>
      )}
    </section>
  );
}
