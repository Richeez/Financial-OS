import { describe, expect, it } from "vitest";

import { generateBudgetGuidance } from "@/lib/finance/budget-guidance";
import type { BudgetPacingResult } from "@/lib/finance/budget-pacing";

function createPacing(
  overrides: Partial<BudgetPacingResult> = {},
): BudgetPacingResult {
  const elapsedWeeks = 15 / 7;
  const weeksPerMonth = 4.33;

  const foodBudget = 50000;
  const foodWeeklyTarget = foodBudget / weeksPerMonth;
  const foodExpected = Math.min(foodBudget, foodWeeklyTarget * elapsedWeeks);

  const transportBudget = 50000;
  const transportWeeklyTarget = transportBudget / weeksPerMonth;
  const transportExpected = Math.min(
    transportBudget,
    transportWeeklyTarget * elapsedWeeks,
  );

  return {
    month: "2026-12",
    asOfDate: "2026-12-15",
    daysInMonth: 31,
    elapsedDays: 15,
    remainingDays: 16,
    elapsedWeeks,
    remainingWeeks: 16 / 7,
    totalBudget: 100000,
    totalActual: 40000,
    totalExpected: foodExpected + transportExpected,
    totalRemaining: 60000,
    totalVariance: 40000 - (foodExpected + transportExpected),
    dailyAllowance: 3750,
    weeklyAllowance: 26250,
    pacingAvailable: true,
    categories: [
      {
        category: "food",
        budget: foodBudget,
        actual: 30000,
        expected: foodExpected,
        remaining: 20000,
        variance: 30000 - foodExpected,
        weeksPerMonth,
        elapsedWeeks,
        weeklyTarget: foodWeeklyTarget,
        dailyAllowance: 1250,
        weeklyAllowance: 8750,
        pacingAvailable: true,
        status: "over_pace",
      },
      {
        category: "transport",
        budget: transportBudget,
        actual: 10000,
        expected: transportExpected,
        remaining: 40000,
        variance: 10000 - transportExpected,
        weeksPerMonth,
        elapsedWeeks,
        weeklyTarget: transportWeeklyTarget,
        dailyAllowance: 2500,
        weeklyAllowance: 17500,
        pacingAvailable: true,
        status: "under_pace",
      },
    ],
    ...overrides,
  };
}

function createFixedAllocationPacing(
  overrides: Partial<BudgetPacingResult> = {},
): BudgetPacingResult {
  return createPacing({
    totalExpected: null,
    totalVariance: null,
    dailyAllowance: null,
    weeklyAllowance: null,
    pacingAvailable: false,
    categories: [
      {
        category: "food",
        budget: 50000,
        actual: 30000,
        expected: null,
        remaining: 20000,
        variance: null,
        weeksPerMonth: null,
        elapsedWeeks: null,
        weeklyTarget: null,
        dailyAllowance: null,
        weeklyAllowance: null,
        pacingAvailable: false,
        status: "unavailable",
      },
      {
        category: "transport",
        budget: 50000,
        actual: 10000,
        expected: null,
        remaining: 40000,
        variance: null,
        weeksPerMonth: null,
        elapsedWeeks: null,
        weeklyTarget: null,
        dailyAllowance: null,
        weeklyAllowance: null,
        pacingAvailable: false,
        status: "unavailable",
      },
    ],
    ...overrides,
  });
}

describe("generateBudgetGuidance", () => {
  it("returns a message when no budget is set", () => {
    const result = generateBudgetGuidance(createPacing({ totalBudget: 0 }));

    expect(result).toHaveLength(1);
    expect(result[0].type).toBe("no_budget");
    expect(result[0].title).toBe("No budget set");
  });

  it("returns a message when the budget period has not started", () => {
    const result = generateBudgetGuidance(createPacing({ elapsedDays: 0 }));

    expect(result[0].type).toBe("future_period");
    expect(result[0].title).toBe("Your budget period hasn't started");
  });

  it("recognizes spending within the expected pace", () => {
    const result = generateBudgetGuidance(
      createPacing({
        totalActual: 40000,
        totalExpected: 45000,
        totalVariance: -5000,
      }),
    );

    expect(result[0].level).toBe("positive");
    expect(result[0].type).toBe("spending_within_pace");
    expect(result[0].title).toBe("Spending is within pace");
  });

  it("warns when spending is above the expected pace", () => {
    const result = generateBudgetGuidance(
      createPacing({
        totalActual: 55000,
        totalExpected: 45000,
        totalVariance: 10000,
      }),
    );

    expect(result[0].level).toBe("warning");
    expect(result[0].type).toBe("spending_ahead_of_pace");
    expect(result[0].title).toBe("Spending is ahead of pace");
  });

  it("raises a stronger warning when budget utilization reaches the configured threshold", () => {
    const result = generateBudgetGuidance(
      createPacing({
        totalActual: 85000,
        totalExpected: 70000,
        totalVariance: 15000,
      }),
    );

    expect(result[0].level).toBe("danger");
    expect(result[0].type).toBe("budget_under_pressure");
    expect(result[0].title).toBe("Budget is under pressure");
  });

  it("warns when the total budget is exceeded", () => {
    const result = generateBudgetGuidance(
      createPacing({
        totalActual: 110000,
        totalRemaining: -10000,
        totalVariance: 60000,
      }),
    );

    expect(result[0].level).toBe("danger");
    expect(result[0].type).toBe("budget_exceeded");
    expect(result[0].title).toBe("Monthly budget exceeded");
  });

  it("provides a weekly allowance when pacing is available", () => {
    const result = generateBudgetGuidance(createPacing());

    expect(result.some((item) => item.type === "remaining_allowance")).toBe(
      true,
    );
  });

  it("does not provide a weekly allowance when the budget is exhausted", () => {
    const result = generateBudgetGuidance(createPacing({ totalRemaining: 0 }));

    expect(result.some((item) => item.type === "remaining_allowance")).toBe(
      false,
    );
  });

  it("does not provide a weekly allowance when the allowance is unavailable", () => {
    const result = generateBudgetGuidance(
      createPacing({ weeklyAllowance: null }),
    );

    expect(result.some((item) => item.type === "remaining_allowance")).toBe(
      false,
    );
  });

  it("does not provide a weekly allowance when no weeks remain", () => {
    const result = generateBudgetGuidance(
      createPacing({
        remainingWeeks: 0,
        weeklyAllowance: 0,
      }),
    );

    expect(result.some((item) => item.type === "remaining_allowance")).toBe(
      false,
    );
  });

  it("provides category-specific warnings for overspending against pace", () => {
    const result = generateBudgetGuidance(createPacing());

    expect(
      result.some(
        (item) =>
          item.category === "food" &&
          item.type === "category_over_pace" &&
          item.title === "Food spending is ahead of pace",
      ),
    ).toBe(true);
  });

  it("does not warn about categories with no allocated budget", () => {
    const result = generateBudgetGuidance(
      createPacing({
        categories: [
          {
            category: "food",
            budget: 0,
            actual: 5000,
            expected: null,
            remaining: -5000,
            variance: null,
            weeksPerMonth: null,
            elapsedWeeks: null,
            weeklyTarget: null,
            dailyAllowance: null,
            weeklyAllowance: null,
            pacingAvailable: false,
            status: "unavailable",
          },
        ],
      }),
    );

    expect(result.some((item) => item.category === "food")).toBe(false);
  });

  it("does not provide pace advice for fixed monthly allocations", () => {
    const result = generateBudgetGuidance(createFixedAllocationPacing());

    expect(
      result.some(
        (item) =>
          item.type === "spending_ahead_of_pace" ||
          item.type === "spending_within_pace" ||
          item.type === "budget_under_pressure" ||
          item.type === "remaining_allowance",
      ),
    ).toBe(false);

    expect(result.some((item) => item.type === "category_over_pace")).toBe(
      false,
    );
  });

  it("does not provide an expected spending breakdown for fixed allocations", () => {
    const result = generateBudgetGuidance(createFixedAllocationPacing());

    expect(
      result.every(
        (item) => item.evidence.expectedSpendingBreakdown.length === 0,
      ),
    ).toBe(true);
  });

  it("does not provide overall pace advice when only some categories have breakdowns", () => {
    const elapsedWeeks = 15 / 7;

    const pacing = createPacing({
      pacingAvailable: false,
      totalExpected: null,
      totalVariance: null,
      dailyAllowance: null,
      weeklyAllowance: null,
      categories: [
        {
          category: "food",
          budget: 50000,
          actual: 30000,
          expected: 24193.55,
          remaining: 20000,
          variance: 5806.45,
          weeksPerMonth: 4.33,
          elapsedWeeks,
          weeklyTarget: 50000 / 4.33,
          dailyAllowance: null,
          weeklyAllowance: null,
          pacingAvailable: true,
          status: "over_pace",
        },
        {
          category: "transport",
          budget: 50000,
          actual: 10000,
          expected: null,
          remaining: 40000,
          variance: null,
          weeksPerMonth: null,
          elapsedWeeks: null,
          weeklyTarget: null,
          dailyAllowance: null,
          weeklyAllowance: null,
          pacingAvailable: false,
          status: "unavailable",
        },
      ],
    });

    const result = generateBudgetGuidance(pacing);

    expect(
      result.some(
        (item) =>
          item.type === "spending_ahead_of_pace" ||
          item.type === "spending_within_pace" ||
          item.type === "budget_under_pressure" ||
          item.type === "remaining_allowance",
      ),
    ).toBe(false);

    expect(
      result.some(
        (item) =>
          item.category === "food" && item.type === "category_over_pace",
      ),
    ).toBe(true);

    expect(
      result.some(
        (item) =>
          item.category === "transport" && item.type === "category_over_pace",
      ),
    ).toBe(false);

    const foodGuidance = result.find(
      (item) => item.type === "category_over_pace",
    );

    expect(foodGuidance?.evidence.expectedSpendingBreakdown).toHaveLength(1);

    expect(foodGuidance?.evidence.expectedSpendingBreakdown[0].category).toBe(
      "food",
    );
  });

  it("still warns when a fixed allocation is exceeded", () => {
    const pacing = createFixedAllocationPacing({
      totalActual: 110000,
      totalRemaining: -10000,
      categories: [
        {
          category: "food",
          budget: 50000,
          actual: 60000,
          expected: null,
          remaining: -10000,
          variance: null,
          weeksPerMonth: null,
          elapsedWeeks: null,
          weeklyTarget: null,
          dailyAllowance: null,
          weeklyAllowance: null,
          pacingAvailable: false,
          status: "over_budget",
        },
        {
          category: "transport",
          budget: 50000,
          actual: 50000,
          expected: null,
          remaining: 0,
          variance: null,
          weeksPerMonth: null,
          elapsedWeeks: null,
          weeklyTarget: null,
          dailyAllowance: null,
          weeklyAllowance: null,
          pacingAvailable: false,
          status: "unavailable",
        },
      ],
    });

    const result = generateBudgetGuidance(pacing);

    expect(result.some((item) => item.type === "category_over_budget")).toBe(
      true,
    );

    expect(
      result.some(
        (item) =>
          item.category === "food" && item.type === "category_over_budget",
      ),
    ).toBe(true);

    expect(result.some((item) => item.type === "spending_ahead_of_pace")).toBe(
      false,
    );
  });

  it("does not show a no-budget-remaining message when the budget is exceeded", () => {
    const pacing = createPacing({
      totalBudget: 100000,
      totalActual: 110000,
      totalRemaining: -10000,
      totalVariance: 10000,
      remainingWeeks: 2,
    });

    const guidance = generateBudgetGuidance(pacing);

    expect(
      guidance.some((item) => item.title === "Monthly budget exceeded"),
    ).toBe(true);

    expect(guidance.some((item) => item.title === "No budget remaining")).toBe(
      false,
    );
  });

  it("shows no budget remaining when the allocation is exactly used", () => {
    const pacing = createFixedAllocationPacing({
      totalBudget: 100000,
      totalActual: 100000,
      totalRemaining: 0,
    });

    const guidance = generateBudgetGuidance(pacing);

    expect(guidance.some((item) => item.title === "No budget remaining")).toBe(
      true,
    );
  });

  it("rejects invalid pacing values", () => {
    const pacing = createPacing({
      totalBudget: Number.NaN,
    });

    expect(() => generateBudgetGuidance(pacing)).toThrow(
      "Invalid budget pacing values.",
    );
  });

  it("includes structured explanation evidence in recommendations", () => {
    const result = generateBudgetGuidance(createPacing());

    const recommendation = result.find(
      (item) => item.type === "spending_within_pace",
    );

    expect(recommendation).toBeDefined();

    expect(recommendation).toMatchObject({
      observation: expect.any(String),
      reasoning: expect.any(String),
      suggestedAction: expect.any(String),
      constraint: expect.any(String),
      decisionRule: expect.any(String),
      reportingPeriod: "2026-12",
    });

    expect(recommendation?.evidence).toMatchObject({
      actual: 40000,
      budget: 100000,
      remaining: 60000,
    });

    expect(recommendation?.evidence.expected).toBeGreaterThan(0);

    expect(recommendation?.calculation.inputs).toEqual(
      recommendation?.evidence,
    );
  });

  it("includes complete category-specific financial evidence", () => {
    const result = generateBudgetGuidance(createPacing());

    const foodRecommendation = result.find(
      (item) => item.category === "food" && item.type === "category_over_pace",
    );

    expect(foodRecommendation).toMatchObject({
      type: "category_over_pace",
      evidence: {
        actual: 30000,
        budget: 50000,
        remaining: 20000,
      },
      reportingPeriod: "2026-12",
    });

    expect(foodRecommendation?.evidence.expected).toBeGreaterThan(0);
    expect(foodRecommendation?.evidence.variance).toBeGreaterThan(0);
  });

  it("uses the configured warning threshold", () => {
    const pacing = createPacing({
      totalActual: 75000,
      totalExpected: 70000,
      totalVariance: 5000,
      totalRemaining: 25000,
    });

    const result = generateBudgetGuidance(pacing, {
      warningThreshold: 70,
    });

    expect(result[0].type).toBe("budget_under_pressure");
  });

  it("rejects an invalid warning threshold", () => {
    expect(() =>
      generateBudgetGuidance(createPacing(), {
        warningThreshold: 120,
      }),
    ).toThrow("Invalid budget warning threshold.");
  });

  it("treats a negative total budget as no budget", () => {
    const result = generateBudgetGuidance(createPacing({ totalBudget: -1000 }));

    expect(result[0].type).toBe("no_budget");
  });

  it("includes the expected spending calculation breakdown", () => {
    const weeksPerMonth = 4.33;
    const elapsedWeeks = 2;
    const budget = 30000;
    const actual = 16000;
    const weeklyTarget = budget / weeksPerMonth;
    const expected = Math.min(budget, weeklyTarget * elapsedWeeks);

    const pacing = createPacing({
      elapsedWeeks,
      totalBudget: budget,
      totalActual: actual,
      totalExpected: expected,
      totalRemaining: budget - actual,
      totalVariance: actual - expected,
      pacingAvailable: true,
      categories: [
        {
          category: "food",
          budget,
          actual,
          expected,
          remaining: budget - actual,
          variance: actual - expected,
          weeksPerMonth,
          elapsedWeeks,
          weeklyTarget,
          dailyAllowance: 0,
          weeklyAllowance: 0,
          pacingAvailable: true,
          status: "over_pace",
        },
      ],
    });

    const guidance = generateBudgetGuidance(pacing);

    const recommendation = guidance.find(
      (item) => item.type === "spending_ahead_of_pace",
    );

    expect(recommendation).toBeDefined();

    const breakdown = recommendation?.evidence.expectedSpendingBreakdown;

    expect(breakdown).toHaveLength(1);

    expect(breakdown?.[0]).toMatchObject({
      category: "food",
      budget,
      weeksPerMonth,
      elapsedWeeks,
      weeklyTarget,
      expected,
    });

    expect(recommendation?.evidence.elapsedWeeks).toBe(elapsedWeeks);

    expect(recommendation?.calculation.inputs).toEqual(
      recommendation?.evidence,
    );
  });
});
