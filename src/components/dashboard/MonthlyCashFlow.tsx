import type { Transaction } from "@/lib/db/types/finance";
import { formatAmount } from "@/utils";

interface MonthlyCashFlowProps {
  transactions: Transaction[];
  selectedMonth: string;
}

interface MonthSummary {
  month: string;
  label: string;
  income: number;
  expenses: number;
}

function getLastSixMonths(selectedMonth: string): MonthSummary[] {
  const [year, month] = selectedMonth.split("-").map(Number);

  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 1 - (5 - index), 1);

    return {
      month: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("en-NG", {
        month: "short",
      }).format(date),
      income: 0,
      expenses: 0,
    };
  });
}

export function MonthlyCashFlow({
  transactions,
  selectedMonth,
}: MonthlyCashFlowProps) {
  const months = getLastSixMonths(selectedMonth);

  for (const transaction of transactions) {
    const transactionMonth = transaction.date.slice(0, 7);
    const summary = months.find((item) => item.month === transactionMonth);

    if (!summary) continue;

    if (transaction.type === "income") {
      summary.income += transaction.amount;
    } else {
      summary.expenses += transaction.amount;
    }
  }

  const maxValue = Math.max(
    ...months.flatMap((item) => [item.income, item.expenses]),
    1,
  );

  const chartHeight = 140;
  const baseline = 165;

  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="mb-5">
        <h2 className="font-semibold">Monthly cash flow</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Income compared with expenses over six months
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-5 text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
          Income
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
          Expenses
        </div>
      </div>

      <div className="w-full flex items-center justify-center  overflow-hidden">
        <svg
          viewBox="0 0 600 205"
          className="h-auto w-full"
          role="img"
          aria-label="Monthly income and expenses for the last six months"
        >
          <line
            x1="20"
            y1={baseline}
            x2="585"
            y2={baseline}
            stroke="currentColor"
            opacity="0.2"
          />

          {months?.map((item, index) => {
            const groupX = 35 + index * 94;
            const incomeHeight = (item.income / maxValue) * chartHeight;
            const expenseHeight = (item.expenses / maxValue) * chartHeight;

            return (
              <g key={item.month}>
                <rect
                  x={groupX}
                  y={baseline - incomeHeight}
                  width="25"
                  height={incomeHeight}
                  rx="4"
                  fill="#16a34a"
                />

                <rect
                  x={groupX + 30}
                  y={baseline - expenseHeight}
                  width="25"
                  height={expenseHeight}
                  rx="4"
                  fill="#e11d48"
                />

                <text
                  x={groupX + 27}
                  y="190"
                  textAnchor="middle"
                  fontSize="12"
                  fill="currentColor"
                  opacity="0.7"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-3 border-t pt-4">
        <div>
          <p className="text-xs text-muted-foreground">Selected month income</p>
          <p className="mt-1 font-semibold text-emerald-600">
            {
              formatAmount(
                months.find((item) => item.month === selectedMonth)?.income ??
                  0,
              ).abbreviated
            }
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">
            Selected month expenses
          </p>
          <p className="mt-1 font-semibold text-rose-600">
            {
              formatAmount(
                months.find((item) => item.month === selectedMonth)?.expenses ??
                  0,
              ).abbreviated
            }
          </p>
        </div>
      </div>
    </section>
  );
}
