"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { DashboardRecentTransactions } from "@/components/dashboard/DashboardRecentTransactions";
import { FinancialSummary } from "@/components/dashboard/FinancialSummary";
import { GoalProgress } from "@/components/dashboard/GoalProgress";
import { MonthlyCashFlow } from "@/components/dashboard/MonthlyCashFlow";
import { SpendingByCategory } from "@/components/dashboard/SpendingByCategory";
import { TransactionModal } from "@/components/modals/TransactionModal";

import { BudgetProgress } from "@/components/dashboard/BudgetProgress";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatMonth, getCurrentMonth } from "@/utils";
export default function DashboardPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const data = useDashboardData(selectedMonth);

  return (
    <>
      <main className="mx-auto max-w-7xl space-y-8 p-4 md:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              {formatMonth(selectedMonth)}
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Financial Overview
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Track your money, spending and financial goals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
              aria-label="Select dashboard month"
            />

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Add transaction
            </button>
          </div>
        </header>

        {data ? (
          <>
            <FinancialSummary data={data} />

            <div className="grid gap-6 lg:grid-cols-2">
              <SpendingByCategory transactions={data.monthlyTransactions} />

              <MonthlyCashFlow
                transactions={data.transactions}
                selectedMonth={selectedMonth}
              />
            </div>

            {/* <div className="grid gap-6 lg:grid-cols-2">
              <GoalProgress goals={data.goals} />

              <FinancialHealthScore data={data} />
            </div> */}

            <div className="grid gap-6 lg:grid-cols-2">
              <BudgetProgress
                budget={data.budget}
                transactions={data.monthlyTransactions}
              />

              <GoalProgress goals={data.goals} />
            </div>

            <DashboardRecentTransactions
              transactions={data.monthlyTransactions}
            />
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-2xl bg-muted"
              />
            ))}
          </div>
        )}
      </main>

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}

// "use client";

// import { Plus } from "lucide-react";
// import { useState } from "react";

// import { FinancialSummary } from "@/components/dashboard/FinancialSummary";
// import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
// import { TransactionModal } from "@/components/modals/TransactionModal";
// import { useDashboardData } from "@/hooks/use-dashboard-data";
// import { formatMonth, getCurrentMonth } from "@/utils";

// export default function DashboardPage() {
//   const [modalOpen, setModalOpen] = useState(false);
//   const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

//   const dashboardData = useDashboardData(selectedMonth);

//   return (
//     <>
//       <main className="mx-auto max-w-7xl space-y-8 p-4 md:p-6 lg:p-8">
//         <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//           <div>
//             <p className="text-sm text-muted-foreground">
//               {formatMonth(selectedMonth)}
//             </p>

//             <h1 className="mt-1 text-3xl font-bold tracking-tight">
//               Financial Overview
//             </h1>

//             <p className="mt-2 text-sm text-muted-foreground">
//               Track your money, spending and financial goals.
//             </p>
//           </div>

//           <div className="flex flex-wrap items-center gap-3">
//             <input
//               type="month"
//               value={selectedMonth}
//               onChange={(event) => setSelectedMonth(event.target.value)}
//               className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm"
//               aria-label="Select dashboard month"
//             />

//             <button
//               type="button"
//               onClick={() => setModalOpen(true)}
//               className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
//             >
//               <Plus className="h-4 w-4" />
//               Add transaction
//             </button>
//           </div>
//         </header>

//         {dashboardData ? (
//           <>
//             <FinancialSummary data={dashboardData} />

//             <RecentTransactions />
//           </>
//         ) : (
//           <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//             {Array.from({ length: 4 }).map((_, index) => (
//               <div
//                 key={index}
//                 className="h-32 animate-pulse rounded-2xl bg-muted"
//               />
//             ))}
//           </div>
//         )}
//       </main>

//       <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
//     </>
//   );
// }

// "use client";

// import { Plus } from "lucide-react";
// import { useState } from "react";

// import { FinancialSummary } from "@/components/dashboard/FinancialSummary";
// import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
// import { TransactionModal } from "@/components/modals/TransactionModal";

// export default function DashboardPage() {
//   const [modalOpen, setModalOpen] = useState(false);

//   // useEffect(() => {
//   //   seedDatabase();
//   // }, []);

//   return (
//     <>
//       <main className="mx-auto max-w-7xl space-y-8 p-4 md:p-6 lg:p-8">
//         <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//           <div>
//             <p className="text-sm text-muted-foreground">November 2026</p>

//             <h1 className="mt-1 text-3xl font-bold tracking-tight">
//               Financial Overview
//             </h1>

//             <p className="mt-2 text-sm text-muted-foreground">
//               Track your money, spending and financial goals.
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={() => setModalOpen(true)}
//             className="inline-flex items-center cursor-pointer justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
//           >
//             <Plus className="h-4 w-4" />
//             Add transaction
//           </button>
//         </header>

//         <FinancialSummary />

//         <RecentTransactions />
//       </main>

//       <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
//     </>
//   );
// }
