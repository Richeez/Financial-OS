# Financial OS — Application Documentation

> **Personal Finance Management System**
>
> Financial OS is a personal finance management application designed to help individuals track income, manage expenses, plan budgets, monitor financial goals, understand cash flow, and make informed financial decisions.

| Property                | Details                                 |
| ----------------------- | --------------------------------------- |
| Application             | Financial OS                            |
| Version                 | 0.1.0                                   |
| Application type        | Personal finance management application |
| Framework               | Next.js 16                              |
| Language                | TypeScript                              |
| UI                      | React 19, Tailwind CSS 4                |
| Database                | IndexedDB                               |
| Database library        | Dexie.js                                |
| Reactive database hooks | Dexie React Hooks                       |
| Validation              | Zod                                     |
| Icons                   | Lucide React                            |
| Deployment target       | Vercel                                  |
| Application model       | Client-side, local-first                |
| Currency focus          | Nigerian Naira (NGN)                    |
| Banking integration     | Planned, not implemented                |

---

# 1. Introduction

## 1.1 What is Financial OS?

Financial OS is a personal financial management system that provides a centralized environment for recording, organizing, monitoring, and analyzing personal financial activities.

It is designed to give users visibility into:

- How much money they earn.
- How much money they spend.
- Where their money goes.
- How closely they follow their budgets.
- How much money remains available.
- How much debt they have repaid.
- How much they have saved.
- How close they are to achieving financial goals.
- Whether their financial habits are improving.

Rather than relying on spreadsheets, handwritten records, or disconnected financial applications, Financial OS brings these activities together in one dashboard.

## 1.2 Vision

To provide a simple, reliable, and extensible personal finance management system that helps users understand their financial position, establish better financial habits, and make decisions based on actual financial activity.

## 1.3 Mission

To make personal financial management easier through:

- Accurate financial records.
- Practical budgeting tools.
- Financial goal tracking.
- Automated calculations.
- Visual financial insights.
- Accessible, responsive application design.
- Reliable local data storage.
- Future financial institution integrations.

## 1.4 Core philosophy

Financial OS is built around one important principle:

**Financial decisions should be based on actual financial activity, not assumptions or planned figures.**

For this reason, the application distinguishes between:

| Concept           | Meaning                                                      |
| ----------------- | ------------------------------------------------------------ |
| Planned income    | Expected income                                              |
| Actual income     | Income recorded through transactions                         |
| Planned expenses  | Budget allocations                                           |
| Actual expenses   | Expenses recorded through transactions                       |
| Goal target       | Desired financial milestone                                  |
| Goal progress     | Amount actually accumulated, repaid, or achieved             |
| Available balance | Opening balance plus recorded income minus recorded expenses |

This separation prevents the application from presenting financial projections as actual financial results.

---

# 2. Application Objectives

Financial OS aims to achieve the following objectives.

### 2.1 Income management

Allow users to record and monitor money received from different income sources.

Examples:

- Salary.
- Freelance work.
- Business income.
- Contract payments.
- Gifts.
- Other income sources.

### 2.2 Expense management

Allow users to record, categorize, and analyze expenses.

Examples:

- Food.
- Transportation.
- Data.
- Family support.
- Miscellaneous expenses.
- Debt repayment.
- Savings contributions.
- Investments.

### 2.3 Budget management

Allow users to establish monthly spending limits and compare planned expenditure against actual expenditure.

### 2.4 Financial goal management

Allow users to establish measurable financial goals and track their progress.

Examples:

- Emergency fund.
- Debt repayment.
- Laptop purchase.
- Savings.
- Investments.
- Other purchases.

### 2.5 Financial monitoring

Provide a dashboard that summarizes financial activity and highlights areas requiring attention.

### 2.6 Financial awareness

Help users understand their spending patterns, cash flow, financial progress, and financial position.

---

# 3. Technology Stack

## 3.1 Frontend

### Next.js

Next.js provides the application framework.

Responsibilities include:

- Application routing.
- Page composition.
- Layout management.
- Static asset handling.
- Server-side capabilities for future integrations.
- Production builds and deployment.

The application uses the Next.js App Router.

### React

React powers the interactive user interface.

It is used for:

- Forms.
- Modals.
- Dashboard components.
- Interactive controls.
- Application state.
- Reusable UI components.

### TypeScript

TypeScript provides static type checking.

It helps maintain consistency across:

- Financial models.
- Database operations.
- Form inputs.
- Validation.
- Application services.
- Component properties.

The application should avoid unnecessary use of `any` and favor explicit types.

### Tailwind CSS

Tailwind CSS handles application styling.

It provides:

- Responsive layouts.
- Utility-based styling.
- Consistent spacing.
- Typography.
- Theme configuration.
- Component-level styling.

The application uses Tailwind CSS v4.

### Lucide React

Lucide React provides the icon system.

Icons are used throughout the interface for navigation, actions, transactions, and financial indicators.

## 3.2 Data storage

### IndexedDB

IndexedDB provides browser-based persistent storage.

Financial OS uses IndexedDB to store financial records locally.

### Dexie.js

Dexie.js provides a structured API for working with IndexedDB.

It handles:

- Database creation.
- Table definitions.
- Database migrations.
- Queries.
- Insertions.
- Updates.
- Deletions.
- Transactions.

### Dexie React Hooks

`dexie-react-hooks` provides reactive access to database data.

The `useLiveQuery` hook allows React components to update automatically when relevant database records change.

Example:

```tsx
const transactions = useLiveQuery(
  () => db.transactions.orderBy("date").reverse().toArray(),
  [],
  [],
);
```

The application does not need to manually refresh the page after every database update.

## 3.3 Validation

### Zod

Zod validates user input before it reaches database operations.

It is used for:

- Transaction validation.
- Budget validation.
- Financial settings validation.
- Goal validation.

The intended pattern is:

1. Collect input.
2. Convert input into the appropriate data types.
3. Validate using Zod.
4. Display validation errors.
5. Submit valid data to the database service.

## 3.4 Date handling

The application uses `date-fns` where date manipulation and formatting are required.

Date handling should consistently use ISO-compatible values for transaction storage.

## 3.5 Deployment

### Vercel

Vercel is the intended deployment platform.

Next.js is automatically detected during deployment.

A custom `vercel.json` is not required for a standard Next.js deployment.

---

# 4. System Architecture

## 4.1 Current architecture

Financial OS currently follows a local-first architecture.

```text
                  FINANCIAL OS
                       |
                       |
                Next.js Application
                       |
              React User Interface
                       |
              Application Hooks
                       |
              Finance Services
                       |
                 Dexie.js
                       |
                  IndexedDB
                       |
       --------------------------------
       |          |         |         |
  Transactions  Budgets   Goals   Settings
```

The browser's IndexedDB database is the primary persistent data store.

## 4.2 Architectural layers

### Presentation layer

Responsible for displaying information and collecting user input.

Examples:

- Dashboard.
- Transactions page.
- Budget page.
- Goals page.
- Settings page.
- Modals.
- Forms.
- Summary cards.
- Charts.

### Hooks layer

Provides reactive access to financial data.

Examples:

- `useTransactions`
- `useBudget`
- `useGoals`
- `useSettings`
- `useDashboardData`

Hooks isolate database subscriptions from presentation components.

### Service layer

Contains application-level financial operations.

Examples:

- Recording transactions.
- Saving budgets.
- Updating goals.
- Calculating financial metrics.
- Formatting currency.
- Managing settings.

### Database layer

Contains Dexie database definitions and CRUD operations.

The database layer is responsible for persistence and atomic database operations.

### Validation layer

Contains Zod schemas used to validate incoming data.

## 4.3 Data flow

A typical transaction creation workflow follows this sequence:

```text
User submits transaction form
             |
             v
       Form validation
             |
             v
       Zod validation
             |
             v
      Transaction service
             |
             v
        Dexie database
             |
             v
          IndexedDB
             |
             v
       useLiveQuery
             |
             v
      React components
             |
             v
       Updated dashboard
```

## 4.4 State management philosophy

Financial records are stored in IndexedDB rather than in temporary React state.

React state is reserved for interface concerns such as:

- Modal visibility.
- Selected month.
- Form values.
- Search input.
- Filters.
- Loading states.
- Validation errors.

The application should not introduce a second persistent source of truth for financial records.

---

# 5. Application Features

## 5.1 Dashboard

The dashboard is the central overview of the user's financial position.

It provides a consolidated view of financial activity for a selected month.

### Dashboard components

#### Financial summary

Displays:

- Monthly income.
- Monthly expenses.
- Available balance.
- Budget utilization.

#### Spending by category

Displays the distribution of expenses across categories.

#### Monthly cash flow

Compares income and expenses across recent months.

#### Budget progress

Compares planned budgets with actual expenditure.

#### Goal progress

Shows progress toward financial goals.

#### Recent transactions

Displays recent income and expense records.

#### Financial health score

Provides an indicative score based on selected financial indicators.

### Dashboard month selector

Users can select a month to inspect historical financial activity.

The selected month affects monthly metrics, including:

- Income.
- Expenses.
- Cash flow.
- Budget utilization.
- Recent transactions.
- Spending by category.

Cumulative metrics, such as available balance and goal progress, should be clearly distinguished from monthly metrics.

---

## 5.2 Transaction management

Transactions represent actual recorded financial activity.

The application supports two transaction types:

```ts
export type TransactionType = "income" | "expense";
```

### Income

Money received by the user.

Examples:

- Salary.
- Freelance payment.
- Business revenue.
- Other income.

### Expense

Money leaving the user's available cash position.

Examples:

- Food.
- Transportation.
- Data.
- Family support.
- Debt repayment.
- Savings contributions.
- Investment contributions.

### Expense categories

```ts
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
```

### Transaction operations

The transaction management system is intended to support:

- Create transaction.
- View transaction.
- Edit transaction.
- Delete transaction.
- Filter transactions.
- Search transactions.
- View monthly transaction history.
- Categorize expenses.

### Transaction data model

```ts
export interface Transaction {
  id?: number;
  type: TransactionType;
  amount: number;
  category?: ExpenseCategory;
  description: string;
  date: string;
  createdAt: string;
  updatedAt?: string;
}
```

The current goal-contribution work introduces an optional relationship:

```ts
goalId?: number;
```

This links a goal contribution to the corresponding financial goal.

### Transaction integrity

Transactions associated with financial goals must not be edited or deleted independently of their corresponding goal progress.

The goal and transaction changes should occur inside a Dexie transaction.

This prevents inconsistent records when one operation succeeds and another fails.

---

## 5.3 Budget management

Budget management allows users to define how much they intend to spend during a given month.

A budget represents a spending plan, not actual expenditure.

### Current budget categories

```ts
export interface Budget {
  id?: number;
  month: string;
  food: number;
  transport: number;
  data: number;
  family: number;
  miscellaneous: number;
}
```

### Default budget

The current planning baseline is:

| Category       | Planned amount |
| -------------- | -------------: |
| Food           |        ₦18,000 |
| Transport      |        ₦26,000 |
| Data           |        ₦10,000 |
| Family support |        ₦23,000 |
| Miscellaneous  |        ₦15,000 |
| **Total**      |    **₦92,000** |

These figures are defaults for planning. They must not be interpreted as actual spending.

### Budget calculations

For each category:

```text
Budget Remaining = Planned Budget - Actual Spending
```

Budget utilization:

```text
Budget Utilization =
(Actual Spending / Planned Budget) × 100
```

### Example

| Metric               |  Amount |
| -------------------- | ------: |
| Planned food budget  | ₦18,000 |
| Actual food spending | ₦12,000 |
| Remaining budget     |  ₦6,000 |
| Utilization          |  66.67% |

### Budget operations

The budget system supports:

- Creating a monthly budget.
- Editing a monthly budget.
- Retrieving a budget by month.
- Comparing actual expenditure against planned expenditure.
- Displaying category-level utilization.

Only one budget record should exist per month.

---

## 5.4 Financial goals

Financial goals allow users to define and monitor measurable financial targets.

### Goal types

```ts
export type GoalType = "debt" | "savings" | "investment" | "purchase" | "other";
```

### Goal data model

```ts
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
```

### Goal properties

| Property       | Description               |
| -------------- | ------------------------- |
| Name           | Goal title                |
| Type           | Goal classification       |
| Target amount  | Desired financial amount  |
| Current amount | Actual progress           |
| Deadline       | Optional completion date  |
| Created date   | Date the goal was created |
| Updated date   | Most recent modification  |

### Goal calculations

Goal progress:

```text
Goal Progress =
(Current Amount / Target Amount) × 100
```

Remaining amount:

```text
Goal Remaining =
Maximum(Target Amount - Current Amount, 0)
```

### Goal contributions

When a user contributes to a goal:

1. Validate the contribution amount.
2. Retrieve the goal.
3. Calculate the remaining target.
4. Ensure the contribution does not exceed the remaining target.
5. Update the goal's current amount.
6. Create the corresponding transaction.
7. Commit both changes atomically.

Conceptually:

```text
Goal contribution
        |
        v
Update goal progress
        |
        v
Create financial transaction
        |
        v
Commit both operations
```

### Debt goal interpretation

For debt goals:

- `targetAmount` represents the original repayment target.
- `currentAmount` represents the amount repaid.
- Remaining debt is calculated as:

```text
Outstanding Debt =
Target Amount - Amount Repaid
```

The application must not interpret `currentAmount` as outstanding debt.

### Savings goal interpretation

For savings goals:

- `targetAmount` represents the desired savings target.
- `currentAmount` represents the amount actually accumulated toward that target.

The application should not automatically mark planned savings allocations as actual savings.

### Important accounting limitation

The current MVP records savings and investment contributions as expense transactions to reflect money leaving available spending cash.

A future account-based model should distinguish:

- Expenses: money consumed.
- Transfers: money moved between accounts.
- Investments: money moved into investment assets.
- Debt repayments: liabilities reduced.

This distinction is necessary for accurate net-worth calculations.

---

## 5.5 Financial settings

Financial settings provide baseline values used by the application.

### Data model

```ts
export interface FinancialSettings {
  id?: number;
  monthlyIncome: number;
  tithePercentage: number;
  minimumBalance: number;
  openingBalance: number;
}
```

### Settings properties

| Setting          | Purpose                       |
| ---------------- | ----------------------------- |
| Monthly income   | Expected income for planning  |
| Tithe percentage | Percentage used for planning  |
| Minimum balance  | Desired minimum cash buffer   |
| Opening balance  | Actual starting cash position |

### Opening balance

Opening balance represents money the user already had when they started using Financial OS.

It is not a new income transaction.

For example:

```text
Opening balance: ₦50,000
Recorded income: ₦150,000
Recorded expenses: ₦92,000
--------------------------------
Available balance: ₦108,000
```

### Monthly income

The configured monthly income is a planning/reference value.

It must not be automatically added to the actual financial balance.

Only recorded income transactions affect the balance calculation.

### Minimum balance

The minimum balance represents the user's desired safety threshold.

It is used by the financial health calculation to evaluate balance safety.

---

# 6. Financial Calculation Engine

The calculation engine is responsible for deriving financial metrics from stored records.

Calculations should be implemented in reusable functions rather than duplicated across UI components.

## 6.1 Total income

```ts
export function calculateIncome(transactions: Transaction[]): number {
  return transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
}
```

## 6.2 Total expenses

```ts
export function calculateExpenses(transactions: Transaction[]): number {
  return transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
}
```

## 6.3 Cash flow

```text
Cash Flow = Income - Expenses
```

Positive cash flow means recorded income exceeds recorded expenses.

Negative cash flow means recorded expenses exceed recorded income.

## 6.4 Available balance

The current balance model is:

```text
Available Balance =
Opening Balance
+ Recorded Income
- Recorded Expenses
```

This represents the calculated balance based on the financial records maintained in Financial OS.

It is not necessarily the user's actual bank balance.

## 6.5 Category spending

```text
Category Spending =
Sum of expenses assigned to a category
```

This calculation supports spending analysis and budget comparison.

## 6.6 Total budget

```text
Total Budget =
Food
+ Transport
+ Data
+ Family Support
+ Miscellaneous
```

## 6.7 Budget remaining

```text
Budget Remaining =
Total Budget - Actual Budgeted Spending
```

## 6.8 Goal progress

```text
Goal Progress =
(Current Amount / Target Amount) × 100
```

The result should be capped at 100% for progress visualization.

## 6.9 Financial health score

The financial health score is an indicative personal tracking metric.

It is not a credit score, regulated financial assessment, or professional financial rating.

The proposed factors are:

| Factor                  |   Weight |
| ----------------------- | -------: |
| Cash flow               |      20% |
| Balance safety          |      15% |
| Budget control          |      25% |
| Savings progress        |      20% |
| Debt repayment progress |      20% |
| **Total**               | **100%** |

### Cash flow score

Measures the proportion of income remaining after expenses.

```text
Cash Flow Score =
(Cash Flow / Income) × 100
```

The score is clamped between 0 and 100.

If there is no recorded income, the factor receives zero.

### Balance safety score

Compares available balance with the configured minimum balance.

```text
Balance Safety Score =
(Available Balance / Minimum Balance) × 100
```

The result is clamped between 0 and 100.

If the minimum balance is zero, the current proposed logic treats a non-negative available balance as fully safe.

### Budget control score

The proposed scoring model rewards staying within budget and gradually penalizes overspending.

| Budget utilization |               Score |
| ------------------ | ------------------: |
| 80% or less        |                 100 |
| 90%                |                  85 |
| 100%               |                  70 |
| 110%               |                  50 |
| 120%               |                  30 |
| Above 120%         | Progressively lower |

### Savings progress score

Measures the percentage of savings goal targets achieved.

### Debt repayment score

Measures the percentage of debt repayment targets achieved.

### Missing data

When a factor is not applicable, such as when no budget or savings goal exists, its weight should be excluded and the remaining weights normalized.

The application should communicate that the score is based on available recorded information.

---

# 7. Database Design

## 7.1 Database name

```text
financial-os
```

## 7.2 Current tables

| Table        | Responsibility                        |
| ------------ | ------------------------------------- |
| transactions | Stores income and expense records     |
| budgets      | Stores monthly spending plans         |
| goals        | Stores financial targets and progress |
| settings     | Stores financial configuration        |

## 7.3 Transaction table

Suggested Dexie schema:

```ts
transactions: "++id, type, category, date, createdAt";
```

If the goal relationship has been implemented:

```ts
transactions: "++id, type, category, date, createdAt, goalId";
```

## 7.4 Budget table

```ts
budgets: "++id, month";
```

## 7.5 Goals table

```ts
goals: "++id, type, name, createdAt";
```

## 7.6 Settings table

```ts
settings: "++id";
```

The application should maintain one settings record.

## 7.7 Database migrations

Dexie database changes should use explicit version increments.

For example:

```ts
this.version(1).stores({
  transactions: "++id, type, category, date, createdAt",
  budgets: "++id, month",
  goals: "++id, type, name, createdAt",
  settings: "++id",
});
```

A later schema version can add indexes:

```ts
this.version(2).stores({
  transactions: "++id, type, category, date, createdAt, goalId",
  budgets: "++id, month",
  goals: "++id, type, name, createdAt",
  settings: "++id",
});
```

Do not reuse an existing version number. Merge new schema changes into the appropriate next migration.

## 7.8 Database integrity

Important database rules:

- Use primary keys for persisted records.
- Avoid duplicate monthly budgets.
- Maintain a single settings record.
- Validate amounts before writing.
- Use atomic transactions for related database operations.
- Preserve historical transaction records.
- Avoid silently creating fabricated financial activity.
- Keep goal progress synchronized with linked contributions.

---

# 8. Project Structure

The following represents the intended organization of the current application. Individual files may be added as implementation progresses.

```text
financial-os/
│
├── public/
│   ├── icons/
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   ├── icon-maskable-192.png
│   │   └── icon-maskable-512.png
│   │
│   ├── offline.html
│   └── sw.js
│
├── src/
│   │
│   ├── app/
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   │
│   │   │   ├── transactions/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── budget/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── goals/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   │
│   │   ├── api/
│   │   │   └── (future server endpoints)
│   │   │
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── manifest.ts
│   │
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── FinancialSummary.tsx
│   │   │   ├── SpendingByCategory.tsx
│   │   │   ├── MonthlyCashFlow.tsx
│   │   │   ├── BudgetProgress.tsx
│   │   │   ├── GoalProgress.tsx
│   │   │   ├── FinancialHealthScore.tsx
│   │   │   └── DashboardRecentTransactions.tsx
│   │   │
│   │   ├── modals/
│   │   │   ├── TransactionModal.tsx
│   │   │   └── GoalContributionModal.tsx
│   │   │
│   │   ├── layout/
│   │   ├── transactions/
│   │   ├── budget/
│   │   ├── goals/
│   │   └── pwa/
│   │       └── ServiceWorkerRegistration.tsx
│   │
│   ├── hooks/
│   │   ├── use-transactions.ts
│   │   ├── use-budget.ts
│   │   ├── use-goals.ts
│   │   ├── use-settings.ts
│   │   └── use-dashboard-data.ts
│   │
│   ├── lib/
│   │   ├── db.ts
│   │   │
│   │   ├── db/
│   │   │   ├── types/
│   │   │   │   └── finance.ts
│   │   │   │
│   │   │   ├── transactions.ts
│   │   │   ├── budgets.ts
│   │   │   ├── goals.ts
│   │   │   └── settings.ts
│   │   │
│   │   ├── finance/
│   │   │   ├── calculations.ts
│   │   │   ├── currency.ts
│   │   │   ├── month.ts
│   │   │   ├── default-budget.ts
│   │   │   └── default-settings.ts
│   │   │
│   │   └── validation/
│   │       ├── transaction.ts
│   │       ├── budget.ts
│   │       ├── goal.ts
│   │       └── settings.ts
│   │
│   └── utils/
│       └── index.ts
│
├── package.json
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
└── README.md
```

This is an architectural reference, not a claim that every listed file already exists.

---

# 9. User Interface and Navigation

The primary application navigation consists of:

| Route           | Purpose                   |
| --------------- | ------------------------- |
| `/`             | Financial dashboard       |
| `/transactions` | Transaction management    |
| `/budget`       | Monthly budget management |
| `/goals`        | Financial goal management |
| `/settings`     | Financial configuration   |

## 9.1 Dashboard layout

The dashboard should provide:

- A clear page heading.
- Month selection.
- An action to add transactions.
- Summary cards.
- Financial charts.
- Budget progress.
- Goal progress.
- Health score.
- Recent transaction activity.

## 9.2 Responsive design

The application should work across:

- Desktop computers.
- Tablets.
- Mobile phones.

Important interface considerations include:

- Responsive navigation.
- Touch-friendly buttons.
- Readable financial figures.
- Responsive chart layouts.
- Mobile-friendly forms.
- Accessible modal interactions.

## 9.3 Design system

The application's primary brand color is:

```css
--primary: #6424a7;
```

The UI should use consistent semantic tokens for:

- Background.
- Foreground.
- Primary.
- Secondary.
- Muted.
- Border.
- Input.
- Ring.
- Card.
- Destructive states.

Financial indicators may use semantic colors:

- Green: positive income or progress.
- Red: expenses, overspending, or warnings.
- Amber: caution.
- Neutral: ordinary information.

---

# 10. Progressive Web Application (PWA)

Financial OS is designed to support installation as a Progressive Web App.

This makes it possible to access the application from a supported browser as an installed application.

## 10.1 Web app manifest

The manifest defines:

- Application name.
- Short name.
- Description.
- Start URL.
- Display mode.
- Theme color.
- Background color.
- Application icons.

The manifest is provided through:

```text
src/app/manifest.ts
```

## 10.2 Service worker

The service worker is located at:

```text
public/sw.js
```

Its responsibilities include:

- Pre-caching essential assets.
- Managing cache versions.
- Providing an offline fallback.
- Serving eligible cached assets.
- Removing outdated caches.

## 10.3 Offline behavior

The current offline strategy is basic.

It should not be interpreted as complete offline support for every route or operation.

A more complete implementation should verify:

- Previously visited routes.
- Static assets.
- Offline transaction creation.
- Offline edits and deletions.
- Database persistence.
- Cache updates.
- Reconnection behavior.

IndexedDB already allows local data access without a network connection, but application assets and routes must also be available offline.

## 10.4 Installation

On supported browsers, users should be able to install Financial OS through the browser's installation option.

The installed application should open in standalone display mode where supported.

---

# 11. Security and Data Privacy

Financial information requires careful handling.

## 11.1 Local data storage

The current application stores financial information in browser IndexedDB.

This means data is associated with the browser profile and device.

It does not automatically synchronize across devices.

## 11.2 Device security

Users should:

- Protect their device with a secure screen lock.
- Avoid sharing browser profiles.
- Keep their operating system and browser updated.
- Avoid using untrusted devices for sensitive financial information.
- Maintain backups where possible.

## 11.3 Application security

Recommended security measures include:

- Validate all user input.
- Avoid exposing secrets in client-side code.
- Use HTTPS in production.
- Keep dependencies updated.
- Apply appropriate security headers.
- Avoid logging sensitive financial data.
- Handle database errors safely.
- Restrict future server endpoints to authorized users.

## 11.4 Data privacy limitations

The current local-first application does not provide:

- User authentication.
- Server-side encrypted backup.
- Cross-device synchronization.
- Remote account recovery.
- Centralized user data management.

These capabilities require additional architecture.

---

# 12. Banking API Integration — Future Feature

> **Status: Not implemented.**
>
> Financial OS has not yet connected to any bank, open banking provider, or financial institution.

Banking integration is a planned extension of the application.

## 12.1 Objective

Allow users to connect supported financial accounts and import bank transactions into Financial OS.

Potential capabilities include:

- Connecting bank accounts.
- Retrieving account details.
- Retrieving bank balances.
- Importing transactions.
- Synchronizing transaction history.
- Detecting duplicate transactions.
- Reconciliation.
- Disconnecting accounts.
- Managing consent.

## 12.2 Proposed architecture

```text
                Financial OS
                     |
                React UI
                     |
              Next.js Server
                     |
             Banking Service
                     |
            Open Banking Provider
                     |
                    Bank
```

The server should communicate with the banking provider.

Bank secret keys and provider access tokens must never be exposed to client-side JavaScript.

## 12.3 Potential provider

Mono is a provider worth evaluating for Nigerian account connectivity.

Provider selection should be based on:

- Supported Nigerian financial institutions.
- Transaction history availability.
- Balance availability.
- Consent management.
- API reliability.
- Pricing.
- Sandbox availability.
- Webhook support.
- Security requirements.
- Regulatory and contractual requirements.

Provider capabilities must be verified against current documentation before implementation.

## 12.4 Proposed financial account model

```ts
export interface FinancialAccount {
  id?: number;
  name: string;
  institutionName: string;
  accountType: "bank" | "wallet" | "cash";
  accountNumber?: string;
  provider: "mono" | "manual";
  providerAccountId?: string;
  currency: string;
  balance?: number;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt?: string;
}
```

## 12.5 Proposed transaction extensions

```ts
export interface BankTransactionMetadata {
  accountId?: number;
  externalId?: string;
  source?: "manual" | "bank";
}
```

These fields will allow the application to identify the source of a transaction and prevent duplicate imports.

The final model should be designed carefully before the banking integration is implemented.

## 12.6 Proposed synchronization workflow

```text
Connect bank account
        |
        v
User grants consent
        |
        v
Provider establishes connection
        |
        v
Server retrieves account data
        |
        v
Normalize bank transactions
        |
        v
Check external transaction IDs
        |
        v
Detect duplicates
        |
        v
Import new transactions
        |
        v
Refresh dashboard
```

## 12.7 Banking security requirements

Before production integration:

- Keep provider secret keys server-side.
- Encrypt sensitive access tokens at rest.
- Use HTTPS.
- Verify webhook signatures.
- Validate all incoming provider data.
- Implement consent revocation.
- Avoid storing online banking passwords.
- Implement appropriate access controls.
- Define retention and deletion policies.
- Review applicable Nigerian regulatory requirements.

## 12.8 Bank reconciliation

The future application should distinguish between:

**Bank balance:** Balance reported by the financial institution.

**Financial OS calculated balance:** Balance derived from the user's opening balance and recorded transactions.

The difference can be displayed as a reconciliation figure.

```text
Bank balance
      -
Financial OS calculated balance
      =
Reconciliation difference
```

A discrepancy may indicate missing, duplicated, pending, or incorrectly recorded transactions.

---

# 13. Financial Data and Accounting Rules

The following rules are important for preserving financial accuracy.

## 13.1 Never treat planned income as actual income

A monthly income setting is a reference value.

It must not automatically create income transactions.

## 13.2 Never treat a budget as actual expenditure

Budget allocations represent intended spending.

Only expense transactions represent recorded spending.

## 13.3 Never treat a goal target as actual progress

A goal's target amount represents the desired result.

Only actual contributions or repayments should increase current progress.

## 13.4 Opening balance is not income

Opening balance represents the user's starting financial position.

It must not be added to the income transaction total.

## 13.5 Goal contributions must remain synchronized

Goal progress and associated transactions should be updated atomically.

## 13.6 Historical records should remain accurate

Editing or deleting transactions must update all related financial records.

## 13.7 Avoid fabricated financial records

Default settings and budget templates must never create false transaction history or artificial goal progress.

## 13.8 Prevent duplicate transactions

Future bank imports must use stable provider transaction identifiers and idempotent synchronization.

---

# 14. Error Handling

The application should handle errors consistently.

Potential errors include:

- Invalid form input.
- Invalid financial amounts.
- Missing database records.
- Duplicate monthly budgets.
- Missing goal records.
- Goal contribution exceeding the target.
- Database transaction failure.
- IndexedDB unavailable.
- Storage quota exceeded.
- Service worker registration failure.
- Banking provider failure (future).
- Network interruption (future).

User-facing errors should be understandable and actionable.

Technical details should be logged appropriately without exposing sensitive financial information.

---

# 15. Performance and Maintainability

## 15.1 Database queries

Use indexed Dexie queries where appropriate.

Avoid repeatedly loading and filtering large datasets in unrelated components.

## 15.2 Reactive subscriptions

Use `useLiveQuery` for database-backed UI.

Keep subscriptions focused so that unrelated database changes do not cause unnecessary work.

## 15.3 Reusable calculations

Financial calculations should live in reusable utility modules.

UI components should display derived values rather than implement their own competing calculation logic.

## 15.4 Type safety

Maintain strong TypeScript types across the application.

Avoid:

- Unnecessary `any`.
- Unsafe type assertions.
- Duplicated interfaces.
- Inconsistent amount types.
- Unvalidated database writes.

## 15.5 Component responsibilities

Components should have clear responsibilities.

For example:

- A transaction modal handles transaction input.
- A transaction service handles transaction operations.
- A calculation module derives financial metrics.
- A dashboard component presents the resulting metrics.

---

# 16. Testing Strategy

Financial calculations require particular attention because incorrect calculations can mislead users.

## 16.1 Unit tests

Recommended tests for:

### Calculations

- Income calculation.
- Expense calculation.
- Cash flow.
- Available balance.
- Category totals.
- Budget remaining.
- Budget utilization.
- Goal progress.
- Debt remaining.
- Financial health score.

### Validation

- Positive transaction amounts.
- Invalid negative amounts.
- Required expense categories.
- Valid budget values.
- Valid goal targets.
- Valid settings percentages.

## 16.2 Database tests

Test:

- Creating transactions.
- Updating transactions.
- Deleting transactions.
- Creating budgets.
- Updating budgets.
- Preventing duplicate monthly budgets.
- Creating goals.
- Recording contributions.
- Reversing goal contributions.
- Updating settings.
- Database migrations.

## 16.3 Integration tests

Verify that:

1. A transaction is recorded.
2. IndexedDB is updated.
3. Reactive hooks receive the change.
4. Dashboard calculations update.
5. Financial summaries display the correct figures.

For goal contributions, verify that the goal and transaction remain synchronized after both successful and failed operations.

## 16.4 End-to-end tests

Recommended workflows:

- Create an income transaction.
- Create an expense transaction.
- Edit a transaction.
- Delete a transaction.
- Create a monthly budget.
- Compare planned and actual spending.
- Create a savings goal.
- Contribute to a goal.
- Edit or delete a linked contribution.
- Update financial settings.
- Verify available balance.
- Navigate between dashboard sections.

## 16.5 PWA tests

Verify:

- Manifest validity.
- Icon availability.
- Installation behavior.
- Service worker registration.
- Cache version upgrades.
- Offline fallback.
- Offline database operations.

---

# 17. Deployment and Environment Configuration

## 17.1 Local development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

Run linting:

```bash
npm run lint
```

## 17.2 Deployment to Vercel

Recommended process:

1. Push the application to GitHub.
2. Import the repository into Vercel.
3. Allow Vercel to detect Next.js.
4. Configure environment variables if required.
5. Deploy.
6. Verify the production application.
7. Verify the manifest and service worker.
8. Test installation on a supported device.

A standard Next.js deployment does not require a custom `vercel.json`.

## 17.3 Environment variables

The current local-only application does not require banking API credentials.

Future banking integration may introduce:

```env
MONO_SECRET_KEY=
MONO_PUBLIC_KEY=
```

These are illustrative variable names only. Actual environment variables must follow the selected provider's current integration documentation.

Never prefix a secret key with `NEXT_PUBLIC_`.

---

# 18. Current Implementation Status

The following table distinguishes the current application work from planned functionality.

| Area                                  | Status                                  |
| ------------------------------------- | --------------------------------------- |
| Next.js application setup             | Implemented                             |
| TypeScript configuration              | Implemented                             |
| Tailwind CSS styling                  | Implemented                             |
| Dexie database foundation             | Implemented                             |
| Transaction model                     | Implemented                             |
| Transaction CRUD foundation           | Implemented                             |
| Budget management                     | Implemented                             |
| Budget validation                     | Implemented                             |
| Goal management                       | Implemented                             |
| Goal contribution workflow            | In progress                             |
| Goal/transaction synchronization      | In progress                             |
| Financial settings                    | Implemented in current development plan |
| Opening balance calculation           | Implemented in current development plan |
| Dashboard summary                     | In progress                             |
| Spending by category                  | In progress                             |
| Monthly cash flow                     | In progress                             |
| Budget progress visualization         | In progress                             |
| Goal progress visualization           | In progress                             |
| Financial health score                | In progress                             |
| Transaction search and filtering      | Planned                                 |
| Full transaction edit/delete UI       | Planned                                 |
| Bank account management               | Not implemented                         |
| Banking API integration               | Not implemented                         |
| Automatic transaction synchronization | Not implemented                         |
| Bank reconciliation                   | Not implemented                         |
| User authentication                   | Not implemented                         |
| Cloud backup                          | Not implemented                         |
| Multi-device synchronization          | Not implemented                         |
| Automated financial reports           | Planned                                 |

**Note:** This status reflects the documented development history. It should be checked against the current repository before being used as a release checklist.

---

# 19. Product Roadmap

## Phase 1 — Core financial foundation

- [x] Establish Next.js application.
- [x] Set up TypeScript.
- [x] Configure Tailwind CSS.
- [x] Set up Dexie and IndexedDB.
- [x] Define core financial models.
- [x] Establish transaction management foundation.
- [x] Establish budget management foundation.
- [x] Establish goal management foundation.
- [x] Establish financial settings foundation.

## Phase 2 — Dashboard and financial insights

- [x] Establish dashboard foundation.
- [ ] Monthly dashboard filtering.
- [ ] Financial summary.
- [ ] Spending analysis.
- [ ] Monthly cash-flow visualization.
- [ ] Budget progress.
- [ ] Goal progress.
- [ ] Financial health score.
- [ ] Dashboard refinements.

## Phase 3 — Transaction management

- [ ] Complete transaction management page.
- [ ] Search transactions.
- [ ] Filter by month.
- [ ] Filter by category.
- [ ] Filter by transaction type.
- [ ] Edit transactions.
- [ ] Delete transactions.
- [ ] Synchronize goal-linked transaction changes.

## Phase 4 — Financial accuracy

- [ ] Complete transaction-to-goal consistency.
- [ ] Add transaction history safeguards.
- [ ] Improve error handling.
- [ ] Review financial calculation edge cases.
- [ ] Add comprehensive tests.
- [ ] Improve balance reconciliation within local records.

## Phase 5 — PWA and accessibility

- [x] Create web app manifest.
- [x] Establish service worker.
- [x] Add application icons.
- [ ] Test installation.
- [ ] Improve offline support.
- [ ] Verify mobile navigation.
- [ ] Test production caching.

## Phase 6 — Banking integration

- [ ] Evaluate Nigerian banking API providers.
- [ ] Select a provider.
- [ ] Review pricing and compliance requirements.
- [ ] Create secure server-side integration.
- [ ] Add financial account model.
- [ ] Add bank account management.
- [ ] Implement consent-based account connection.
- [ ] Import bank transactions.
- [ ] Prevent duplicate imports.
- [ ] Implement transaction synchronization.
- [ ] Implement balance reconciliation.
- [ ] Add account disconnection.

## Phase 7 — Advanced financial management

- [ ] Multiple financial accounts.
- [ ] Cash account tracking.
- [ ] Wallet tracking.
- [ ] Transfers between accounts.
- [ ] Asset tracking.
- [ ] Net-worth calculation.
- [ ] Recurring transactions.
- [ ] Automated categorization.
- [ ] Financial reports.
- [ ] Export to CSV and Excel.
- [ ] Financial insights and trends.

## Phase 8 — Cloud and multi-device support

- [ ] User authentication.
- [ ] Server-side database.
- [ ] Encrypted backup.
- [ ] Multi-device synchronization.
- [ ] Data recovery.
- [ ] Account management.
- [ ] Secure data export and deletion.

---

# 20. Known Limitations

The current local-first implementation has several limitations.

### 20.1 Browser-specific storage

IndexedDB data is tied to the browser profile and device.

Clearing browser data can remove the application's financial records.

### 20.2 No automatic synchronization

Financial records are not automatically shared between devices.

### 20.3 No bank connectivity

Transactions must currently be recorded manually.

### 20.4 No verified bank balance

The calculated balance is based on the opening balance and recorded transactions.

It is not independently verified by a bank.

### 20.5 Manual categorization

Imported transaction categorization is a future feature.

### 20.6 Limited accounting model

The current transaction model does not fully distinguish expenses, transfers, asset purchases, and liability reductions.

An account-based accounting model is recommended before introducing advanced net-worth reporting.

### 20.7 No multi-user access control

The current architecture is intended for a single user's local application.

Authentication and server-side authorization will be required before supporting cloud accounts or shared access.

---

# 21. Future Architectural Direction

Financial OS should evolve without unnecessarily replacing its existing local-first foundation.

The recommended long-term architecture is:

```text
                       FINANCIAL OS
                            |
             -----------------------------
             |                           |
         Frontend                    Backend API
             |                           |
       React / Next.js             Application Services
             |                           |
       Local IndexedDB             Server Database
             |                           |
       Local-first UI              User Accounts
             |                           |
             |                    Banking Integrations
             |                           |
             |                    External Providers
             |                           |
             -------- Synchronization ----
```

The future architecture should support:

- Local-first operation.
- Optional cloud synchronization.
- Multiple accounts.
- Bank connectivity.
- Secure financial data management.
- Data portability.
- Reliable transaction synchronization.

The backend should become the trusted integration boundary for external services, while IndexedDB can continue to provide responsive local access.

---

# 22. Glossary

| Term                   | Definition                                                   |
| ---------------------- | ------------------------------------------------------------ |
| Available balance      | Opening balance plus recorded income minus recorded expenses |
| Budget                 | Planned spending allocation                                  |
| Cash flow              | Income minus expenses over a period                          |
| Debt repayment         | Money applied toward reducing a debt                         |
| Expense                | Recorded money outflow                                       |
| Financial goal         | A measurable financial target                                |
| Financial health score | An indicative score based on selected financial indicators   |
| Goal contribution      | Money recorded toward a goal                                 |
| IndexedDB              | Browser-based persistent database                            |
| Opening balance        | Starting financial position when tracking begins             |
| PWA                    | Progressive Web Application                                  |
| Transaction            | A recorded financial event                                   |
| Budget utilization     | Actual spending as a percentage of planned spending          |
| Reconciliation         | Comparing independently calculated financial balances        |
| Open Banking           | Permission-based sharing of financial data through APIs      |

---

# 23. Conclusion

Financial OS is designed to be more than a transaction tracker.

It is intended to become a structured personal financial management system that combines financial records, budgeting, savings, debt management, and financial insights.

Its architecture prioritizes:

1. Accuracy of financial records.
2. Clear separation between planned and actual financial activity.
3. Reliable local data persistence.
4. Reusable financial calculations.
5. Maintainable TypeScript architecture.
6. Responsive user experience.
7. Secure integration with external financial services when introduced.

The immediate development priority is to complete the core financial workflows, strengthen transaction and goal consistency, verify dashboard calculations, and improve the application's reliability.

Banking API integration, cloud synchronization, and advanced financial management should follow once the underlying financial model is stable.

**Financial OS — Understand your money. Manage your finances. Build your future.**
