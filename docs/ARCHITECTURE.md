# Financial OS Architecture

## 1. Overview

Financial OS currently follows a **local-first architecture**.

The application is designed so that core financial functionality can operate directly from the user's browser without requiring a remote backend or banking connection.

The current high-level architecture is:

```text
┌──────────────────────────────┐
│          Next.js UI          │
│                              │
│ Dashboard                    │
│ Transactions                 │
│ Budget                       │
│ Goals
  Commitments                  │
│ Settings                     │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│        React Hooks           │
│                              │
│ useLiveQuery()               │
│ Data / UI State              │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│      Finance Services        │
│                              │
│ Calculations                 │
│ Validation                   │
│ Financial Mutations          │
│ Monthly Aggregation          │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│           Dexie.js           │
│                              │
│ Database Abstraction         │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│          IndexedDB           │
│                              │
│ Local Browser Storage        │
└──────────────────────────────┘
```

---

# 2. Architectural Goals

The architecture is designed around the following goals:

1. Keep financial data local by default.
2. Keep financial calculations predictable.
3. Separate UI concerns from financial logic.
4. Make financial data reactive.
5. Prevent unnecessary duplication of derived data.
6. Make financial mutations safe.
7. Keep the application usable offline.
8. Make future cloud synchronization possible.
9. Make future banking integration possible.
10. Keep the codebase maintainable as the application grows.

---

# 3. Architectural Style

Financial OS currently follows a combination of:

- Component-based UI architecture.
- Layered application architecture.
- Local-first data architecture.
- Reactive data access.
- Service-oriented financial logic.

The primary data flow is:

```text
User Interaction
      ↓
React Component
      ↓
React Hook
      ↓
Finance Service
      ↓
Validation
      ↓
Dexie
      ↓
IndexedDB
      ↓
Reactive Query
      ↓
React Component
      ↓
Updated UI
```

---

# 4. Presentation Layer

The presentation layer is responsible for the user interface.

It includes:

- Pages.
- Layouts.
- Navigation.
- Cards.
- Tables.
- Forms.
- Dialogs.
- Charts.
- Buttons.
- Empty states.
- Loading states.
- Error states.

The presentation layer should focus primarily on:

```text
Display Data
Collect Input
Trigger Actions
Display Feedback
```

It should avoid containing complex financial rules.

---

## 4.1 Pages

Next.js App Router pages provide route-level UI.

Current primary routes include:

```text
/
 /transactions
 /budget
 /goals
 /settings
```

The dashboard is the main application entry point.

---

## 4.2 Components

Components should be organized around features and responsibilities.

For example:

```text
components/
├── dashboard/
├── transactions/
├── budget/
├── goals/
├── settings/
├── layout/
└── pwa/
```

Feature-specific components should remain close to the feature they support.

---

# 5. Hooks Layer

React hooks provide application data and behavior to UI components.

Examples include:

```text
use-transactions
use-budget
use-goals
use-dashboard-data
```

Hooks act as a bridge between the React UI and the underlying finance/database layers.

---

## 5.1 Reactive Data

Dexie and `dexie-react-hooks` allow the application to subscribe to IndexedDB changes.

Conceptually:

```text
IndexedDB Change
      ↓
useLiveQuery()
      ↓
React State Update
      ↓
Component Re-render
```

This allows financial information displayed on the dashboard to update when underlying data changes.

---

# 6. Finance Layer

The finance layer contains reusable financial logic.

This layer should not depend heavily on individual UI components.

Responsibilities include:

- Income calculations.
- Expense calculations.
- Cash-flow calculations.
- Budget calculations.
- Goal calculations.
- Progress calculations.
- Balance calculations.
- Financial health calculations.
- Financial validation.
- Monthly aggregation.

Examples of finance modules include:

```text
src/lib/finance/
├── calculations.ts
├── month.ts
└── currency.ts
```

The exact file structure may evolve as the application grows.

---

# 7. Calculation Layer

Financial calculations should be deterministic.

Given the same input data, the same calculation should produce the same result.

For example:

```text
Income = ₦150,000
Expenses = ₦92,000

Cash Flow = ₦58,000
```

The calculation should not depend on UI state unrelated to the financial data.

---

# 8. Database Layer

Dexie.js provides the database abstraction.

The current database uses:

```text
Dexie.js
     ↓
IndexedDB
```

The primary database is:

```text
financial-os
```

Current logical tables include:

```text
transactions
budgets
goals
settings
```

The database layer should be responsible for persistence rather than financial presentation.

---

# 9. IndexedDB

IndexedDB is the underlying browser storage system.

Financial OS uses it because it provides persistent client-side storage suitable for structured application data.

The local database allows the application to maintain financial records between browser sessions.

However, IndexedDB is tied to the browser/device environment.

Therefore:

```text
Device A
   ≠
Device B
```

unless synchronization is introduced.

---

# 10. Data Flow

## 10.1 Creating a Transaction

The transaction flow should conceptually be:

```text
User opens transaction form
        ↓
User enters financial information
        ↓
Form validation
        ↓
Transaction object created
        ↓
Finance/database service
        ↓
Dexie
        ↓
IndexedDB
        ↓
useLiveQuery detects change
        ↓
Dashboard updates
```

---

## 10.2 Updating a Transaction

```text
Existing Transaction
        ↓
Edit Form
        ↓
Validation
        ↓
Updated Transaction
        ↓
Dexie Update
        ↓
IndexedDB
        ↓
Reactive Query
        ↓
Updated Calculations
        ↓
Updated UI
```

---

## 10.3 Deleting a Transaction

```text
Delete Request
      ↓
Validation / Confirmation
      ↓
Dexie Delete
      ↓
IndexedDB
      ↓
Reactive Query
      ↓
Financial Calculations
      ↓
Updated Dashboard
```

Deleting a transaction must be treated as a financial mutation because it changes derived values.

---

# 11. Financial Data Authority

Financial OS should maintain a clear hierarchy of data authority.

The primary source of truth is the recorded financial data.

For example:

```text
Transactions
     ↓
Calculated Income
Calculated Expenses
     ↓
Calculated Cash Flow
     ↓
Calculated Balance
```

The application should avoid storing values that can safely be derived from authoritative records.

For example, storing:

```text
totalExpenses: 92000
```

alongside the underlying transactions can create synchronization problems if the transactions change.

Prefer:

```text
transactions
     ↓
calculateExpenses(transactions)
```

---

# 12. Planned Data vs Actual Data

This distinction is fundamental to the architecture.

## Planned Data

Examples:

```text
Monthly Budget
Goal Target
Planned Income
Planned Savings
```

## Actual Data

Examples:

```text
Income Transaction
Expense Transaction
Actual Goal Contribution
Actual Spending
```

The architecture must prevent these concepts from being accidentally merged.

---

# 13. Dashboard Architecture

The dashboard should primarily consume derived financial data.

Conceptually:

```text
Transactions
      │
      ├──────────────► Income
      │
      ├──────────────► Expenses
      │
      ├──────────────► Category Spending
      │
      └──────────────► Cash Flow

Budget
      │
      └──────────────► Budget Utilization

Goals
      │
      ├──────────────► Goal Progress
      ├──────────────► Debt Progress
      └──────────────► Savings Progress

All Derived Data
      │
      └──────────────► Dashboard
```

---

# 14. Dashboard Data Aggregation

A dashboard data hook may aggregate information such as:

```ts
interface DashboardData {
  transactions: Transaction[];
  monthlyTransactions: Transaction[];
  budget: Budget | undefined;
  goals: FinancialGoal[];
  settings: FinancialSettings | undefined;
  commitments: FinancialCommitment[];
  outstandingCommitments: FinancialCommitment[];

  income: number;
  expenses: number;
  cashFlow: number;
  availableBalance: number;

  totalBudget: number;
  budgetActual: number;
  budgetRemaining: number;
  budgetUtilization: number;

  totalCommitments: number;
  safeToSpend: number;

  goalTarget: number;
  goalCurrent: number;
  debtTarget: number;
  debtCurrent: number;
  savingsTarget: number;
  savingsCurrent: number;

  budgetPacing: BudgetPacingResult;
  budgetGuidance: BudgetGuidance[];
}
```

The exact interface should follow the actual implementation.

The dashboard should not independently calculate the same financial metric in multiple components.

---

# 15. Monthly Data

Financial OS uses month-based financial periods.

A month can be represented using a stable format such as:

```text
YYYY-MM
```

Example:

```text
2026-12
```

Month utilities should be centralized.

Examples:

```text
getCurrentMonth()
formatMonth()
```

This prevents different parts of the application from implementing inconsistent month logic.

---

# 16. Date Handling

Financial records contain dates.

Date handling should be consistent throughout the application.

Important considerations include:

- Month boundaries.
- Local time.
- Transaction dates.
- Sorting.
- Filtering.
- Display formatting.

The application should avoid mixing incompatible date formats.

---

# 17. Currency Layer

Currency formatting should be centralized.

The primary currency is:

```text
NGN / ₦
```

Financial values should generally be stored as numeric values rather than formatted strings.

For example:

```ts
150000;
```

rather than:

```ts
"₦150,000";
```

Formatting should happen at the presentation layer.

---

# 18. Validation Architecture

User input should pass through validation before persistence.

The validation flow is:

```text
User Input
     ↓
Schema Validation
     ↓
Validated Data
     ↓
Finance Service
     ↓
Database
```

Zod can be used for structured validation.

Validation should include:

- Required fields.
- Amounts.
- Dates.
- Categories.
- Goal types.
- Numeric ranges.
- Business rules.

---

# 19. Financial Mutation Architecture

Financial mutations should be centralized where possible.

Examples:

```text
createTransaction()
updateTransaction()
deleteTransaction()

createBudget()
updateBudget()

createGoal()
updateGoal()
deleteGoal()
```

This reduces the risk of having multiple components implement slightly different financial behavior.

---

# 20. Atomic Operations

Operations involving multiple related financial records should use database transactions where appropriate.

For example, a future goal contribution might require:

```text
Update Goal
     +
Create Transaction
```

These operations should ideally succeed or fail together.

Conceptually:

```text
Dexie Transaction
┌────────────────────────────┐
│ Update Goal                 │
│                            │
│ Create Financial Record     │
└────────────────────────────┘
          ↓
      Commit
```

If one operation fails, the application should avoid leaving the database in an inconsistent state.

---

# 21. Goal Contribution Architecture

If goal-linked contributions are implemented, the architecture may look like:

```text
User Contribution
       ↓
Validate Amount
       ↓
Retrieve Goal
       ↓
Calculate Remaining Amount
       ↓
Update Goal Progress
       ↓
Create Related Transaction
       ↓
Commit Database Transaction
```

A possible transaction relationship is:

```ts
goalId?: number;
```

This should only be introduced after the database migration and service logic have been implemented.

---

# 22. Budget Architecture

The budget system should treat budgets as planned values.

```text
Budget
  ↓
Planned Spending
```

Actual spending comes from transactions:

```text
Transactions
  ↓
Actual Spending
```

The dashboard then compares:

```text
Planned Spending
       vs
Actual Spending
```

This distinction is essential.

---

# 23. Goal Architecture

Goals contain targets and progress.

Conceptually:

```text
Goal
├── Name
├── Type
├── Target Amount
├── Current Amount
└── Deadline
```

Progress is derived from:

```text
Current Amount / Target Amount
```

The architecture should prevent planned contributions from being confused with actual progress.

---

# 24. Financial Health Architecture

The health score should consume calculated financial metrics rather than raw UI values.

Conceptually:

```text
Transactions
Budget
Goals
Balance
     ↓
Financial Metrics
     ↓
Score Components
     ↓
Normalization
     ↓
Financial Health Score
```

The scoring engine should remain independent of visual components.

---

# 25. Error Boundaries

The application should handle unexpected rendering failures using appropriate React/Next.js error handling.

Financial errors should also be separated from presentation errors.

For example:

```text
Database Error
      ↓
Service Layer
      ↓
Safe Error
      ↓
UI Error State
```

The user should not be shown raw implementation details.

---

# 26. Loading States

Asynchronous operations should provide appropriate loading states.

Examples:

```text
Loading transactions...
Loading dashboard...
Saving transaction...
Deleting transaction...
```

Loading states should not cause misleading financial values to appear temporarily.

---

# 27. Empty States

Empty states are expected in a new financial application.

Examples:

```text
No transactions yet.
```

```text
No budget has been configured for this month.
```

```text
No financial goals have been created.
```

Empty states should explain what the user can do next.

---

# 28. Responsive Architecture

The application should support:

```text
Mobile
Tablet
Desktop
```

Components should be designed responsively rather than creating separate applications for different screen sizes.

Important areas include:

- Navigation.
- Dashboard cards.
- Charts.
- Tables.
- Forms.
- Dialogs.
- Settings.

---

# 29. PWA Architecture

PWA functionality sits alongside the main application architecture.

```text
Next.js Application
       │
       ├── React UI
       ├── Finance Logic
       ├── Dexie / IndexedDB
       │
       └── PWA Layer
             ├── Manifest
             ├── Service Worker
             └── Offline Fallback
```

The PWA layer should not become responsible for financial calculations.

---

# 30. Offline Architecture

Because financial data is local:

```text
Browser
   ↓
IndexedDB
```

core financial operations can continue without an internet connection.

The service worker primarily supports application resource availability.

The distinction is:

```text
IndexedDB
    = Financial Data

Service Worker
    = Application Resources / Offline Shell
```

These should not be treated as the same mechanism.

---

# 31. Security Architecture

The current local-first architecture reduces the need for server-side financial authentication.

However, local data still requires protection.

Security responsibilities include:

- Input validation.
- Safe rendering.
- Avoiding exposed secrets.
- Secure dependency management.
- Safe database operations.
- Avoiding unnecessary sensitive information.

---

# 32. Future Cloud Architecture

If cloud synchronization is introduced, the architecture can evolve to:

```text
┌──────────────────────┐
│      Next.js UI      │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│    Application API   │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   Financial Service  │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│     Cloud Database   │
└──────────────────────┘
```

Authentication and authorization would then become required architectural concerns.

---

# 33. Future Banking Architecture

Banking should remain separated from core financial calculations.

A future architecture could be:

```text
                         ┌───────────────┐
                         │     Bank      │
                         └───────┬───────┘
                                 │
                                 ▼
                         ┌───────────────┐
                         │ Open Banking   │
                         │   Provider     │
                         └───────┬───────┘
                                 │
                                 ▼
┌──────────────┐        ┌──────────────────┐
│   Browser    │───────▶│ Banking Service  │
└──────────────┘        └────────┬─────────┘
                                 │
                                 ▼
                         ┌──────────────────┐
                         │ Financial Service│
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │   Database       │
                         └──────────────────┘
```

This separation allows banking providers to change without rewriting the entire financial engine.

---

# 34. Provider Abstraction

Future banking providers should ideally be accessed through an abstraction rather than embedding provider-specific logic throughout the application.

Conceptually:

```ts
interface BankingProvider {
  connect(): Promise<void>;
  getAccounts(): Promise<FinancialAccount[]>;
  getTransactions(): Promise<Transaction[]>;
  disconnect(): Promise<void>;
}
```

The exact interface should be defined when banking implementation begins.

---

# 35. Synchronization Architecture

Future synchronization should follow:

```text
Provider
   ↓
Fetch External Data
   ↓
Normalize
   ↓
Validate
   ↓
Deduplicate
   ↓
Map to Financial Model
   ↓
Persist
   ↓
Update Sync Status
```

Imported transactions should be distinguishable from manually created transactions.

---

# 36. Reconciliation Architecture

When banking synchronization exists, reconciliation may become necessary.

Conceptually:

```text
Bank Transaction
       ↓
Find Matching Local Transaction
       ↓
┌───────────────┐
│ Match Found?  │
└───────┬───────┘
        │
   ┌────┴────┐
   │         │
  Yes        No
   │         │
   ▼         ▼
Match      Review
```

This prevents duplicated or conflicting financial records.

---

# 37. Scalability

The current local-first architecture is appropriate for an individual user's financial records.

If the application becomes multi-user and cloud-based, scalability considerations will include:

- Database indexing.
- API performance.
- Authentication.
- Authorization.
- Rate limiting.
- Background synchronization.
- Caching.
- Observability.
- Backups.
- Disaster recovery.

These concerns are not currently required for the local-only MVP.

---

# 38. Maintainability

The architecture should favor:

- Small focused modules.
- Reusable calculations.
- Typed data.
- Centralized validation.
- Centralized database access.
- Clear naming.
- Consistent financial terminology.
- Minimal duplication.
- Documented business rules.

---

# 39. Architectural Rules

The following rules should guide future development.

### Rule 1

Do not put complex financial calculations directly into presentation components when they can be reused.

### Rule 2

Do not treat planned financial values as actual financial transactions.

### Rule 3

Do not fabricate missing financial records.

### Rule 4

Do not duplicate derived values unnecessarily.

### Rule 5

Validate financial input before persistence.

### Rule 6

Use database transactions for related multi-record financial mutations where appropriate.

### Rule 7

Keep banking integration separate from the core financial calculation engine.

### Rule 8

Do not expose banking secrets or sensitive provider credentials to the browser.

### Rule 9

Do not assume a calculated balance is a live bank balance.

### Rule 10

Document changes to financial calculations because changes to formulas can change the meaning of historical dashboard results.

---

# 40. Architecture Evolution

Financial OS should evolve in stages.

Current:

```text
Local Finance Application
```

Future:

```text
Local Finance Application
        ↓
Advanced Financial OS
        ↓
Cloud Synchronization
        ↓
Connected Financial Accounts
        ↓
Advanced Financial Intelligence
```

Each stage should preserve the integrity of the financial model established in the earlier stage.

---

# 41. Conclusion

Financial OS uses a local-first, reactive, layered architecture designed around financial data integrity.

The core architecture is intentionally simple:

```text
Next.js
   ↓
React
   ↓
Hooks
   ↓
Finance Logic
   ↓
Dexie
   ↓
IndexedDB
```

This provides a strong foundation for the current application while leaving room for future capabilities such as:

- Cloud synchronization.
- Multiple financial accounts.
- Banking integration.
- Transaction synchronization.
- Reconciliation.
- Investment tracking.
- Net-worth tracking.
- Advanced financial intelligence.

The architecture should grow without compromising the application's most important principle:

> **Financial data must remain understandable, traceable, and trustworthy.**
