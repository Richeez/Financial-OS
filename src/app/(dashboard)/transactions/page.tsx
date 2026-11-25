"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { TransactionModal } from "@/components/modals/TransactionModal";
import { TransactionList } from "@/components/transactions/TransactionList";

export default function TransactionsPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Transactions</h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Track every naira coming in and going out.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
            Add transaction
          </button>
        </header>

        <TransactionList />
      </main>

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
