"use client";

import Link from "next/link";

import { TransactionList } from "@/components/transactions/TransactionList";

export function RecentTransactions() {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Recent transactions</h2>

          <p className="text-sm text-muted-foreground">
            Your latest financial activity.
          </p>
        </div>

        <Link
          href="/transactions"
          className="text-sm font-medium text-primary hover:underline"
        >
          View all
        </Link>
      </div>

      <TransactionList length={5} />
    </section>
  );
}
