import { describe, expect, it } from "vitest";

import {
  calculateBudgetBreakdown,
  type BudgetBreakdownItem,
} from "@/lib/finance/budget-breakdown";

const sampleBreakdown: BudgetBreakdownItem[] = [
  {
    category: "food",
    breakdown: {
      method: "formula",
      unitCost: 1750,
      quantity: 3,
      frequency: 4,
    },
  },
  {
    category: "transport",
    breakdown: {
      method: "formula",
      unitCost: 1000,
      quantity: 6,
      frequency: 4.33,
    },
  },
  {
    category: "data",
    breakdown: {
      method: "fixed",
      amount: 10000,
    },
  },
  {
    category: "family",
    breakdown: {
      method: "fixed",
      amount: 20000,
    },
  },
  {
    category: "miscellaneous",
    breakdown: {
      method: "fixed",
      amount: 15000,
    },
  },
];

describe("calculateBudgetBreakdown", () => {
  it("calculates formula-based budget amounts", () => {
    const result = calculateBudgetBreakdown(sampleBreakdown);

    expect(result.items[0].amount).toBe(21000);
    expect(result.items[1].amount).toBe(25980);
  });

  it("calculates fixed budget amounts", () => {
    const result = calculateBudgetBreakdown(sampleBreakdown);

    expect(result.items[2].amount).toBe(10000);
    expect(result.items[3].amount).toBe(20000);
    expect(result.items[4].amount).toBe(15000);
  });

  it("calculates the total budget", () => {
    const result = calculateBudgetBreakdown(sampleBreakdown);

    expect(result.total).toBe(91980);
  });

  it("returns zero for an empty breakdown", () => {
    expect(calculateBudgetBreakdown([])).toEqual({
      items: [],
      total: 0,
    });
  });

  it("supports zero-valued categories", () => {
    const result = calculateBudgetBreakdown([
      {
        category: "food",
        breakdown: {
          method: "formula",
          unitCost: 1750,
          quantity: 0,
          frequency: 4,
        },
      },
    ]);

    expect(result.total).toBe(0);
  });

  it("rejects negative calculated amounts", () => {
    expect(() =>
      calculateBudgetBreakdown([
        {
          category: "food",
          breakdown: {
            method: "formula",
            unitCost: -1750,
            quantity: 3,
            frequency: 4,
          },
        },
      ]),
    ).toThrow("Invalid unit cost for food.");
  });

  it("rejects non-finite amounts", () => {
    expect(() =>
      calculateBudgetBreakdown([
        {
          category: "data",
          breakdown: {
            method: "fixed",
            amount: Infinity,
          },
        },
      ]),
    ).toThrow("Invalid budget amount for data.");
  });

  it("calculates a formula using weekly quantity and monthly frequency", () => {
    const result = calculateBudgetBreakdown([
      {
        category: "food",
        breakdown: {
          method: "formula",
          unitCost: 1750,
          quantity: 3,
          frequency: 4.33,
        },
      },
    ]);

    expect(result.total).toBeCloseTo(22732.5);
  });
});
