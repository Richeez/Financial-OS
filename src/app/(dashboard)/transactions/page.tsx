"use client";

import { TransactionDeleteModal } from "@/components/modals/TransactionDeleteModal";
import { TransactionEditModal } from "@/components/modals/TransactionEditModal";
import { TransactionModal } from "@/components/modals/TransactionModal";
import { EmptyState } from "@/components/shared/empty-state";
import { TransactionFilters } from "@/components/transactions/TransactionFilters";
import { Pagination } from "@/components/ui/Pagination";

import { usePagination } from "@/hooks/use-pagination";
import { useSettings } from "@/hooks/use-settings";
import { useTransactions } from "@/hooks/use-transactions";

import type { Transaction } from "@/lib/db/types/finance";
import { filterTransactions } from "@/lib/finance/filter-transactions";
import { calculateRunningBalances } from "@/lib/finance/running-balance";
import {
  DEFAULT_TRANSACTION_FILTERS,
  type TransactionFilters as Filters,
} from "@/lib/finance/transaction-filters";

import { formatAmount } from "@/utils";
import { ArrowDownLeft, ArrowUpRight, Plus, Receipt } from "lucide-react";
import { useMemo, useState } from "react";

export default function TransactionsPage() {
  const transactions = useTransactions();
  const settings = useSettings();

  const [filters, setFilters] = useState<Filters>(DEFAULT_TRANSACTION_FILTERS);

  const [addOpen, setAddOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] =
    useState<Transaction | null>(null);

  // Calculate balances from the complete transaction history.
  const runningBalances = useMemo(
    () => calculateRunningBalances(transactions, settings?.openingBalance ?? 0),
    [transactions, settings?.openingBalance],
  );

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters],
  );

  const pagination = usePagination({
    data: filteredTransactions,
    pageSize: 10,
    resetKey: [
      filters.search,
      filters.type,
      filters.category,
      filters.month,
    ].join("|"),
  });

  const income = filteredTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const expenses = filteredTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  return (
    <>
      <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Review and manage your recorded financial activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add transaction
          </button>
        </header>

        <TransactionFilters filters={filters} onChange={setFilters} />

        <div className="grid gap-4 sm:grid-cols-2">
          <SummaryCard
            label="Income"
            value={income}
            className="text-emerald-600"
          />

          <SummaryCard
            label="Expenses"
            value={expenses}
            className="text-rose-600"
          />
        </div>

        <section className="rounded-2xl border bg-card">
          <div className="border-b p-5">
            <h2 className="font-semibold">Transaction history</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {filteredTransactions.length} transaction
              {filteredTransactions.length === 1 ? "" : "s"} found
            </p>
          </div>

          {filteredTransactions.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-6 w-6" />}
              title="No transactions found"
              description="Try changing your filters or add a new transaction."
            />
          ) : (
            <>
              <div className="divide-y">
                {pagination?.paginatedData?.map((transaction) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                    balance={
                      transaction.id === undefined
                        ? undefined
                        : runningBalances.get(transaction.id)
                    }
                    onEdit={() => setEditingTransaction(transaction)}
                    onDelete={() => setDeletingTransaction(transaction)}
                  />
                ))}
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                hasNextPage={pagination.hasNextPage}
                hasPreviousPage={pagination.hasPreviousPage}
                onNext={pagination.nextPage}
                onPrevious={pagination.previousPage}
              />
            </>
          )}
        </section>
      </main>

      <TransactionModal open={addOpen} onClose={() => setAddOpen(false)} />

      <TransactionEditModal
        transaction={editingTransaction}
        open={editingTransaction !== null}
        onClose={() => setEditingTransaction(null)}
      />

      <TransactionDeleteModal
        transaction={deletingTransaction}
        open={deletingTransaction !== null}
        onClose={() => setDeletingTransaction(null)}
      />
    </>
  );
}

interface SummaryCardProps {
  label: string;
  value: number;
  className?: string;
}

function SummaryCard({ label, value, className = "" }: SummaryCardProps) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>

      <p className={`mt-2 text-2xl font-bold ${className}`}>
        {formatAmount(value).abbreviated}
      </p>
    </div>
  );
}

interface TransactionRowProps {
  transaction: Transaction;
  balance?: {
    before: number;
    after: number;
  };
  onEdit: () => void;
  onDelete: () => void;
}

function TransactionRow({
  transaction,
  balance,
  onEdit,
  onDelete,
}: TransactionRowProps) {
  const isIncome = transaction.type === "income";

  const formattedDate = new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(transaction.date));

  return (
    <div className="p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            isIncome
              ? "bg-emerald-100 text-emerald-700"
              : "bg-rose-100 text-rose-700"
          }`}
        >
          {isIncome ? (
            <ArrowDownLeft className="h-5 w-5" />
          ) : (
            <ArrowUpRight className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{transaction.description}</p>

              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>{formattedDate}</span>

                {transaction.category && (
                  <span className="capitalize">{transaction.category}</span>
                )}

                {transaction.goalId !== undefined && (
                  <span className="text-primary">Goal contribution</span>
                )}
              </div>
            </div>

            <p
              className={`shrink-0 text-sm font-semibold ${
                isIncome ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {isIncome ? "+" : "-"}
              {formatAmount(transaction.amount).abbreviated}
            </p>
          </div>

          {balance && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>Before: {formatAmount(balance.before).abbreviated}</span>

              <span>
                After:{" "}
                <span
                  className={
                    balance.after < 0
                      ? "font-medium text-destructive"
                      : "font-medium text-foreground"
                  }
                >
                  {formatAmount(balance.after).abbreviated}
                </span>
              </span>
            </div>
          )}

          <div className="mt-3 flex justify-end gap-1">
            <button
              type="button"
              onClick={onEdit}
              className="cursor-pointer rounded-lg border border-input px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={onDelete}
              className="cursor-pointer rounded-lg border border-destructive/20 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// "use client";

// import { Pagination } from "@/components/ui/Pagination";
// import { TransactionDeleteModal } from "@/components/modals/TransactionDeleteModal";
// import { TransactionEditModal } from "@/components/modals/TransactionEditModal";
// import { TransactionModal } from "@/components/modals/TransactionModal";
// import { EmptyState } from "@/components/shared/empty-state";
// import { TransactionFilters } from "@/components/transactions/TransactionFilters";

// import { usePagination } from "@/hooks/use-pagination";
// import { useSettings } from "@/hooks/use-settings";
// import { useTransactions } from "@/hooks/use-transactions";

// import type { Transaction } from "@/lib/db/types/finance";
// import { calculateRunningBalances } from "@/lib/finance/running-balance";
// import { filterTransactions } from "@/lib/finance/filter-transactions";
// import {
//   DEFAULT_TRANSACTION_FILTERS,
//   type TransactionFilters as Filters,
// } from "@/lib/finance/transaction-filters";

// import { formatAmount } from "@/utils";
// import {
//   ArrowDownLeft,
//   ArrowUpRight,
//   Plus,
//   Receipt,
// } from "lucide-react";
// import { useMemo, useState } from "react";

// export default function TransactionsPage() {
//   const transactions = useTransactions();
//   const settings = useSettings();

//   const [filters, setFilters] = useState<Filters>(
//     DEFAULT_TRANSACTION_FILTERS,
//   );

//   const [addOpen, setAddOpen] = useState(false);
//   const [editingTransaction, setEditingTransaction] =
//     useState<Transaction | null>(null);
//   const [deletingTransaction, setDeletingTransaction] =
//     useState<Transaction | null>(null);

//   // Calculate balances from the complete transaction history.
//   const runningBalances = useMemo(
//     () =>
//       calculateRunningBalances(
//         transactions,
//         settings?.openingBalance ?? 0,
//       ),
//     [transactions, settings?.openingBalance],
//   );

//   const filteredTransactions = useMemo(
//     () => filterTransactions(transactions, filters),
//     [transactions, filters],
//   );

//   const pagination = usePagination({
//     data: filteredTransactions,
//     pageSize: 10,
//     resetKey: [
//       filters.search,
//       filters.type,
//       filters.category,
//       filters.month,
//     ].join("|"),
//   });

//   const income = filteredTransactions
//     .filter((transaction) => transaction.type === "income")
//     .reduce((total, transaction) => total + transaction.amount, 0);

//   const expenses = filteredTransactions
//     .filter((transaction) => transaction.type === "expense")
//     .reduce((total, transaction) => total + transaction.amount, 0);

//   return (
//     <>
//       <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6 lg:p-8">
//         <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
//           <div>
//             <h1 className="text-3xl font-bold tracking-tight">
//               Transactions
//             </h1>

//             <p className="mt-2 text-sm text-muted-foreground">
//               Review and manage your recorded financial activity.
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={() => setAddOpen(true)}
//             className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
//           >
//             <Plus className="h-4 w-4" />
//             Add transaction
//           </button>
//         </header>

//         <TransactionFilters filters={filters} onChange={setFilters} />

//         <div className="grid gap-4 sm:grid-cols-2">
//           <SummaryCard
//             label="Income"
//             value={income}
//             className="text-emerald-600"
//           />

//           <SummaryCard
//             label="Expenses"
//             value={expenses}
//             className="text-rose-600"
//           />
//         </div>

//         <section className="rounded-2xl border bg-card">
//           <div className="border-b p-5">
//             <h2 className="font-semibold">Transaction history</h2>

//             <p className="mt-1 text-sm text-muted-foreground">
//               {filteredTransactions.length} transaction
//               {filteredTransactions.length === 1 ? "" : "s"} found
//             </p>
//           </div>

//           {filteredTransactions.length === 0 ? (
//             <EmptyState
//               icon={<Receipt className="h-6 w-6" />}
//               title="No transactions found"
//               description="Try changing your filters or add a new transaction."
//             />
//           ) : (
//             <>
//               <div className="divide-y">
//                 {pagination.paginatedData.map((transaction) => (
//                   <TransactionRow
//                     key={transaction.id}
//                     transaction={transaction}
//                     balance={
//                       transaction.id === undefined
//                         ? undefined
//                         : runningBalances.get(transaction.id)
//                     }
//                     onEdit={() => setEditingTransaction(transaction)}
//                     onDelete={() => setDeletingTransaction(transaction)}
//                   />
//                 ))}
//               </div>

//               <Pagination
//                 page={pagination.page}
//                 totalPages={pagination.totalPages}
//                 hasNextPage={pagination.hasNextPage}
//                 hasPreviousPage={pagination.hasPreviousPage}
//                 onNext={pagination.nextPage}
//                 onPrevious={pagination.previousPage}
//               />
//             </>
//           )}
//         </section>
//       </main>

//       <TransactionModal
//         open={addOpen}
//         onClose={() => setAddOpen(false)}
//       />

//       <TransactionEditModal
//         transaction={editingTransaction}
//         open={editingTransaction !== null}
//         onClose={() => setEditingTransaction(null)}
//       />

//       <TransactionDeleteModal
//         transaction={deletingTransaction}
//         open={deletingTransaction !== null}
//         onClose={() => setDeletingTransaction(null)}
//       />
//     </>
//   );
// }

// interface SummaryCardProps {
//   label: string;
//   value: number;
//   className?: string;
// }

// function SummaryCard({
//   label,
//   value,
//   className = "",
// }: SummaryCardProps) {
//   return (
//     <div className="rounded-2xl border bg-card p-5">
//       <p className="text-sm text-muted-foreground">{label}</p>

//       <p className={`mt-2 text-2xl font-bold ${className}`}>
//         {formatAmount(value).abbreviated}
//       </p>
//     </div>
//   );
// }

// interface TransactionRowProps {
//   transaction: Transaction;
//   balance?: {
//     before: number;
//     after: number;
//   };
//   onEdit: () => void;
//   onDelete: () => void;
// }

// function TransactionRow({
//   transaction,
//   balance,
//   onEdit,
//   onDelete,
// }: TransactionRowProps) {
//   const isIncome = transaction.type === "income";

//   const formattedDate = new Intl.DateTimeFormat("en-NG", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   }).format(new Date(transaction.date));

//   return (
//     <div className="p-4 sm:p-5">
//       <div className="flex items-start gap-3">
//         <div
//           className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
//             isIncome
//               ? "bg-emerald-100 text-emerald-700"
//               : "bg-rose-100 text-rose-700"
//           }`}
//         >
//           {isIncome ? (
//             <ArrowDownLeft className="h-5 w-5" />
//           ) : (
//             <ArrowUpRight className="h-5 w-5" />
//           )}
//         </div>

//         <div className="min-w-0 flex-1">
//           <div className="flex items-start justify-between gap-3">
//             <div className="min-w-0">
//               <p className="truncate font-medium">
//                 {transaction.description}
//               </p>

//               <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
//                 <span>{formattedDate}</span>

//                 {transaction.category && (
//                   <span className="capitalize">
//                     {transaction.category}
//                   </span>
//                 )}

//                 {transaction.goalId !== undefined && (
//                   <span className="text-primary">
//                     Goal contribution
//                   </span>
//                 )}
//               </div>
//             </div>

//             <p
//               className={`shrink-0 text-sm font-semibold ${
//                 isIncome ? "text-emerald-600" : "text-rose-600"
//               }`}
//             >
//               {isIncome ? "+" : "-"}
//               {formatAmount(transaction.amount).abbreviated}
//             </p>
//           </div>

//           {balance && (
//             <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
//               <span>
//                 Before: {formatAmount(balance.before).abbreviated}
//               </span>

//               <span>
//                 After:{" "}
//                 <span
//                   className={
//                     balance.after < 0
//                       ? "font-medium text-destructive"
//                       : "font-medium text-foreground"
//                   }
//                 >
//                   {formatAmount(balance.after).abbreviated}
//                 </span>
//               </span>
//             </div>
//           )}

//           <div className="mt-3 flex justify-end gap-1">
//             <button
//               type="button"
//               onClick={onEdit}
//               className="cursor-pointer rounded-lg border border-input px-3 py-1.5 text-xs font-medium hover:bg-muted"
//             >
//               Edit
//             </button>

//             <button
//               type="button"
//               onClick={onDelete}
//               className="cursor-pointer rounded-lg border border-destructive/20 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
//             >
//               Delete
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // "use client";

// // import { Pagination } from "@/components/ui/Pagination";
// // import { usePagination } from "@/hooks/use-pagination";
// // import { useTransactions } from "@/hooks/use-transactions";
// // import type { Transaction } from "@/lib/db/types/finance";
// // import { filterTransactions } from "@/lib/finance/filter-transactions";
// // import {
// //   DEFAULT_TRANSACTION_FILTERS,
// //   type TransactionFilters as Filters,
// // } from "@/lib/finance/transaction-filters";
// // import { formatAmount } from "@/utils";
// // import { ArrowDownLeft, ArrowUpRight, Plus, Receipt } from "lucide-react";
// // import { useMemo, useState } from "react";

// // import { TransactionDeleteModal } from "@/components/modals/TransactionDeleteModal";
// // import { TransactionEditModal } from "@/components/modals/TransactionEditModal";
// // import { TransactionModal } from "@/components/modals/TransactionModal";
// // import { EmptyState } from "@/components/shared/empty-state";
// // import { TransactionFilters } from "@/components/transactions/TransactionFilters";
// // import { calculateRunningBalances } from "@/lib/finance/running-balance";
// // import { useSettings } from "@/hooks/use-settings";

// // export default function TransactionsPage() {
// //   const transactions = useTransactions();

// //   const [filters, setFilters] = useState<Filters>(DEFAULT_TRANSACTION_FILTERS);

// //   const [addOpen, setAddOpen] = useState(false);
// //   const [editingTransaction, setEditingTransaction] =
// //     useState<Transaction | null>(null);
// //   const [deletingTransaction, setDeletingTransaction] =
// //     useState<Transaction | null>(null);
// //     const settings = useSettings();

// //   const filteredTransactions = useMemo(
// //     () => filterTransactions(transactions, filters),
// //     [transactions, filters],
// //   );

// // const runningBalances = useMemo(
// //   () =>
// //     calculateRunningBalances(
// //       transactions,
// //       settings?.openingBalance ?? 0,
// //     ),
// //   [transactions, settings?.openingBalance],
// // );

// //   const pagination = usePagination({
// //     data: filteredTransactions,
// //     pageSize: 10,
// //     resetKey: [
// //       filters.search,
// //       filters.type,
// //       filters.category,
// //       filters.month,
// //     ].join("|"),
// //   });

// //   const income = filteredTransactions
// //     .filter((transaction) => transaction.type === "income")
// //     .reduce((total, transaction) => total + transaction.amount, 0);

// //   const expenses = filteredTransactions
// //     .filter((transaction) => transaction.type === "expense")
// //     .reduce((total, transaction) => total + transaction.amount, 0);

// //   return (
// //     <>
// //       <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6 lg:p-8">
// //         <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
// //           <div>
// //             <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>

// //             <p className="mt-2 text-sm text-muted-foreground">
// //               Review and manage your recorded financial activity.
// //             </p>
// //           </div>

// //           <button
// //             type="button"
// //             onClick={() => setAddOpen(true)}
// //             className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
// //           >
// //             <Plus className="h-4 w-4" />
// //             Add transaction
// //           </button>
// //         </header>

// //         <TransactionFilters filters={filters} onChange={setFilters} />

// //         <div className="grid gap-4 sm:grid-cols-2">
// //           <SummaryCard
// //             label="Income"
// //             value={income}
// //             className="text-emerald-600"
// //           />

// //           <SummaryCard
// //             label="Expenses"
// //             value={expenses}
// //             className="text-rose-600"
// //           />
// //         </div>

// //         <section className="rounded-2xl border bg-card">
// //           <div className="border-b p-5">
// //             <h2 className="font-semibold">Transaction history</h2>

// //             <p className="mt-1 text-sm text-muted-foreground">
// //               {filteredTransactions?.length} transaction
// //               {filteredTransactions?.length === 1 ? "" : "s"} found
// //             </p>
// //           </div>

// //           {filteredTransactions?.length === 0 ? (
// //             <EmptyState
// //               icon={<Receipt className="h-6 w-6" />}
// //               title="No transactions found"
// //               description="Try changing your filters or add a new transaction."
// //             />
// //           ) : (
// //             <>
// //               <div className="divide-y">
// //                 {pagination?.paginatedData?.map((transaction) => (
// //                   <TransactionRow
// //                     key={transaction.id}
// //                     transaction={transaction}
// //                     onEdit={() => setEditingTransaction(transaction)}
// //                     onDelete={() => setDeletingTransaction(transaction)}
// //                   />
// //                 ))}
// //               </div>
// //               {filteredTransactions.length > 0 && (
// //                 <Pagination
// //                   page={pagination.page}
// //                   totalPages={pagination.totalPages}
// //                   hasNextPage={pagination.hasNextPage}
// //                   hasPreviousPage={pagination.hasPreviousPage}
// //                   onNext={pagination.nextPage}
// //                   onPrevious={pagination.previousPage}
// //                 />
// //               )}
// //             </>
// //           )}
// //         </section>
// //       </main>

// //       <TransactionModal open={addOpen} onClose={() => setAddOpen(false)} />

// //       <TransactionEditModal
// //         transaction={editingTransaction}
// //         open={editingTransaction !== null}
// //         onClose={() => setEditingTransaction(null)}
// //       />

// //       <TransactionDeleteModal
// //         transaction={deletingTransaction}
// //         open={deletingTransaction !== null}
// //         onClose={() => setDeletingTransaction(null)}
// //       />
// //     </>
// //   );
// // }

// // interface SummaryCardProps {
// //   label: string;
// //   value: number;
// //   className?: string;
// // }

// // function SummaryCard({ label, value, className = "" }: SummaryCardProps) {
// //   return (
// //     <div className="rounded-2xl border bg-card p-5">
// //       <p className="text-sm text-muted-foreground">{label}</p>

// //       <p className={`mt-2 text-2xl font-bold ${className}`}>
// //         {formatAmount(value).abbreviated}
// //       </p>
// //     </div>
// //   );
// // }

// // interface TransactionRowProps {
// //   transaction: Transaction;
// //   onEdit: () => void;
// //   onDelete: () => void;
// // }

// // function TransactionRow({
// //   transaction,
// //   onEdit,
// //   onDelete,
// // }: TransactionRowProps) {
// //   const isIncome = transaction.type === "income";

// //   const formattedDate = new Intl.DateTimeFormat("en-NG", {
// //     day: "numeric",
// //     month: "short",
// //     year: "numeric",
// //   }).format(new Date(transaction.date));

// //   return (
// //     <div className="p-4 sm:p-5">
// //       <div className="flex items-start gap-3">
// //         <div
// //           className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
// //             isIncome
// //               ? "bg-emerald-100 text-emerald-700"
// //               : "bg-rose-100 text-rose-700"
// //           }`}
// //         >
// //           {isIncome ? (
// //             <ArrowDownLeft className="h-5 w-5" />
// //           ) : (
// //             <ArrowUpRight className="h-5 w-5" />
// //           )}
// //         </div>

// //         <div className="min-w-0 flex-1">
// //           <div className="flex items-start justify-between gap-3">
// //             <div className="min-w-0">
// //               <p className="truncate font-medium">{transaction.description}</p>

// //               <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
// //                 <span>{formattedDate}</span>

// //                 {transaction.category && (
// //                   <span className="capitalize">{transaction.category}</span>
// //                 )}

// //                 {transaction.goalId !== undefined && (
// //                   <span className="text-primary">Goal contribution</span>
// //                 )}
// //               </div>
// //             </div>

// //             <p
// //               className={`shrink-0 text-sm font-semibold ${
// //                 isIncome ? "text-emerald-600" : "text-rose-600"
// //               }`}
// //             >
// //               {isIncome ? "+" : "-"}
// //               {formatAmount(transaction.amount).abbreviated}
// //             </p>
// //           </div>

// //           <div className="mt-3 flex justify-end gap-1">
// //             <button
// //               type="button"
// //               onClick={onEdit}
// //               className="cursor-pointer rounded-lg border border-input px-3 py-1.5 text-xs font-medium hover:bg-muted"
// //             >
// //               Edit
// //             </button>

// //             <button
// //               type="button"
// //               onClick={onDelete}
// //               className="cursor-pointer rounded-lg border border-destructive/20 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
// //             >
// //               Delete
// //             </button>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }
