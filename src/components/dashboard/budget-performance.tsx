import type { BudgetGuidance } from "@/lib/finance/budget-guidance";
import type {
  BudgetCategoryPacing,
  BudgetPacingResult,
  BudgetPacingStatus,
} from "@/lib/finance/budget-pacing";
import { Accordion } from "../accordion/Accordion";

interface BudgetPerformanceProps {
  pacing: BudgetPacingResult;
  guidance: BudgetGuidance[];
}

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

const categoryLabels: Record<BudgetCategoryPacing["category"], string> = {
  food: "Food",
  transport: "Transport",
  data: "Data",
  family: "Family Support",
  miscellaneous: "Miscellaneous",
};

const statusLabels: Record<BudgetPacingStatus, string> = {
  unavailable: "Pacing unavailable",
  under_pace: "Below expected pace",
  on_track: "On track",
  over_pace: "Above expected pace",
  over_budget: "Budget exceeded",
};

const statusStyles: Record<BudgetPacingStatus, string> = {
  unavailable: "bg-gray-100 text-gray-600",
  under_pace: "bg-emerald-50 text-emerald-700",
  on_track: "bg-blue-50 text-blue-700",
  over_pace: "bg-amber-50 text-amber-700",
  over_budget: "bg-red-50 text-red-700",
};

const progressStyles: Record<BudgetPacingStatus, string> = {
  unavailable: "bg-gray-400",
  under_pace: "bg-emerald-500",
  on_track: "bg-blue-500",
  over_pace: "bg-amber-500",
  over_budget: "bg-red-500",
};

const guidanceStyles = {
  positive: "border-emerald-200 bg-emerald-50",
  info: "border-blue-200 bg-blue-50",
  warning: "border-amber-200 bg-amber-50",
  danger: "border-red-200 bg-red-50",
};

const guidanceLabels = {
  positive: "Positive",
  info: "Information",
  warning: "Warning",
  danger: "Important",
};

function formatAmount(amount: number): string {
  return currencyFormatter.format(amount);
}

function formatOptionalAmount(amount: number | null): string {
  return amount === null ? "Not available" : formatAmount(amount);
}

function formatPercentage(value: number | null): string {
  return value === null ? "N/A" : `${value.toFixed(1)}%`;
}

function CategoryProgress({ category }: { category: BudgetCategoryPacing }) {
  const percentage =
    category.budget > 0 ? (category.actual / category.budget) * 100 : 0;

  const progressWidth = Math.min(Math.max(percentage, 0), 100);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium text-gray-900">
            {categoryLabels[category.category]}
          </p>

          <p className="text-sm text-gray-500">
            {formatAmount(category.actual)} of {formatAmount(category.budget)}
          </p>
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            statusStyles[category.status]
          }`}
        >
          {statusLabels[category.status]}
        </span>
      </div>

      <div
        className="h-2 overflow-hidden rounded-full bg-gray-100"
        role="progressbar"
        aria-label={`${categoryLabels[category.category]} budget usage`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(Math.round(percentage), 100)}
      >
        <div
          className={`h-full rounded-full transition-all ${
            progressStyles[category.status]
          }`}
          style={{ width: `${progressWidth}%` }}
        />
      </div>

      <div className="flex flex-wrap justify-between gap-2 text-xs text-gray-500">
        {category.pacingAvailable && (
          <span>
            Expected by now: {formatOptionalAmount(category.expected)}
          </span>
        )}

        <span>
          {category.remaining >= 0
            ? `${formatAmount(category.remaining)} remaining`
            : `${formatAmount(Math.abs(category.remaining))} over budget`}
        </span>
      </div>

      {!category.pacingAvailable && (
        <p className="text-xs text-gray-500">
          {category.status === "over_budget"
            ? "Your spending has exceeded this category's monthly allocation. A spending schedule is not configured, so no pace comparison is available."
            : "This is a monthly spending limit. Add a formula-based breakdown to assess spending pace."}
        </p>
      )}

      {category.pacingAvailable &&
        category.remaining > 0 &&
        category.weeklyAllowance !== null && (
          <p className="text-xs text-gray-500">
            Flexible weekly guide: {formatAmount(category.weeklyAllowance)}
          </p>
        )}
      <CategoryPacingDetails category={category} />
    </div>
  );
}

function CategoryPacingDetails({
  category,
}: {
  category: BudgetCategoryPacing;
}) {
  if (
    !category.pacingAvailable ||
    category.weeksPerMonth === null ||
    category.elapsedWeeks === null ||
    category.weeklyTarget === null ||
    category.expected === null
  ) {
    return null;
  }

  const isCapped = category.expected >= category.budget;

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
      <p className="text-xs font-semibold text-gray-700">
        How expected spending is calculated
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <dt className="text-xs text-gray-500">Monthly allocation</dt>
          <dd className="mt-1 text-sm font-medium text-gray-900">
            {formatAmount(category.budget)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-gray-500">Spending frequency</dt>
          <dd className="mt-1 text-sm font-medium text-gray-900">
            {category.weeksPerMonth.toFixed(2)} weeks
          </dd>
        </div>

        <div>
          <dt className="text-xs text-gray-500">Elapsed weeks</dt>
          <dd className="mt-1 text-sm font-medium text-gray-900">
            {category?.elapsedWeeks?.toFixed(2)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-gray-500">Weekly target</dt>
          <dd className="mt-1 text-sm font-medium text-gray-900">
            {formatAmount(category.weeklyTarget)}
          </dd>
        </div>
      </dl>

      <div className="mt-3 rounded-md bg-white p-3">
        {/* <p className="text-xs font-medium text-gray-600">Calculation</p>

        <code className="mt-2 block wrap-break-word text-xs leading-relaxed text-gray-700">
          min(
          {formatAmount(category.budget)}, ({formatAmount(category.budget)} ÷{" "}
          {category.weeksPerMonth.toFixed(2)}) ×{" "}
          {category.elapsedWeeks.toFixed(2)})
        </code> */}

        <div className="mt-2 border-t border-gray-100 pt-2">
          <p className="text-xs text-gray-500">Expected spending by now</p>
          <p className="mt-1 text-sm font-semibold text-gray-900">
            {formatAmount(category.expected)}
          </p>
        </div>
      </div>

      {isCapped && (
        <p className="mt-2 text-xs leading-relaxed text-amber-700">
          The calculated expected amount has reached the monthly allocation.
          Expected spending cannot exceed the category's monthly budget.
        </p>
      )}
    </div>
  );
}

function ExpectedSpendingBreakdown({ item }: { item: BudgetGuidance }) {
  const breakdown = item.evidence.expectedSpendingBreakdown;

  if (breakdown.length === 0) {
    return null;
  }

  const isOverallBreakdown = breakdown.length > 1;

  return (
    <div className="space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-gray-900">
          Why this expected spending?
        </h4>

        <p className="mt-1 text-xs leading-relaxed text-gray-600">
          Expected spending is calculated separately for each category using its
          monthly allocation and configured spending frequency. The weekly
          target is multiplied by the elapsed weeks, and the result is capped at
          the category's monthly allocation. Categories without a formula-based
          breakdown are excluded from pacing calculations.
        </p>
      </div>

      {isOverallBreakdown && (
        <div className="rounded-lg border border-gray-200 bg-white/70 p-3">
          <p className="text-sm font-medium text-gray-800">
            How the overall expected amount is calculated
          </p>

          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            Each category has its own expected spending estimate. The overall
            expected spending is the sum of those category estimates, rather
            than one calculation using a single monthly budget.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {breakdown.map((entry) => {
          const isCapped = entry.expected >= entry.budget;

          return (
            <div
              key={entry.category}
              className="space-y-3 rounded-lg border border-gray-200 bg-white/70 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-gray-900">
                  {categoryLabels[entry.category]}
                </p>

                <p className="text-sm font-semibold text-gray-900">
                  {formatAmount(entry.expected)}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-xs text-gray-500">Monthly allocation</dt>
                  <dd className="mt-1 text-sm font-medium text-gray-900">
                    {formatAmount(entry.budget)}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-gray-500">Weeks per month</dt>
                  <dd className="mt-1 text-sm font-medium text-gray-900">
                    {entry.weeksPerMonth.toFixed(2)}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-gray-500">Elapsed weeks</dt>
                  <dd className="mt-1 text-sm font-medium text-gray-900">
                    {entry.elapsedWeeks.toFixed(2)}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-gray-500">Weekly target</dt>
                  <dd className="mt-1 text-sm font-medium text-gray-900">
                    {formatAmount(entry.weeklyTarget)}
                  </dd>
                </div>
              </dl>

              <div className="rounded-md bg-gray-100 p-3">
                {/* <p className="text-xs font-medium text-gray-600">
                  Expected spending calculation
                </p>

                <code className="mt-2 block wrap-break-word text-xs leading-relaxed text-gray-700">
                  min(
                  {formatAmount(entry.budget)}, ({formatAmount(entry.budget)} ÷{" "}
                  {entry.weeksPerMonth.toFixed(2)}) ×{" "}
                  {entry.elapsedWeeks.toFixed(2)})
                </code> */}

                <div className="mt-2 border-t border-gray-200 pt-2">
                  <p className="text-xs text-gray-500">
                    Expected for this category
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatAmount(entry.expected)}
                  </p>
                </div>
              </div>

              {isCapped && (
                <p className="text-xs leading-relaxed text-amber-700">
                  The calculated expected amount has reached the monthly
                  allocation. Expected spending cannot exceed the
                  category&apos;s monthly budget.
                </p>
              )}
            </div>
          );
        })}
      </div>

      {isOverallBreakdown && (
        <div className="rounded-lg bg-gray-100 p-3">
          <p className="text-xs font-medium text-gray-600">
            Overall expected spending
          </p>

          <p className="mt-1 text-sm font-semibold text-gray-900">
            {breakdown.map((entry) => formatAmount(entry.expected)).join(" + ")}
            {" = "}
            {formatAmount(
              breakdown.reduce((total, entry) => total + entry.expected, 0),
            )}
          </p>
        </div>
      )}
    </div>
  );
}

function RecommendationEvidence({ item }: { item: BudgetGuidance }) {
  const { evidence } = item;

  const evidenceItems = [
    {
      label: "Actual spending",
      value: formatAmount(evidence.actual),
    },
    {
      label: "Expected spending",
      value: formatOptionalAmount(evidence.expected),
    },
    {
      label: "Variance",
      value: formatOptionalAmount(evidence.variance),
    },
    {
      label: "Monthly budget",
      value: formatAmount(evidence.budget),
    },
    {
      label: "Remaining allocation",
      value: formatAmount(evidence.remaining),
    },
    {
      label: "Budget utilization",
      value: formatPercentage(evidence.utilization),
    },
    {
      label: "Weekly allowance",
      value: formatOptionalAmount(evidence.weeklyAllowance),
    },
    {
      label: "Remaining weeks",
      value: evidence.remainingWeeks.toFixed(1),
    },
  ];

  return (
    <div className="space-y-4 border-t border-gray-200/80 pt-4">
      <div>
        <h4 className="text-sm font-semibold text-gray-900">
          Supporting figures
        </h4>

        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {evidenceItems.map((entry) => (
            <div key={entry.label} className="rounded-lg bg-white/70 p-3">
              <dt className="text-xs text-gray-500">{entry.label}</dt>
              <dd className="mt-1 text-sm font-semibold text-gray-900">
                {entry.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <ExpectedSpendingBreakdown item={item} />

      <div>
        <h4 className="text-sm font-semibold text-gray-900">
          Why this recommendation?
        </h4>

        <div className="mt-3 space-y-3 text-sm">
          <div>
            <p className="font-medium text-gray-700">Observation</p>
            <p className="mt-1 leading-relaxed text-gray-600">
              {item.observation}
            </p>
          </div>

          <div>
            <p className="font-medium text-gray-700">Reasoning</p>
            <p className="mt-1 leading-relaxed text-gray-600">
              {item.reasoning}
            </p>
          </div>

          <div>
            <p className="font-medium text-gray-700">Suggested action</p>
            <p className="mt-1 leading-relaxed text-gray-600">
              {item.suggestedAction}
            </p>
          </div>

          <div>
            <p className="font-medium text-gray-700">Constraint</p>
            <p className="mt-1 leading-relaxed text-gray-600">
              {item.constraint}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-gray-100 p-3">
        <p className="text-xs font-medium text-gray-600">Decision rule</p>

        <code className="mt-1 block wrap-break-word text-xs text-gray-700">
          {item.decisionRule}
        </code>

        <p className="mt-2 text-xs text-gray-500">
          Reporting period: {item.reportingPeriod}
        </p>
      </div>
    </div>
  );
}

function SpendingRecommendation({ item }: { item: BudgetGuidance }) {
  return (
    <Accordion
      buttonClassName={`${guidanceStyles[item.level]}`}
      title={
        <div className="flex flex-wrap items-center gap-2">
          <span>{item.title}</span>
          <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-medium text-gray-600">
            {guidanceLabels[item.level]}
          </span>
        </div>
      }
      desc={item.message}
    >
      <div className={`rounded-lg border p-4 ${guidanceStyles[item.level]}`}>
        <RecommendationEvidence item={item} />
      </div>
    </Accordion>
  );
}

export function BudgetPerformance({
  pacing,
  guidance,
}: BudgetPerformanceProps) {
  const categories = pacing.categories.filter(
    (category) => category.budget > 0,
  );

  const categoriesMissingBreakdown = categories.filter(
    (category) => !category.pacingAvailable,
  );

  const missingBreakdownLabels = categoriesMissingBreakdown.map(
    (category) => categoryLabels[category.category],
  );

  const utilization =
    pacing.totalBudget > 0
      ? (pacing.totalActual / pacing.totalBudget) * 100
      : null;

  const progressWidth =
    utilization === null ? 0 : Math.min(Math.max(utilization, 0), 100);

  const canShowWeeklyAllowance =
    pacing.pacingAvailable &&
    pacing.weeklyAllowance !== null &&
    pacing.totalBudget > 0 &&
    pacing.totalRemaining > 0 &&
    pacing.remainingWeeks > 0;

  return (
    <section
      data-testid="budget-performance"
      className="space-y-6 rounded-xl border border-gray-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Budget Performance
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your spending progress for {pacing.month}
          </p>
        </div>

        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
          As of day {pacing.elapsedDays} of {pacing.daysInMonth}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Total budget</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">
            {pacing.totalBudget <= 0
              ? "No budget set"
              : formatAmount(pacing.totalBudget)}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Actual spending</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">
            {formatAmount(pacing.totalActual)}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Expected spending</p>

          <p className="mt-1 text-xl font-semibold text-gray-900">
            {formatOptionalAmount(pacing.totalExpected)}
          </p>

          {!pacing.pacingAvailable && (
            <div className="mt-2 space-y-1">
              {missingBreakdownLabels.length > 0 ? (
                <>
                  <p className="text-xs text-gray-600">
                    Overall pacing is unavailable because these categories need
                    formula-based spending breakdowns:
                  </p>

                  <p className="text-xs font-medium text-amber-700">
                    {missingBreakdownLabels.join(", ")}
                  </p>
                </>
              ) : (
                <p className="text-xs text-gray-500">
                  Overall pacing cannot currently be calculated. Check your
                  budget breakdown configuration.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500">Remaining budget</p>
          <p
            className={`mt-1 text-xl font-semibold ${
              pacing.totalRemaining < 0 ? "text-red-600" : "text-gray-900"
            }`}
          >
            {formatAmount(pacing.totalRemaining)}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between gap-2 text-sm">
          <span className="font-medium text-gray-700">Budget utilization</span>

          <span className="text-gray-500">{formatPercentage(utilization)}</span>
        </div>

        <div
          className="h-2 overflow-hidden rounded-full bg-gray-100"
          role="progressbar"
          aria-label="Total budget utilization"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressWidth}
        >
          <div
            className={`h-full rounded-full ${
              pacing.totalRemaining < 0
                ? "bg-red-500"
                : utilization !== null && utilization >= 80
                  ? "bg-amber-500"
                  : "bg-purple-600"
            }`}
            style={{ width: `${progressWidth}%` }}
          />
        </div>
      </div>

      {canShowWeeklyAllowance && (
        <div className="rounded-lg border border-purple-100 bg-purple-50 p-4">
          <p className="text-sm text-purple-700">
            Flexible weekly spending guide
          </p>

          <p className="mt-1 text-2xl font-semibold text-purple-900">
            {formatAmount(pacing.weeklyAllowance!)}
          </p>

          <p className="mt-1 text-xs text-purple-700">
            This divides your remaining {formatAmount(pacing.totalRemaining)}{" "}
            across {pacing.remainingWeeks.toFixed(1)} remaining weeks. It is a
            suggested planning limit, not a prediction of your spending pattern
            or additional budget. Your monthly allocation remains the spending
            limit.
          </p>
        </div>
      )}

      <div className="space-y-5">
        <h3 className="font-semibold text-gray-900">Category breakdown</h3>

        {categories.length > 0 ? (
          categories.map((category) => (
            <CategoryProgress key={category.category} category={category} />
          ))
        ) : (
          <p className="text-sm text-gray-500">
            No category budgets have been set for this month.
          </p>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="font-semibold text-gray-900">Spending coach</h3>

          <p className="mt-1 text-sm text-gray-500">
            Recommendations based on your recorded spending and budget
            performance. Open a recommendation to understand the figures and
            decision behind it.
          </p>
        </div>

        {guidance.length > 0 ? (
          <div className="space-y-3">
            {guidance.map((item) => (
              <SpendingRecommendation key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            Your spending coach will provide guidance as you record expenses.
          </p>
        )}
      </div>
    </section>
  );
}
