"use client";

import { format } from "date-fns";
import {
  CheckCircle2,
  CircleDollarSign,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";

import { CommitmentFilters } from "@/components/commitments/commitment-filters";
import { CommitmentForm } from "@/components/commitments/commitment-form";
import { CommitmentSummary } from "@/components/commitments/commitment-summary";
import DynamicModal from "@/components/modals";
import { EmptyState } from "@/components/shared/empty-state";
import Card from "@/components/ui/Card";
import { useCommitmentSummary } from "@/hooks/use-commitment-summary";
import {
  cancelCommitment,
  deleteCommitment,
  payCommitment,
} from "@/lib/db/commitments";
import type { FinancialCommitment } from "@/lib/db/types/finance";
import {
  defaultCommitmentFilters,
  filterCommitments,
} from "@/lib/finance/commitment-filters";
import { formatAmount, getCurrentMonth } from "@/utils";

export default function CommitmentsPage() {
  const [month] = useState(getCurrentMonth());
  const [actionId, setActionId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCommitment, setEditingCommitment] = useState<
    FinancialCommitment | undefined
  >();

  const summary = useCommitmentSummary(month);
  const commitments = summary?.commitments ?? [];
  const [filters, setFilters] = useState(defaultCommitmentFilters);

  const filteredCommitments = useMemo(
    () => filterCommitments(commitments, filters),
    [commitments, filters],
  );

  async function handleAction(
    id: number,
    action: (id: number) => Promise<unknown>,
  ) {
    try {
      setActionId(id);
      setError("");
      await action(id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update commitment.",
      );
    } finally {
      setActionId(null);
    }
  }

  if (!summary) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Financial commitments
            </h1>
            <p className="text-sm text-muted-foreground">
              Keep track of upcoming bills, debts, and other obligations.
            </p>
          </div>

          <button
            className="mt-5 flex items-center cursor-pointer rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            onClick={() => {
              setEditingCommitment(undefined);
              setIsFormOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add commitment
          </button>
        </div>
        <CommitmentFilters filters={filters} onChange={setFilters} />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {summary && (
        <CommitmentSummary
          data={{
            totalOutstanding: summary.totalOutstanding,
            totalOverdue: summary.totalOverdue,
            totalDueThisMonth: summary.totalDueThisMonth,
            totalPaid: summary.totalPaid,
          }}
        />
      )}
      {/* <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Outstanding"
          amount={summary.totalOutstanding}
          icon={<CircleDollarSign className="h-4 w-4" />}
        />
        <SummaryCard
          title="Overdue"
          amount={summary.totalOverdue}
          icon={<Clock3 className="h-4 w-4" />}
        />
        <SummaryCard
          title="Due this month"
          amount={summary.totalDueThisMonth}
          icon={<CalendarDays className="h-4 w-4" />}
        />
        <SummaryCard
          title="Paid"
          amount={summary.totalPaid}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </div> */}

      <Card>
        <h2 className="font-semibold">All commitments</h2>

        <div className="mt-8 bg-card p-5">
          {summary?.commitments?.length === 0 ? (
            <EmptyState
              icon={
                <CircleDollarSign className="mb-3 h-10 w-10 text-muted-foreground" />
              }
              title="No commitments yet"
              description="Add your bills, debt payments, and other obligations to
                understand how much of your balance is already committed."
            />
          ) : (
            <div className="divide-y">
              {filteredCommitments?.map((commitment) => (
                <CommitmentRow
                  key={commitment.id}
                  commitment={commitment}
                  onEdit={() => {
                    setEditingCommitment(commitment);
                    setIsFormOpen(true);
                  }}
                  busy={actionId === commitment.id}
                  onPay={() =>
                    commitment.id !== undefined &&
                    handleAction(commitment.id, payCommitment)
                  }
                  onCancel={() =>
                    commitment.id !== undefined &&
                    handleAction(commitment.id, cancelCommitment)
                  }
                  onDelete={() =>
                    commitment.id !== undefined &&
                    handleAction(commitment.id, deleteCommitment)
                  }
                />
              ))}
            </div>
          )}
        </div>
      </Card>

      <DynamicModal
        className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl"
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
      >
        <div className="flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              {editingCommitment ? "Edit commitment" : "Add commitment"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {editingCommitment
                ? "Update the details of your financial commitment."
                : "Record an upcoming bill, debt payment, or other obligation."}
            </p>
          </div>

          <CommitmentForm
            commitment={editingCommitment}
            onSuccess={() => {
              setIsFormOpen(false);
              setEditingCommitment(undefined);
            }}
          />
        </div>
      </DynamicModal>
    </div>
  );
}

function SummaryCard({
  title,
  amount,
  icon,
}: {
  title: string;
  amount: number;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between p-5">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-xl font-semibold tabular-nums">
            {formatAmount(amount).full}
          </p>
        </div>
        <div className="rounded-lg bg-muted p-2">{icon}</div>
      </div>
    </Card>
  );
}

function CommitmentRow({
  commitment,
  busy,
  onEdit,
  onPay,
  onCancel,
  onDelete,
}: {
  commitment: FinancialCommitment;
  busy: boolean;
  onPay: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onEdit: () => void;
}) {
  const isPending = commitment.status === "pending";

  const statusStyles = {
    pending: "bg-amber-100 text-amber-800",
    paid: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-muted text-muted-foreground",
  };

  return (
    <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{commitment.title}</p>
          <span
            className={`rounded-full px-2 py-0.5 text-xs capitalize ${statusStyles[commitment.status]}`}
          >
            {commitment.status}
          </span>
        </div>

        <p className="text-sm capitalize text-muted-foreground">
          {commitment.category} · Due{" "}
          {format(new Date(`${commitment.dueDate}T00:00:00`), "dd MMM yyyy")}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        <p className="font-semibold tabular-nums">
          {formatAmount(commitment.amount).full}
        </p>

        {isPending && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-md cursor-pointer bg-primary p-2 text-sm font-medium text-primary-foreground"
              disabled={busy}
              onClick={onPay}
              aria-label={`Pay ${commitment.title}`}
            >
              <CheckCircle2 className="mr-1 h-4 w-4" />
            </button>
            <button
              type="button"
              //   variant="secondary"
              disabled={busy}
              className="rounded-md cursor-pointer p-2 text-destructive hover:bg-destructive/10"
              onClick={onCancel}
              aria-label={`Cancel ${commitment.title}`}
            >
              <XCircle className="h-4 w-4" />
            </button>
            <button
              type="button"
              //   variant="outline"
              disabled={busy}
              onClick={onEdit}
              className="rounded-md p-2 cursor-pointer hover:bg-muted"
              aria-label={`Edit ${commitment.title}`}
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        )}

        {commitment.status === "cancelled" && (
          <button
            type="button"
            disabled={busy}
            onClick={onDelete}
            className="rounded-md cursor-pointer p-2 text-destructive hover:bg-destructive/10"
            aria-label={`Delete ${commitment.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      {/* <ConfirmationModal
      
      /> */}
    </div>
  );
}
