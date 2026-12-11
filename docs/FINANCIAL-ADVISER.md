# Financial OS — Financial Adviser Specification

**Version:** 1.0  
**Status:** Development specification  
**Product:** Financial OS  
**Primary objective:** Help users understand their financial position, monitor spending behaviour, identify risks and make informed financial decisions.

---

# 1. Product objective

The Financial Adviser is the analysis and recommendation layer of Financial OS.

It transforms recorded financial information into understandable conclusions and actionable guidance.

It must answer five questions:

1. How much money do I have?
2. Where is my money going?
3. Am I spending within my budget?
4. What financial risks or obligations should I pay attention to?
5. What should I do next?

The adviser must be explainable, deterministic for its rule-based calculations, and transparent about missing or incomplete data.

# 2. Core architecture

The adviser is divided into six functional engines.

| Engine                    | Responsibility                                             |
| ------------------------- | ---------------------------------------------------------- |
| Financial Position Engine | Calculates income, expenses, balances and safe-to-spend    |
| Budget Analysis Engine    | Evaluates budget allocations and spending                  |
| Budget Pacing Engine      | Estimates expected spending and remaining allowances       |
| Spending Coach            | Generates actionable spending recommendations              |
| Financial Health Engine   | Evaluates overall financial health                         |
| Explanation Engine        | Explains the calculations and reasoning behind conclusions |

## Data flow

Financial OS IndexedDB  
→ Data retrieval  
→ Financial calculations  
→ Rule evaluation  
→ Recommendation generation  
→ Explanation generation  
→ Adviser interface

The engines should be separate modules. The interface should display their results rather than contain financial calculation logic.

# 3. Financial Position Engine

## 3.1 Required inputs

- Opening balance
- Income transactions
- Expense transactions
- Transaction dates
- Outstanding financial commitments
- Selected reporting month

## 3.2 Income

Formula:

Income = Sum of income transactions

Only transactions within the selected reporting period should contribute to monthly income.

## 3.3 Expenses

Formula:

Expenses = Sum of expense transactions

Expenses should also be grouped by category.

## 3.4 Cash flow

Formula:

Cash Flow = Monthly Income - Monthly Expenses

Interpretation:

- Positive: recorded income exceeds recorded expenses.
- Zero: income and expenses are equal.
- Negative: recorded expenses exceed recorded income.

## 3.5 Available balance

Formula:

Available Balance = Opening Balance + Cumulative Income - Cumulative Expenses

The calculation must account for all recorded transactions up to the selected reporting date.

Historical transactions must not be counted twice.

## 3.6 Outstanding commitments

Only pending commitments that fall within the applicable reporting period should be included in the selected-month calculation.

Formula:

Outstanding Commitments = Sum of qualifying pending commitments

The precise reporting-date policy must be consistent across the dashboard and adviser.

## 3.7 Safe-to-spend

Formula:

Safe-to-spend = Available Balance - Outstanding Commitments

Interpretation:

- Positive: recorded available balance exceeds pending commitments.
- Zero: all recorded available funds are allocated.
- Negative: recorded commitments exceed the calculated available balance.

Safe-to-spend is an estimate based on recorded data, not a verified bank balance.

# 4. Budget Analysis Engine

## 4.1 Supported categories

- Food
- Transport
- Data
- Family Support
- Miscellaneous

Each category has a monthly allocation.

Total Budget = Sum of all category allocations.

## 4.2 Budget breakdown methods

### Fixed method

The user directly enters an amount.

Example:

Data = ₦10,000

### Formula method

The user explains how the amount was calculated.

General formula:

Budget Amount = Unit Cost × Quantity × Frequency

The frequency unit must be explicit.

Recommended frequency units:

- Per day
- Per week
- Per month

A formula breakdown must not be interpreted without knowing its frequency unit.

For example:

₦1,750 × 3 meals × 4 days per week × 4 weeks

The application must know whether the final frequency represents days per week, weeks per month or another unit.

## 4.3 Monthly budget utilization

Formula:

Budget Utilization = Actual Spending / Total Budget × 100

Interpretation:

- Below 80%: budget usage is below the warning threshold.
- 80% or more: potentially under pressure, depending on expected spending.
- Above 100%: monthly budget exceeded.

The 80% threshold is a configurable product rule, not a universal financial standard.

# 5. Budget Pacing Engine

The pacing engine estimates how much of a budget allocation would reasonably have been spent by a particular date.

It must distinguish expected spending from actual spending.

## 5.1 Required inputs

- Monthly budget
- Actual category expenses
- Selected month
- Analysis date
- Saved budget breakdown
- Frequency unit and frequency value

## 5.2 Calendar information

Calculate:

- Days in month
- Elapsed days
- Remaining days
- Elapsed weeks
- Remaining weeks

One week is seven days.

## 5.3 Expected spending

For a formula-based budget, expected spending should reflect the saved spending frequency and its unit.

For a fixed budget without a defined spending pattern, use the application's documented fallback pacing method.

Expected spending must never exceed the monthly category budget.

## 5.4 Spending variance

Formula:

Variance = Actual Spending - Expected Spending

Interpretation:

- Negative: spending is below expected pace.
- Zero: spending matches expected pace.
- Positive: spending is ahead of expected pace.

## 5.5 Remaining budget

Formula:

Remaining Budget = Monthly Budget - Actual Spending

A negative result means the category has exceeded its allocation.

## 5.6 Flexible weekly allowance

Formula:

Weekly Allowance = Max(Remaining Budget, 0) / Remaining Weeks

This is a flexible guide, not a fixed spending obligation.

Unused allowance can be carried forward.

Spending more than the guide in one week reduces the amount available in later weeks.

The monthly budget remains the hard limit.

## 5.7 Category statuses

| Status      | Rule                                               |
| ----------- | -------------------------------------------------- |
| Under pace  | Actual is below expected                           |
| On track    | Actual matches expected                            |
| Over pace   | Actual exceeds expected but does not exceed budget |
| Over budget | Actual exceeds the monthly allocation              |

Status comparisons must be consistent. Consider using a small numeric tolerance for floating-point calculations.

# 6. Spending Coach

The Spending Coach converts analysis results into understandable recommendations.

It must not make recommendations based on a single metric when other relevant metrics contradict that conclusion.

## 6.1 General decision rules

### Rule A: No budget

Condition: Total budget is zero or less.

Recommendation: Encourage the user to create a budget before evaluating budget performance.

### Rule B: Future budget period

Condition: The selected budget period has not started.

Recommendation: Explain that spending guidance will become available when the period begins.

### Rule C: Budget exceeded

Condition: Total remaining budget is negative.

Recommendation: Explain the amount exceeded and suggest reviewing non-essential spending and remaining obligations.

### Rule D: Budget under pressure

Condition:

- Spending is ahead of expected pace.
- Utilization has reached the configured warning threshold.

Recommendation: Explain both the spending variance and budget utilization. Encourage the user to review upcoming expenses.

### Rule E: Spending ahead of pace

Condition: Total spending exceeds expected spending, but the stronger warning conditions do not apply.

Recommendation: Explain the difference and provide the remaining allowance.

### Rule F: Spending within pace

Condition: Spending is equal to or below expected pace.

Recommendation: Encourage continued tracking and responsible use of remaining allocations.

## 6.2 Category-specific guidance

Generate additional guidance for categories that are:

- Over pace
- Over budget

Each recommendation must include:

- Category name
- Actual spending
- Expected spending
- Variance
- Remaining allocation
- Recommended action

Categories without an allocated budget must not receive misleading budget warnings.

## 6.3 Recommendation format

Every recommendation should follow this structure:

**Observation:** What happened?

**Evidence:** Which numbers support the observation?

**Reasoning:** Why did the adviser reach this conclusion?

**Action:** What should the user consider doing?

**Constraint:** What limit or risk should the user keep in mind?

Example:

Observation: Food spending is ahead of pace.

Evidence: ₦20,000 spent against an estimated ₦15,000.

Reasoning: Spending is ₦5,000 ahead of the estimated pace.

Action: Review upcoming food expenses and adjust spending.

Constraint: ₦10,000 remains in the monthly food allocation.

# 7. Financial Health Engine

The Financial Health Engine evaluates the user's overall financial position.

Proposed scoring weights:

| Dimension          | Weight |
| ------------------ | -----: |
| Cash flow          |    20% |
| Balance safety     |    15% |
| Budget performance |    25% |
| Savings            |    20% |
| Debt               |    20% |
| Total              |   100% |

Each dimension must produce a normalized score between zero and 100.

Overall Score = Sum of (Dimension Score × Dimension Weight)

Proposed classifications:

| Score  | Classification |
| ------ | -------------- |
| 80–100 | Low risk       |
| 60–79  | Moderate risk  |
| 0–59   | High risk      |

Important requirements:

- Missing information must not automatically become a zero score.
- An unavailable dimension must be handled explicitly.
- The application must explain why a score is unavailable.
- The score must not be presented as a regulated credit rating or a professional financial assessment.
- The scoring formula and thresholds must be documented and tested before release.

A health score should only be displayed when sufficient information exists to make the result meaningful.

# 8. Explanation Engine

The Explanation Engine is responsible for making the adviser's conclusions understandable.

Every generated recommendation should retain structured evidence.

Recommended structure:

- Recommendation ID
- Recommendation type
- Severity
- Title
- Summary
- Supporting figures
- Calculation inputs
- Calculation result
- Decision rule
- Suggested action
- Reporting period

Example:

Recommendation: Food spending ahead of pace

Actual: ₦20,000

Expected: ₦15,000

Variance: ₦5,000

Monthly budget: ₦30,000

Remaining: ₦10,000

Rule: Actual spending exceeds expected spending but remains below the monthly budget.

Conclusion: Spending is ahead of pace, not over budget.

The explanation must be generated from the same calculation results used by the adviser. It must not independently recalculate values in the interface.

# 9. Data quality and edge cases

The adviser must handle the following cases.

| Scenario                  | Expected behaviour                                     |
| ------------------------- | ------------------------------------------------------ |
| No transactions           | Explain that there is insufficient activity to analyse |
| No budget                 | Do not produce misleading budget scores                |
| Zero category allocation  | Do not divide by zero                                  |
| Negative remaining budget | Mark the category as over budget                       |
| Future transactions       | Exclude from historical calculations                   |
| Invalid dates             | Reject or safely exclude invalid records               |
| Missing opening balance   | Use the documented default, without inventing money    |
| Missing frequency         | Use an explicitly documented fallback                  |
| Zero remaining weeks      | Avoid division by zero                                 |
| Cancelled commitments     | Exclude from outstanding commitments                   |
| Paid commitments          | Exclude from outstanding commitments                   |
| Duplicate transactions    | Prevent accidental double counting where identifiable  |
| Edited transaction        | Recalculate affected results                           |
| Deleted transaction       | Recalculate affected results                           |

The selected reporting month must be respected throughout all calculations.

# 10. Adviser interface

The interface should contain the following sections.

## Financial Overview

- Available balance
- Safe-to-spend
- Monthly income
- Monthly expenses
- Cash flow

## Budget Performance

- Total budget
- Actual spending
- Expected spending
- Remaining budget
- Utilization percentage
- Category breakdown

## Spending Coach

- General financial observations
- Category-specific warnings
- Positive feedback
- Recommended actions

## Financial Health

- Overall score, when available
- Risk classification
- Dimension breakdown
- Explanation of the result

## Why am I seeing this?

Every important recommendation should have an explanation that users can open to see the figures and decision rule behind it.

# 11. Testing requirements

Every financial engine must have unit tests.

The Spending Coach must have tests for:

1. No budget.
2. Future reporting period.
3. Spending within pace.
4. Spending ahead of pace.
5. Budget under pressure.
6. Total budget exceeded.
7. Remaining weekly allowance.
8. No remaining allowance.
9. Category-specific over-pace warning.
10. Category-specific over-budget warning.
11. Zero-budget category.
12. Missing or invalid pacing frequency.

The Financial Position Engine must test:

1. Opening balance.
2. Income calculation.
3. Expense calculation.
4. Cash flow.
5. Cumulative available balance.
6. Outstanding commitments.
7. Safe-to-spend.
8. Paid and cancelled commitments.
9. Historical reporting periods.

The Budget Pacing Engine must test:

1. Different month lengths.
2. Leap years.
3. First and last day of month.
4. Formula-based breakdowns.
5. Fixed breakdowns.
6. Frequency units.
7. Remaining allowance.
8. Over-budget scenarios.
9. Invalid dates.
10. Zero remaining days.

Integration tests must verify that updating, creating or deleting a transaction changes the relevant adviser results.

# 12. Implementation phases

## Phase 1 — Financial foundation

- Confirm financial position calculations.
- Confirm reporting-period behaviour.
- Validate commitments and safe-to-spend.
- Add calculation tests.

## Phase 2 — Budget intelligence

- Finalize frequency units.
- Refine formula-based budget breakdowns.
- Implement frequency-aware expected spending.
- Validate weekly allowance calculations.
- Test category statuses.

## Phase 3 — Spending Coach

- Finalize decision rules.
- Implement structured recommendations.
- Include supporting evidence.
- Improve recommendation wording.
- Add comprehensive tests.

## Phase 4 — Financial Health

- Define dimension scoring formulas.
- Establish minimum data requirements.
- Implement score availability.
- Add risk classification and explanations.
- Test edge cases.

## Phase 5 — Adviser experience

- Build the consolidated adviser interface.
- Add recommendation explanations.
- Add actionable guidance.
- Validate offline behaviour.
- Complete end-to-end tests.

# 13. Product principles

The Financial Adviser must always follow these principles:

1. Accuracy before sophistication.
2. Explain conclusions instead of merely displaying warnings.
3. Never invent missing financial information.
4. Distinguish actual spending from expected spending.
5. Distinguish being ahead of pace from exceeding a budget.
6. Treat the monthly budget as the spending limit.
7. Treat weekly allowances as flexible guides.
8. Consider commitments when discussing available money.
9. Recalculate when financial records change.
10. Make recommendations understandable and actionable.

**Definition of success:** A user should be able to select any recommendation and understand exactly what information produced it, how the calculation was performed, why the rule was triggered, and what action they can take.
