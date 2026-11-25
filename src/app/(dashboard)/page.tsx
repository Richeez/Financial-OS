"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { FinancialSummary } from "@/components/dashboard/FinancialSummary";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { TransactionModal } from "@/components/modals/TransactionModal";

export default function DashboardPage() {
  const [modalOpen, setModalOpen] = useState(false);

  // useEffect(() => {
  //   seedDatabase();
  // }, []);

  return (
    <>
      <main className="mx-auto max-w-7xl space-y-8 p-4 md:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">November 2026</p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Financial Overview
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Track your money, spending and financial goals.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add transaction
          </button>
        </header>

        <FinancialSummary />

        <RecentTransactions />
      </main>

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}

// import { FinancialOverview } from "@/components/dashboard/FinancialOverview";

// export default function DashboardPage() {
//   return (
//     <main className="space-y-8 p-4 md:p-6 lg:p-8">
//       <div>
//         <p className="text-sm text-muted-foreground">November 2026</p>

//         <h1 className="text-3xl font-bold">Financial Overview</h1>

//         <p className="mt-2 text-muted-foreground">
//           Track your money, spending and goals.
//         </p>
//       </div>

//       <FinancialOverview />
//     </main>
//   );
// }
