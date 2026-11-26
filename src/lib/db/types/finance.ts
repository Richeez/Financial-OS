export type TransactionType = "income" | "expense";

export type ExpenseCategory =
  | "food"
  | "transport"
  | "data"
  | "family"
  | "miscellaneous"
  | "debt"
  | "savings"
  | "investment"
  | "other";

export type GoalType = "debt" | "savings" | "investment" | "purchase" | "other";

export interface Transaction {
  id?: number;

  type: TransactionType;

  amount: number;

  category?: ExpenseCategory;

  description: string;

  date: string;

  createdAt: string;

  updatedAt?: string;

  // Links a goal contribution to its goal.
  goalId?: number;
}

export interface Budget {
  id?: number;

  month: string;

  food: number;

  transport: number;

  data: number;

  family: number;

  miscellaneous: number;
}

export interface FinancialGoal {
  id?: number;

  name: string;

  type: GoalType;

  targetAmount: number;

  currentAmount: number;

  deadline?: string;

  createdAt: string;

  updatedAt?: string;
}

export interface FinancialSettings {
  id?: number;

  monthlyIncome: number;

  tithePercentage: number;

  minimumBalance: number;
  openingBalance: number;
}
