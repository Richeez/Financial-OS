import { AlertCircle, CalendarDays, CheckCircle2, Wallet } from "lucide-react";

import { formatAmount } from "@/utils";

interface CommitmentSummaryProps {
  data: {
    totalOutstanding: number;
    totalOverdue: number;
    totalDueThisMonth: number;
    totalPaid: number;
  };
}

export function CommitmentSummary({ data }: CommitmentSummaryProps) {
  const cards = [
    {
      label: "Outstanding",
      amount: data.totalOutstanding,
      icon: Wallet,
      description: "All pending commitments",
    },
    {
      label: "Overdue",
      amount: data.totalOverdue,
      icon: AlertCircle,
      description: "Past their due date",
    },
    {
      label: "Due this month",
      amount: data.totalDueThisMonth,
      icon: CalendarDays,
      description: "Upcoming this month",
    },
    {
      label: "Paid",
      amount: data.totalPaid,
      icon: CheckCircle2,
      description: "Completed commitments",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards?.map(({ label, amount, icon: Icon, description }) => (
        <div key={label} className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{label}</p>
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>

          <p className="mt-3 text-xl font-semibold tabular-nums">
            {formatAmount(amount).full}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
      ))}
    </div>
  );
}
