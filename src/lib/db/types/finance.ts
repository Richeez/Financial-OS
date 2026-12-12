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

export type BudgetCategory =
  | "food"
  | "transport"
  | "data"
  | "family"
  | "miscellaneous";

export type BudgetBreakdownMethod = "fixed" | "formula";

export interface BudgetBreakdown {
  method: BudgetBreakdownMethod;
  amount?: number;
  unitCost?: number;
  quantity?: number;
  frequency?: number;
}

export type BudgetBreakdowns = Partial<Record<BudgetCategory, BudgetBreakdown>>;

export interface Budget {
  id?: number;

  month: string;

  food: number;

  transport: number;

  data: number;

  family: number;

  miscellaneous: number;

  // Original inputs used to calculate monthly category amounts.
  breakdowns?: BudgetBreakdowns;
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

export type CommitmentCategory =
  | "bill"
  | "debt"
  | "savings"
  | "family"
  | "other";

export type CommitmentStatus = "pending" | "paid" | "cancelled";

export interface FinancialCommitment {
  id?: number;
  title: string;
  amount: number;
  category: CommitmentCategory;
  dueDate: string;
  status: CommitmentStatus;
  createdAt: string;
  updatedAt?: string;
  paidAt?: string;
}
