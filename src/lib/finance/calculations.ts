import { Transaction } from "@/lib/db/types/finance";

export function calculateIncome(transactions: Transaction[]) {
  return transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
}

export function calculateExpenses(transactions: Transaction[]) {
  return transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
}

export function calculateCategoryTotal(
  transactions: Transaction[],
  category: string,
) {
  return transactions
    .filter(
      (transaction) =>
        transaction.type === "expense" && transaction.category === category,
    )
    .reduce((total, transaction) => total + transaction.amount, 0);
}

export function calculateAvailableBalance(transactions: Transaction[]) {
  return calculateIncome(transactions) - calculateExpenses(transactions);
}

export function calculateProgress(current: number, target: number) {
  if (target <= 0) return 0;

  return Math.max(0, Math.min((current / target) * 100, 100));
}

export function calculateTotalBudget(budget: {
  food: number;
  transport: number;
  data: number;
  family: number;
  miscellaneous: number;
}) {
  return (
    budget.food +
    budget.transport +
    budget.data +
    budget.family +
    budget.miscellaneous
  );
}

export function calculateBudgetRemaining(planned: number, actual: number) {
  return planned - actual;
}

export function calculateGoalRemaining(current: number, target: number) {
  return Math.max(target - current, 0);
}
