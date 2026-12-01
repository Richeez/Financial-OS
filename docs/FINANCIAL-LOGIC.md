# Financial Logic Documentation

## 1. Overview

This document defines the financial rules, calculations, and business logic used throughout Financial OS.

The purpose is to ensure that every financial figure displayed by the application is accurate, consistent, and traceable to its underlying data.

Financial OS distinguishes between:

- Actual income and expected income.
- Actual expenses and planned budgets.
- Recorded savings and planned savings.
- Debt targets and outstanding debt.
- Calculated balances and actual bank balances.

The application must never present a planned financial value as though it were an actual financial transaction.

## 2. Core Financial Principles

All financial calculations should follow these principles.

### 2.1 Actual data takes priority

Actual financial activity must be calculated from recorded transactions.

For example:

```text
Actual Income = Sum of Recorded Income Transactions
```

A configured monthly income value is not automatically actual income.

### 2.2 Plans are not transactions

Budgets, expected income, savings targets, and planned debt repayments represent intentions.

They should not increase income, expenses, or financial progress until the relevant activity is actually recorded.

### 2.3 Calculated values should be traceable

Every dashboard figure should be explainable through its underlying records and calculation.

### 2.4 Avoid double-counting

The same financial activity must not be counted twice.

For example, a savings contribution recorded as an expense should not also be counted as a separate expense elsewhere without an explicit accounting rule.

### 2.5 Missing data is not zero activity

A missing budget does not mean the user spent nothing.

An unavailable balance does not mean the balance is zero.

The application should distinguish between:

- Zero.
- Missing data.
- No records.
- Calculation unavailable.

## 3. Financial Data Classification

Financial OS works with several categories of financial information.

| Data                    | Classification     | Source                           |
| ----------------------- | ------------------ | -------------------------------- |
| Income                  | Actual             | Income transactions              |
| Expenses                | Actual             | Expense transactions             |
| Monthly income setting  | Planned/configured | Settings                         |
| Budget                  | Planned            | Budget records                   |
| Savings target          | Planned            | Financial goals                  |
| Savings progress        | Recorded           | Goal progress                    |
| Debt target             | Planned/reference  | Financial goals                  |
| Debt repayment progress | Recorded           | Goal progress                    |
| Cash flow               | Calculated         | Income and expenses              |
| Available balance       | Calculated         | Opening balance and transactions |

This distinction must remain consistent across the application.

## 4. Income Calculations

Income represents money actually received.

### Formula

```text
Total Income = Sum of All Income Transactions
```

Mathematically:

\[
I = \sum\_{k=1}^{n} I_k
\]

Where:

- \(I\) represents total income.
- \(I_k\) represents an individual income transaction.
- \(n\) represents the number of income transactions.

### TypeScript implementation

```ts
export function calculateIncome(transactions: Transaction[]): number {
  return transactions.reduce((total, transaction) => {
    if (transaction.type !== "income") {
      return total;
    }

    return total + transaction.amount;
  }, 0);
}
```

### Important rules

- Only income transactions contribute to actual income.
- Expected monthly income must not be included.
- Budget allocations must not affect income.
- Income should be filtered by the selected reporting period when calculating monthly figures.

## 5. Expense Calculations

Expenses represent money actually spent.

### Formula

```text
Total Expenses = Sum of All Expense Transactions
```

Mathematically:

\[
E = \sum\_{k=1}^{n} E_k
\]

### TypeScript implementation

```ts
export function calculateExpenses(transactions: Transaction[]): number {
  return transactions.reduce((total, transaction) => {
    if (transaction.type !== "expense") {
      return total;
    }

    return total + transaction.amount;
  }, 0);
}
```

### Important rules

- Only expense transactions contribute to expenses.
- Planned spending must not be included.
- Each transaction should contribute only once.
- Monthly expense figures should use the selected reporting period.

## 6. Cash Flow

Cash flow represents the difference between actual income and actual expenses over a defined period.

### Formula

```text
Cash Flow = Total Income - Total Expenses
```

Mathematically:

\[
CF = I - E
\]

Where:

- \(CF\) = Cash flow.
- \(I\) = Actual income.
- \(E\) = Actual expenses.

### Interpretation

| Result   | Meaning                 |
| -------- | ----------------------- |
| Positive | Income exceeds expenses |
| Zero     | Income equals expenses  |
| Negative | Expenses exceed income  |

### Example

Suppose the user records:

- Income: ₦150,000
- Expenses: ₦92,000

Then:

```text
Cash Flow = ₦150,000 - ₦92,000
Cash Flow = ₦58,000
```

This is the net recorded cash flow for the selected period.

It does not necessarily represent the user's actual bank balance.

## 7. Available Balance

Financial OS can calculate a balance from recorded financial activity.

The calculation depends on whether an opening balance is available.

### Without an opening balance

```text
Calculated Balance = Total Income - Total Expenses
```

### With an opening balance

```text
Calculated Balance =
Opening Balance + Total Income - Total Expenses
```

Mathematically:

\[
B = B_0 + I - E
\]

Where:

- \(B\) = Calculated balance.
- \(B_0\) = Opening balance.
- \(I\) = Cumulative income.
- \(E\) = Cumulative expenses.

### Important distinction

A calculated balance is not automatically the same as a real bank balance.

It may differ because of:

- Transactions that were not recorded.
- Transactions recorded incorrectly.
- Transfers between accounts.
- Pending transactions.
- Multiple financial accounts.
- Historical transactions entered after the opening balance date.

Until account-level tracking and reconciliation are implemented, the dashboard should describe this value as a calculated or recorded balance rather than a verified bank balance.

## 8. Monthly Financial Calculations

Monthly dashboard figures should be calculated using the selected month.

A month should be represented consistently using:

```text
YYYY-MM
```

For example:

```text
2026-12
```

### Monthly income

```text
Monthly Income =
Sum of Income Transactions Within the Selected Month
```

### Monthly expenses

```text
Monthly Expenses =
Sum of Expense Transactions Within the Selected Month
```

### Monthly cash flow

```text
Monthly Cash Flow =
Monthly Income - Monthly Expenses
```

### Date filtering

Transaction dates should use a consistent sortable format such as:

```text
YYYY-MM-DD
```

The selected month should be converted into a clear date range.

For example:

```text
Start: 2026-12-01
End:   2026-12-31
```

The filtering logic should include both boundaries.

Avoid relying on inconsistent date strings or locale-dependent parsing.

## 9. Budget Calculations

Budgets represent planned spending allocations.

Actual spending must be calculated independently from expense transactions.

### 9.1 Total Budget

```text
Total Budget =
Food + Transport + Data + Family + Miscellaneous
```

Mathematically:

\[
TB = F + T + D + FA + M
\]

Where:

- \(F\) = Food allocation.
- \(T\) = Transport allocation.
- \(D\) = Data allocation.
- \(FA\) = Family allocation.
- \(M\) = Miscellaneous allocation.

### 9.2 Category Spending

```text
Category Spending =
Sum of Expense Transactions in That Category
```

For example:

```text
Food Spending =
Sum of Food Expense Transactions
```

### 9.3 Budget Remaining

```text
Budget Remaining =
Planned Budget - Actual Spending
```

A negative result means the user has exceeded the planned allocation.

### 9.4 Budget Utilization

```text
Budget Utilization =
(Actual Spending / Planned Budget) × 100
```

A zero budget requires special handling to avoid division by zero.

If the planned allocation is zero:

- Return zero when actual spending is also zero.
- Treat the utilization as undefined or over-budget when actual spending exists.
- Do not return `Infinity` or `NaN`.

### 9.5 Budget Status

A useful interpretation is:

| Utilization | Status            |
| ----------- | ----------------- |
| Below 80%   | Within budget     |
| 80%–99.99%  | Approaching limit |
| 100%        | Budget exhausted  |
| Above 100%  | Over budget       |

These are application display thresholds, not universal financial rules.

### Example

Suppose the planned food budget is ₦18,000 and actual food spending is ₦15,000.

```text
Budget Remaining = ₦18,000 - ₦15,000
Budget Remaining = ₦3,000
```

```text
Budget Utilization =
(₦15,000 / ₦18,000) × 100

Budget Utilization = 83.33%
```

The user has spent 83.33% of the planned food budget.

## 10. Category Spending

Category analysis helps users understand where their money goes.

For each supported expense category:

```text
Category Total =
Sum of Matching Expense Transactions
```

Example:

| Category      | Actual Spending |
| ------------- | --------------: |
| Food          |         ₦18,000 |
| Transport     |         ₦26,000 |
| Data          |         ₦10,000 |
| Family        |         ₦23,000 |
| Miscellaneous |         ₦15,000 |

The category totals can be used for:

- Spending charts.
- Budget comparisons.
- Monthly reports.
- Financial insights.

The chart should use actual expense transactions, not planned budget values.

## 11. Financial Goal Calculations

Financial goals represent targets the user wants to achieve.

Each goal has:

- Target amount.
- Current recorded amount.
- Goal type.
- Optional deadline.

### 11.1 Goal Progress

```text
Goal Progress =
(Current Amount / Target Amount) × 100
```

Mathematically:

\[
GP = \frac{C}{T} \times 100
\]

Where:

- \(GP\) = Goal progress percentage.
- \(C\) = Current recorded amount.
- \(T\) = Target amount.

### 11.2 Display Progress

Progress displayed in the UI should be capped at 100%.

```ts
export function calculateProgress(
  currentAmount: number,
  targetAmount: number,
): number {
  if (targetAmount <= 0) {
    return 0;
  }

  return Math.min((currentAmount / targetAmount) * 100, 100);
}
```

This prevents progress bars from extending beyond their expected range.

The underlying recorded amount should not be silently changed merely because displayed progress is capped.

### 11.3 Remaining Goal Amount

```text
Remaining Amount =
Target Amount - Current Amount
```

The displayed remaining amount should not be negative.

```ts
export function calculateGoalRemaining(
  targetAmount: number,
  currentAmount: number,
): number {
  return Math.max(targetAmount - currentAmount, 0);
}
```

## 12. Debt Repayment Logic

Debt goals require special interpretation.

For a debt repayment goal:

- `targetAmount` represents the original repayment target.
- `currentAmount` represents the amount already repaid.

### Formula

```text
Outstanding Debt =
Target Amount - Amount Repaid
```

### Example

Suppose:

- Debt target: ₦95,000
- Amount repaid: ₦30,000

Then:

```text
Outstanding Debt = ₦95,000 - ₦30,000
Outstanding Debt = ₦65,000
```

Debt repayment progress:

```text
(₦30,000 / ₦95,000) × 100
= 31.58%
```

### Important rules

1. Do not display the amount repaid as outstanding debt.
2. Do not assume historical debt records represent current outstanding debt.
3. Do not increase debt repayment progress from planned payments.
4. Record actual repayments before updating actual progress.
5. Avoid double-counting a repayment in expense and goal calculations.

## 13. Savings Logic

Savings goals represent amounts the user intends to accumulate.

For a savings goal:

```text
Savings Progress =
Actual Recorded Savings / Savings Target
```

The application should distinguish between:

- Planned savings contribution.
- Actual money saved.
- Savings target.
- Remaining savings target.

A planned allocation of ₦10,000 does not mean the user has saved ₦10,000.

The goal should only reflect money that has actually been recorded as saved.

## 14. Investment Logic

Investment goals work similarly to savings goals, but should not be interpreted as investment returns.

The application should distinguish:

- Amount contributed.
- Current investment valuation.
- Profit or loss.
- Investment target.

A contribution is not the same as investment growth.

Unless valuation tracking is implemented, goal progress should represent recorded contributions rather than the market value of an investment portfolio.

## 15. Financial Settings Logic

Financial settings contain configuration values that influence financial planning.

Examples include:

- Expected monthly income.
- Tithe percentage.
- Minimum balance threshold.

These settings should not independently create transactions.

### Tithe calculation

If the user configures a tithe percentage:

```text
Tithe Amount =
Income Basis × Tithe Percentage / 100
```

The income basis must be clearly defined.

For example, if the application uses actual income:

```text
Tithe = Actual Income × Tithe Percentage / 100
```

If it uses expected income, the result is a planned amount.

The application must not mix the two interpretations.

## 16. Financial Health Score

The Financial Health Score is an application-generated indicator intended to summarize selected financial behaviours.

It is not:

- A credit score.
- A bank assessment.
- A professional financial rating.
- A guarantee of financial stability.

It should be presented as an internal indicator based on the records available to the application.

### Potential scoring factors

The score may consider:

1. Cash flow.
2. Budget control.
3. Savings progress.
4. Debt repayment.
5. Balance safety.

Each factor should be calculated independently before producing an overall score.

### 16.1 Cash Flow Score

A positive cash flow indicates that recorded income exceeds recorded expenses.

A possible formula is:

```text
Cash Flow Ratio =
Cash Flow / Income × 100
```

The score must be clamped between 0 and 100.

When income is zero or negative, the application should not divide by zero or invent a positive score.

### 16.2 Budget Control Score

Budget control should reflect how effectively actual spending stays within planned allocations.

A possible approach:

```text
Budget Utilization =
Actual Budgeted Spending / Total Planned Budget × 100
```

Lower utilization generally indicates more remaining budget, but extremely low spending should not automatically imply excellent financial health.

The scoring model should account for missing budgets and categories with no allocation.

### 16.3 Savings Score

Savings performance can be evaluated using actual recorded savings relative to a defined savings target or planned contribution.

The application should not award savings points for an unfulfilled plan.

### 16.4 Debt Repayment Score

Debt repayment performance should use actual repayments relative to the defined repayment target.

The application should not assume that a debt is fully settled simply because a goal was deleted.

### 16.5 Balance Safety Score

Balance safety may compare the calculated balance against the user's configured minimum balance.

For example:

```text
Balance Safety Ratio =
Calculated Balance / Minimum Balance × 100
```

The formula requires careful handling when the minimum balance is zero or when no reliable balance is available.

### 16.6 Overall Score

The overall score may be calculated using weighted factors:

```text
Overall Score =
Cash Flow Score × Cash Flow Weight
+ Budget Score × Budget Weight
+ Savings Score × Savings Weight
+ Debt Score × Debt Weight
+ Balance Safety Score × Balance Weight
```

The weights should total 1 or 100%.

If some factors cannot be calculated because data is missing, the application should use an explicit missing-data policy rather than silently treating unavailable information as zero.

A weighted average over available factors is one possible approach, provided the displayed score also communicates its coverage.

### Health score requirements

- Clamp the final score between 0 and 100.
- Avoid division by zero.
- Handle missing financial data.
- Do not reward missing records as positive performance.
- Keep the scoring formula centralized.
- Make scoring factors explainable.
- Do not change the scoring formula without updating the documentation.

The exact production weights and scoring thresholds should be documented alongside the implemented scoring function.

## 17. Financial Data Aggregation

Dashboard calculations should be derived from a consistent data source.

The dashboard should not independently implement its own versions of income, expense, budget, or goal calculations.

A centralized calculation layer should provide reusable functions.

Example:

```ts
export interface DashboardData {
  income: number;
  expenses: number;
  cashFlow: number;
  balance: number;
  totalBudget: number;
  budgetRemaining: number;
}
```

The dashboard hook can aggregate the required records and pass them to the calculation layer.

## 18. Transaction Editing

When a transaction is edited, all affected calculations must reflect the updated record.

For example:

- Changing an income amount affects income and cash flow.
- Changing an expense amount affects expenses and cash flow.
- Changing an expense category affects category spending and budget utilization.
- Changing a transaction date affects monthly summaries.

The application should refresh the relevant data after a successful update.

If transaction-goal relationships are introduced, editing a linked transaction must also preserve goal progress consistency.

## 19. Transaction Deletion

Deleting a transaction must remove its contribution from all dependent calculations.

For example:

- Deleting income reduces recorded income.
- Deleting an expense reduces recorded expenses.
- Deleting an expense changes category totals.
- Deleting an expense may increase the remaining budget.
- Deleting a goal-linked transaction may require a corresponding goal progress adjustment.

Related updates should be atomic where multiple records are involved.

## 20. Rounding and Currency Precision

Financial calculations should avoid unnecessary rounding during intermediate operations.

For display:

- Format amounts consistently.
- Use the configured currency.
- Apply appropriate decimal precision.
- Avoid displaying floating-point artefacts.

For a currency that uses whole naira in the application, displayed amounts can be formatted without decimal places.

Where fractional monetary values are required, use an appropriate precision strategy.

For more complex financial operations, consider storing monetary values in integer minor units where the currency and application requirements support that representation.

## 21. Calculation Validation

All calculation functions should handle invalid or unexpected values safely.

Consider:

- Missing records.
- Empty transaction arrays.
- Zero income.
- Zero budget.
- Zero target amount.
- Negative cash flow.
- Over-budget spending.
- Goals exceeding their targets.
- Invalid numeric values.
- Invalid date ranges.

Avoid allowing `NaN`, `Infinity`, or undefined values to appear in financial summaries.

## 22. Testing Financial Logic

Financial calculations should be tested independently from the UI.

Recommended test cases include:

### Income and expenses

- No transactions.
- Income only.
- Expenses only.
- Mixed transactions.
- Multiple transactions.
- Transactions outside the selected month.

### Cash flow

- Positive cash flow.
- Zero cash flow.
- Negative cash flow.

### Balance

- No opening balance.
- Opening balance with no transactions.
- Opening balance with income.
- Opening balance with expenses.
- Negative calculated balance.

### Budgets

- No budget.
- Zero budget.
- No spending.
- Spending below budget.
- Spending equal to budget.
- Spending above budget.

### Goals

- Zero current amount.
- Partial progress.
- Completed goal.
- Progress exceeding 100%.
- Zero target amount.
- Debt repayment and outstanding balance.

### Financial health

- Complete financial records.
- Missing budgets.
- No income.
- Negative cash flow.
- No savings goal.
- No debt goal.
- Zero minimum balance.
- Invalid or unavailable inputs.

## 23. Financial Logic Rules

The following rules should be treated as core application requirements:

1. Actual income comes from income transactions.
2. Actual expenses come from expense transactions.
3. Cash flow is income minus expenses.
4. Expected income is not actual income.
5. Budgets are plans, not transactions.
6. Budget utilization uses actual spending.
7. Goal progress uses actual recorded progress.
8. Debt repayment and outstanding debt are different values.
9. Calculated balance is not automatically a bank balance.
10. Missing data must not be interpreted as successful financial activity.
11. Related financial updates must preserve data integrity.
12. Financial health scores must be transparent and explainable.

## 24. Conclusion

Financial OS depends on accurate financial logic more than visual presentation.

Every figure should have a clear definition, a reliable data source, and a consistent calculation.

By separating planned financial activity from actual recorded activity, the application can provide meaningful financial insights without misleading the user.
