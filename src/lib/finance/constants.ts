import { FinancialSettings } from "@/lib/db/types/finance";

export const DEFAULT_PROFILE: FinancialSettings = {
  monthlyIncome: 150_000,
  tithePercentage: 10,
  minimumBalance: 50_000,
  openingBalance: 0,
};

export const DEFAULT_GOALS = [
  {
    id: "friends-debt",
    name: "Friends Debt",
    targetAmount: 95_000,
    currentAmount: 90_000,
    type: "debt" as const,
  },

  {
    id: "emergency-fund",
    name: "Emergency Fund",
    targetAmount: 200_000,
    currentAmount: 57_000,
    type: "savings" as const,
  },

  {
    id: "laptop",
    name: "Laptop Fund",
    targetAmount: 300_000,
    currentAmount: 0,
    type: "purchase" as const,
  },
];
