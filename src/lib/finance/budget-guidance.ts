import type { BudgetCategoryPacing, BudgetPacingResult } from "./budget-pacing";

export type BudgetGuidanceLevel = "positive" | "info" | "warning" | "danger";

export type BudgetGuidanceType =
  | "no_budget"
  | "future_period"
  | "budget_exceeded"
  | "budget_under_pressure"
  | "spending_ahead_of_pace"
  | "spending_within_pace"
  | "remaining_allowance"
  | "no_remaining_allowance"
  | "category_over_pace"
  | "category_over_budget";

export interface BudgetExpectedSpendingBreakdown {
  category: BudgetCategoryPacing["category"];
  budget: number;
  weeksPerMonth: number;
  elapsedWeeks: number;
  weeklyTarget: number;
  expected: number;
}

export interface BudgetGuidanceEvidence {
  actual: number;
  expected: number | null;
  variance: number | null;
  budget: number;
  remaining: number;
  utilization: number | null;
  weeklyAllowance: number | null;
  remainingWeeks: number;
  elapsedWeeks: number;
  expectedSpendingBreakdown: BudgetExpectedSpendingBreakdown[];
}

export interface BudgetGuidanceCalculation {
  inputs: BudgetGuidanceEvidence;
  result: {
    variance: number | null;
    remaining: number;
    utilization: number | null;
  };
}

export interface BudgetGuidance {
  id: string;
  type: BudgetGuidanceType;
  level: BudgetGuidanceLevel;
  title: string;
  message: string;
  observation: string;
  evidence: BudgetGuidanceEvidence;
  reasoning: string;
  suggestedAction: string;
  constraint: string;
  decisionRule: string;
  calculation: BudgetGuidanceCalculation;
  reportingPeriod: string;
  category?: BudgetCategoryPacing["category"];
}

export interface BudgetGuidanceOptions {
  warningThreshold?: number;
}

const DEFAULT_WARNING_THRESHOLD = 80;

function formatCurrency(amount: number): string {
  return `₦${amount.toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  })}`;
}

function getCategoryLabel(category: BudgetCategoryPacing["category"]): string {
  const labels: Record<BudgetCategoryPacing["category"], string> = {
    food: "Food",
    transport: "Transport",
    data: "Data",
    family: "Family",
    miscellaneous: "Miscellaneous",
  };

  return labels[category];
}

function isValidOptionalNumber(value: number | null): boolean {
  return value === null || Number.isFinite(value);
}

function validatePacing(pacing: BudgetPacingResult): void {
  const totalValues = [
    pacing.totalBudget,
    pacing.totalActual,
    pacing.totalRemaining,
    pacing.remainingWeeks,
    pacing.elapsedWeeks,
  ];

  if (
    !totalValues.every(Number.isFinite) ||
    !isValidOptionalNumber(pacing.totalExpected) ||
    !isValidOptionalNumber(pacing.totalVariance) ||
    !isValidOptionalNumber(pacing.weeklyAllowance) ||
    !isValidOptionalNumber(pacing.dailyAllowance)
  ) {
    throw new Error("Invalid budget pacing values.");
  }

  if (
    pacing.totalActual < 0 ||
    pacing.remainingWeeks < 0 ||
    pacing.elapsedWeeks < 0 ||
    (pacing.totalExpected !== null && pacing.totalExpected < 0) ||
    (pacing.weeklyAllowance !== null && pacing.weeklyAllowance < 0) ||
    (pacing.dailyAllowance !== null && pacing.dailyAllowance < 0)
  ) {
    throw new Error("Invalid budget pacing values.");
  }

  for (const category of pacing.categories) {
    const categoryValues = [
      category.budget,
      category.actual,
      category.remaining,
    ];

    if (
      !categoryValues.every(Number.isFinite) ||
      !isValidOptionalNumber(category.expected) ||
      !isValidOptionalNumber(category.variance) ||
      !isValidOptionalNumber(category.weeksPerMonth) ||
      !isValidOptionalNumber(category.weeklyTarget) ||
      !isValidOptionalNumber(category.dailyAllowance) ||
      !isValidOptionalNumber(category.weeklyAllowance) ||
      category.budget < 0 ||
      category.actual < 0 ||
      (category.expected !== null && category.expected < 0) ||
      (category.weeksPerMonth !== null && category.weeksPerMonth <= 0) ||
      (category.weeklyTarget !== null && category.weeklyTarget < 0) ||
      (category.dailyAllowance !== null && category.dailyAllowance < 0) ||
      (category.weeklyAllowance !== null && category.weeklyAllowance < 0)
    ) {
      throw new Error(`Invalid budget pacing values for ${category.category}.`);
    }

    if (
      category.pacingAvailable &&
      (category.expected === null ||
        category.variance === null ||
        category.weeksPerMonth === null ||
        category.weeklyTarget === null)
    ) {
      throw new Error(`Incomplete pacing data for ${category.category}.`);
    }

    if (!category.pacingAvailable && category.expected !== null) {
      throw new Error(`Unexpected pacing data for ${category.category}.`);
    }
  }

  if (
    pacing.pacingAvailable &&
    (pacing.totalExpected === null || pacing.totalVariance === null)
  ) {
    throw new Error("Incomplete total budget pacing values.");
  }

  if (!pacing.pacingAvailable && pacing.totalExpected !== null) {
    throw new Error("Unexpected total budget pacing values.");
  }
}

function createEvidence(
  pacing: BudgetPacingResult,
  actual: number,
  expected: number | null,
  variance: number | null,
  budget: number,
  remaining: number,
  utilization: number | null,
  weeklyAllowance: number | null,
  remainingWeeks: number,
  category?: BudgetCategoryPacing["category"],
): BudgetGuidanceEvidence {
  const categories = pacing.categories.filter(
    (item) =>
      item.pacingAvailable &&
      (category === undefined || item.category === category),
  );

  return {
    actual,
    expected,
    variance,
    budget,
    remaining,
    utilization,
    weeklyAllowance,
    remainingWeeks,
    elapsedWeeks: pacing.elapsedWeeks,
    expectedSpendingBreakdown: categories.map((item) => ({
      category: item.category,
      budget: item.budget,
      weeksPerMonth: item.weeksPerMonth!,
      elapsedWeeks: pacing.elapsedWeeks,
      weeklyTarget: item.weeklyTarget!,
      expected: item.expected!,
    })),
  };
}

function createGuidance(
  pacing: BudgetPacingResult,
  recommendation: Omit<
    BudgetGuidance,
    "id" | "reportingPeriod" | "calculation"
  >,
): BudgetGuidance {
  return {
    ...recommendation,
    id: `${pacing.month}:${recommendation.type}:${recommendation.category ?? "total"}`,
    reportingPeriod: pacing.month,
    calculation: {
      inputs: recommendation.evidence,
      result: {
        variance: recommendation.evidence.variance,
        remaining: recommendation.evidence.remaining,
        utilization: recommendation.evidence.utilization,
      },
    },
  };
}

export function generateBudgetGuidance(
  pacing: BudgetPacingResult,
  options: BudgetGuidanceOptions = {},
): BudgetGuidance[] {
  validatePacing(pacing);

  const warningThreshold =
    options.warningThreshold ?? DEFAULT_WARNING_THRESHOLD;

  if (
    !Number.isFinite(warningThreshold) ||
    warningThreshold < 0 ||
    warningThreshold > 100
  ) {
    throw new Error("Invalid budget warning threshold.");
  }

  const utilization =
    pacing.totalBudget > 0
      ? (pacing.totalActual / pacing.totalBudget) * 100
      : null;

  const totalEvidence = createEvidence(
    pacing,
    pacing.totalActual,
    pacing.totalExpected,
    pacing.totalVariance,
    pacing.totalBudget,
    pacing.totalRemaining,
    utilization,
    pacing.weeklyAllowance,
    pacing.remainingWeeks,
  );

  // Rule A: No budget.
  if (pacing.totalBudget <= 0) {
    return [
      createGuidance(pacing, {
        type: "no_budget",
        level: "info",
        title: "No budget set",
        message:
          "Set a monthly budget to start tracking your spending and receive budget guidance.",
        observation: "No positive monthly budget has been allocated.",
        evidence: totalEvidence,
        reasoning:
          "Budget performance cannot be meaningfully evaluated without a positive budget allocation.",
        suggestedAction:
          "Create a monthly budget and allocate amounts to your spending categories.",
        constraint:
          "Budget performance recommendations will remain unavailable until a valid budget is set.",
        decisionRule: "totalBudget <= 0",
      }),
    ];
  }

  // Rule B: Future budget period.
  if (pacing.elapsedDays === 0) {
    return [
      createGuidance(pacing, {
        type: "future_period",
        level: "info",
        title: "Your budget period hasn't started",
        message:
          "Your selected budget month is still ahead. Spending guidance will become available when the period begins.",
        observation: "The selected reporting period has not started.",
        evidence: totalEvidence,
        reasoning:
          "There is no elapsed reporting period against which actual spending can be evaluated.",
        suggestedAction:
          "Review your allocations and prepare for the upcoming budget period.",
        constraint:
          "Spending pace and allowance recommendations are not meaningful before the period begins.",
        decisionRule: "elapsedDays === 0",
      }),
    ];
  }

  const guidance: BudgetGuidance[] = [];

  // Rule C: Budget exceeded.
  // This is a factual comparison and does not require a spending breakdown.
  if (pacing.totalRemaining < 0) {
    guidance.push(
      createGuidance(pacing, {
        type: "budget_exceeded",
        level: "danger",
        title: "Monthly budget exceeded",
        message: `You've exceeded your monthly budget by ${formatCurrency(
          Math.abs(pacing.totalRemaining),
        )}. Review non-essential spending and your remaining obligations.`,
        observation:
          "Your recorded spending has exceeded your monthly allocation.",
        evidence: totalEvidence,
        reasoning: `Your spending is ${formatCurrency(
          Math.abs(pacing.totalRemaining),
        )} above the allocated budget.`,
        suggestedAction:
          "Review non-essential spending, upcoming expenses and outstanding obligations.",
        constraint:
          "Your monthly budget remains the spending limit. Exceeding the allocation is independent of your spending pattern.",
        decisionRule: "totalRemaining < 0",
      }),
    );
  } else if (pacing.totalRemaining === 0) {
    // Rule D: Fully used budget.
    guidance.push(
      createGuidance(pacing, {
        type: "no_remaining_allowance",
        level: "danger",
        title: "No budget remaining",
        message:
          "Your monthly allocation has been fully used. Avoid additional spending in these budget categories where possible.",
        observation:
          "Your monthly budget has been fully used by recorded spending.",
        evidence: totalEvidence,
        reasoning:
          "Actual spending is equal to the total monthly budget, leaving no remaining allocation.",
        suggestedAction:
          "Avoid further discretionary spending in the affected budget categories.",
        constraint: "Any additional spending will exceed the monthly budget.",
        decisionRule: "totalRemaining === 0",
      }),
    );
  } else if (pacing.pacingAvailable) {
    // Overall pace guidance is only valid when all budgeted categories
    // have a defined spending pattern.
    const totalVariance = pacing.totalVariance!;

    if (
      totalVariance > 0 &&
      utilization !== null &&
      utilization >= warningThreshold
    ) {
      guidance.push(
        createGuidance(pacing, {
          type: "budget_under_pressure",
          level: "danger",
          title: "Budget is under pressure",
          message: `You've used ${utilization.toFixed(
            0,
          )}% of your monthly budget and are spending ${formatCurrency(
            totalVariance,
          )} ahead of pace. Review upcoming expenses.`,
          observation:
            "Spending is ahead of expected pace and budget utilization has reached the warning threshold.",
          evidence: totalEvidence,
          reasoning: `Actual spending exceeds expected spending by ${formatCurrency(
            totalVariance,
          )}, while utilization is ${utilization.toFixed(
            1,
          )}%, above the ${warningThreshold}% warning threshold.`,
          suggestedAction:
            "Review upcoming expenses and reduce non-essential spending to protect the remaining allocation.",
          constraint: `${formatCurrency(
            pacing.totalRemaining,
          )} remains in the monthly budget. The remaining allocation is not additional money.`,
          decisionRule: `totalVariance > 0 && utilization >= ${warningThreshold} && totalRemaining >= 0`,
        }),
      );
    } else if (totalVariance > 0) {
      guidance.push(
        createGuidance(pacing, {
          type: "spending_ahead_of_pace",
          level: "warning",
          title: "Spending is ahead of pace",
          message: `You've spent ${formatCurrency(
            totalVariance,
          )} more than your estimated spending pace. Review your remaining allocation and adjust spending if necessary.`,
          observation: "Your spending is ahead of its expected pace.",
          evidence: totalEvidence,
          reasoning: `Actual spending exceeds expected spending by ${formatCurrency(
            totalVariance,
          )}, but your total monthly allocation has not been exceeded.`,
          suggestedAction:
            "Review upcoming expenses and consider reducing discretionary spending.",
          constraint: `${formatCurrency(
            pacing.totalRemaining,
          )} remains in your monthly allocation. Being ahead of pace does not mean your budget has been exceeded.`,
          decisionRule:
            "totalVariance > 0 && utilization < warningThreshold && totalRemaining >= 0",
        }),
      );
    } else {
      guidance.push(
        createGuidance(pacing, {
          type: "spending_within_pace",
          level: "positive",
          title: "Spending is within pace",
          message:
            "Your recorded spending is within your estimated budget pace. Keep tracking expenses and use your remaining allocation responsibly.",
          observation: "Your spending is equal to or below expected pace.",
          evidence: totalEvidence,
          reasoning:
            "Actual spending has not exceeded the expected spending for the elapsed period.",
          suggestedAction:
            "Continue tracking expenses and maintain your current spending discipline.",
          constraint:
            "Remaining allocations are still subject to your monthly budget limit and upcoming obligations.",
          decisionRule: "totalVariance <= 0 && totalRemaining >= 0",
        }),
      );
    }

    // Only provide this guide when a spending pattern has been supplied.
    if (
      pacing.pacingAvailable &&
      pacing.remainingWeeks > 0 &&
      pacing.totalRemaining > 0 &&
      pacing.weeklyAllowance !== null
    ) {
      guidance.push(
        createGuidance(pacing, {
          type: "remaining_allowance",
          level: "info",
          title: "Your remaining weekly allowance",
          message: `You have ${formatCurrency(
            pacing.totalRemaining,
          )} remaining. Your flexible weekly spending guide is ${formatCurrency(
            pacing.weeklyAllowance,
          )} across the remaining ${pacing.remainingWeeks.toFixed(1)} weeks.`,
          observation:
            "You still have budget available for the rest of the month.",
          evidence: totalEvidence,
          reasoning:
            "The remaining allocation is distributed across the remaining weeks as an indicative planning guide.",
          suggestedAction:
            "Use this figure as a flexible planning reference alongside your category breakdowns.",
          constraint:
            "This is a planning guide, not additional budget. Total spending must remain within the monthly allocation.",
          decisionRule:
            "pacingAvailable && totalRemaining > 0 && remainingWeeks > 0 && weeklyAllowance !== null",
        }),
      );
    }
  }

  // Category-specific guidance.
  // Over-budget warnings are factual and do not require pacing data.
  // Over-pace warnings require a valid category breakdown.
  for (const category of pacing.categories) {
    if (category.budget <= 0) continue;

    const label = getCategoryLabel(category.category);
    const categoryUtilization = (category.actual / category.budget) * 100;

    const isOverBudget = category.status === "over_budget";
    const isOverPace =
      category.status === "over_pace" &&
      category.pacingAvailable &&
      category.expected !== null &&
      category.variance !== null;

    if (!isOverBudget && !isOverPace) continue;

    const evidence = createEvidence(
      pacing,
      category.actual,
      category.expected,
      category.variance,
      category.budget,
      category.remaining,
      categoryUtilization,
      category.weeklyAllowance,
      pacing.remainingWeeks,
      category.category,
    );

    if (isOverBudget) {
      guidance.push(
        createGuidance(pacing, {
          type: "category_over_budget",
          level: "danger",
          title: `${label} budget exceeded`,
          message: `You've exceeded your ${label.toLowerCase()} budget by ${formatCurrency(
            Math.abs(category.remaining),
          )}. Review further spending in this category.`,
          observation: `${label} spending has exceeded its allocated budget.`,
          evidence,
          reasoning: `Actual ${label.toLowerCase()} spending is ${formatCurrency(
            category.actual,
          )}, against an allocation of ${formatCurrency(category.budget)}.`,
          suggestedAction:
            "Reduce or pause non-essential spending in this category and review upcoming expenses.",
          constraint: `The ${label.toLowerCase()} allocation has been exceeded by ${formatCurrency(
            Math.abs(category.remaining),
          )}.`,
          decisionRule:
            "category.status === 'over_budget' && category.budget > 0",
          category: category.category,
        }),
      );

      continue;
    }

    guidance.push(
      createGuidance(pacing, {
        type: "category_over_pace",
        level: "warning",
        title: `${label} spending is ahead of pace`,
        message: `You've spent ${formatCurrency(
          category.variance!,
        )} more than the estimated ${label.toLowerCase()} pace. ${formatCurrency(
          Math.max(category.remaining, 0),
        )} remains in this category.`,
        observation: `${label} spending is ahead of its expected pace.`,
        evidence,
        reasoning: `Actual spending is ${formatCurrency(
          category.actual,
        )}, compared with expected spending of ${formatCurrency(
          category.expected!,
        )}. This is a variance of ${formatCurrency(category.variance!)}.`,
        suggestedAction: `Review upcoming ${label.toLowerCase()} expenses and adjust discretionary spending where possible.`,
        constraint: `${formatCurrency(
          Math.max(category.remaining, 0),
        )} remains in the monthly ${label.toLowerCase()} allocation. The monthly category budget remains the limit.`,
        decisionRule:
          "category.status === 'over_pace' && category.pacingAvailable && category.budget > 0",
        category: category.category,
      }),
    );
  }

  return guidance;
}
