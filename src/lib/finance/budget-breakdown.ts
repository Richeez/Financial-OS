export type BudgetBreakdownMethod = "fixed" | "formula";

/**
 * Average number of weeks in a calendar month.
 */
export const AVERAGE_WEEKS_PER_MONTH = 4.33;

export interface BudgetBreakdown {
  method: BudgetBreakdownMethod;

  /** Monthly allocation when using the fixed method. */
  amount?: number;

  /** Cost of one occurrence. */
  unitCost?: number;

  /** Number of occurrences per week. */
  quantity?: number;

  /** Number of weeks used in the monthly calculation. */
  frequency?: number;
}

export interface BudgetBreakdownItem {
  category: string;
  breakdown: BudgetBreakdown;
}

export interface CalculatedBudgetItem {
  category: string;
  amount: number;
  breakdown: BudgetBreakdown;
}

export interface BudgetBreakdownResult {
  items: CalculatedBudgetItem[];
  total: number;
}

function validateInput(
  value: number | undefined,
  category: string,
  field: string,
): number {
  const amount = value ?? 0;

  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`Invalid ${field} for ${category}.`);
  }

  return amount;
}

export function calculateBudgetBreakdown(
  items: BudgetBreakdownItem[],
): BudgetBreakdownResult {
  const calculatedItems = items.map(({ category, breakdown }) => {
    let amount: number;

    if (breakdown.method === "fixed") {
      amount = validateInput(breakdown.amount, category, "budget amount");
    } else {
      const unitCost = validateInput(breakdown.unitCost, category, "unit cost");

      const quantity = validateInput(
        breakdown.quantity,
        category,
        "weekly quantity",
      );

      const frequency = validateInput(
        breakdown.frequency,
        category,
        "weeks per month",
      );

      amount = unitCost * quantity * frequency;
    }

    if (!Number.isFinite(amount)) {
      throw new Error(`Invalid budget amount for ${category}.`);
    }

    return {
      category,
      amount,
      breakdown,
    };
  });

  const total = calculatedItems.reduce((sum, item) => sum + item.amount, 0);

  if (!Number.isFinite(total)) {
    throw new Error("The calculated budget total is too large.");
  }

  return {
    items: calculatedItems,
    total,
  };
}

// export type BudgetBreakdownMethod = "fixed" | "formula";

// export const AVERAGE_WEEKS_PER_MONTH = 4.33;

// export interface BudgetBreakdown {
//   method: BudgetBreakdownMethod;
//   amount?: number;
//   unitCost?: number;
//   quantity?: number;
//   frequency?: number;
// }

// export interface BudgetBreakdownItem {
//   category: string;
//   breakdown: BudgetBreakdown;
// }

// export interface CalculatedBudgetItem {
//   category: string;
//   amount: number;
//   breakdown: BudgetBreakdown;
// }

// export interface BudgetBreakdownResult {
//   items: CalculatedBudgetItem[];
//   total: number;
// }

// export function calculateBudgetBreakdown(
//   items: BudgetBreakdownItem[],
// ): BudgetBreakdownResult {
//   const calculatedItems = items.map(({ category, breakdown }) => {
//     let amount = 0;

//     if (breakdown.method === "fixed") {
//       amount = breakdown.amount ?? 0;
//     } else {
//       amount =
//         (breakdown.unitCost ?? 0) *
//         (breakdown.quantity ?? 0) *
//         (breakdown.frequency ?? 0);
//     }

//     if (!Number.isFinite(amount) || amount < 0) {
//       throw new Error(`Invalid budget amount for ${category}.`);
//     }

//     return {
//       category,
//       amount,
//       breakdown,
//     };
//   });

//   const total = calculatedItems.reduce((sum, item) => sum + item.amount, 0);

//   if (!Number.isFinite(total)) {
//     throw new Error("The calculated budget total is too large.");
//   }

//   return {
//     items: calculatedItems,
//     total,
//   };
// }
