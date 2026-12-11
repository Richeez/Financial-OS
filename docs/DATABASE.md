# Database Documentation

## 1. Overview

Financial OS uses **IndexedDB** as its primary data store, with **Dexie.js** providing a structured interface for database operations.

The database is designed to support a local-first personal finance application. Financial records are stored in the user's browser, allowing the application to work without requiring a remote database or continuous internet connection.

The current database contains four primary tables:

- `transactions`
- `budgets`
- `goals`
- `commitments`
- `settings`

Bank accounts, banking-provider connections, and automatic transaction synchronization are not currently implemented.

## 2. Database Technology

| Technology        | Purpose                                    |
| ----------------- | ------------------------------------------ |
| IndexedDB         | Browser-based persistent storage           |
| Dexie.js          | Database abstraction and schema management |
| dexie-react-hooks | Reactive database queries in React         |
| TypeScript        | Database models and type safety            |
| Zod               | Runtime data validation                    |

## 3. Database Location

The database is created and maintained in the user's browser.

**Database name:** `financial-os`

Because IndexedDB is browser-based:

- Data remains available between application sessions.
- The application can read and update records offline.
- Data is generally isolated by browser and origin.
- Clearing browser site data may permanently remove locally stored records.
- Data is not automatically synchronized between devices.

Users should understand that local browser storage is not a substitute for a separate backup.

## 4. Database Structure

The current database consists of four tables.

| Table          | Purpose                                        |
| -------------- | ---------------------------------------------- |
| `transactions` | Stores actual income and expense records       |
| `budgets`      | Stores monthly planned spending allocations    |
| `goals`        | Stores financial targets and recorded progress |
| `settings`     | Stores personal financial configuration        |

### Relationship overview

The current schema primarily uses independent records identified by auto-incrementing IDs.

There are no confirmed foreign-key relationships between these tables in the current implementation.

Future goal-linked transactions may introduce an explicit relationship between transactions and goals.

## 5. Database Schema

The initial Dexie schema is defined as follows:

```ts
this.version(1).stores({
  transactions: "++id, type, category, date, createdAt",
  budgets: "++id, month",
  goals: "++id, type, name, createdAt",
  settings: "++id",
});
```

### Index notation

| Notation          | Meaning                       |
| ----------------- | ----------------------------- |
| `++id`            | Auto-incrementing primary key |
| `id`              | Primary key or indexed field  |
| `field`           | Indexed property              |
| `&field`          | Unique index                  |
| `*field`          | Multi-entry index             |
| `[field1+field2]` | Compound index                |

Dexie indexes should be added only when required by actual query patterns.

## 6. Transactions Table

The `transactions` table stores actual financial activities.

A transaction represents money received or money spent.

### Transaction model

```ts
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

### Field descriptions

| Field         | Type            | Description                           |
| ------------- | --------------- | ------------------------------------- |
| `id`          | number          | Auto-generated transaction identifier |
| `type`        | TransactionType | Income or expense                     |
| `amount`      | number          | Monetary value                        |
| `category`    | ExpenseCategory | Expense classification                |
| `description` | string          | Transaction description               |
| `date`        | string          | Date the transaction occurred         |
| `createdAt`   | string          | Record creation timestamp             |
| `updatedAt`   | string          | Last modification timestamp           |

### Transaction rules

1. Transaction amounts must be finite positive numbers.
2. Income transactions represent actual money received.
3. Expense transactions represent actual money spent.
4. Income and expenses must not be confused with planned financial allocations.
5. Expense categories should be validated against the supported category list.
6. Transaction dates should use a consistent format.
7. Updating a transaction should refresh its `updatedAt` timestamp.
8. Deleting a transaction must update any dependent calculations.

### Important distinction

A transaction is an actual recorded financial event.

A planned income amount, budget allocation, or expected savings contribution should not automatically become a transaction.

## 7. Budgets Table

The `budgets` table stores planned spending allocations for individual months.

A budget represents what the user intends to spend, not what has already been spent.

### Budget model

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

### Field descriptions

| Field           | Type   | Description                        |
| --------------- | ------ | ---------------------------------- |
| `id`            | number | Auto-generated budget identifier   |
| `month`         | string | Budget month, preferably `YYYY-MM` |
| `food`          | number | Planned food allocation            |
| `transport`     | number | Planned transport allocation       |
| `data`          | number | Planned data allocation            |
| `family`        | number | Planned family-support allocation  |
| `miscellaneous` | number | Planned miscellaneous allocation   |

### Budget rules

1. Each budget belongs to a specific month.
2. Budget values represent planned allocations.
3. Actual spending must be calculated from expense transactions.
4. Budget remaining is calculated by comparing planned allocations with actual spending.
5. Budget utilization should be calculated from actual spending, not planned allocations.
6. A missing budget must not be interpreted as evidence that the user has no expenses.

### Default budget

The application uses the following default allocation:

```ts
export const DEFAULT_BUDGET = {
  food: 18_000,
  transport: 26_000,
  data: 10_000,
  family: 23_000,
  miscellaneous: 15_000,
};
```

Total planned allocation:

```text
₦92,000
```

These values are defaults, not automatically recorded expenses.

## 8. Goals Table

The `goals` table stores financial targets and their recorded progress.

Goals can represent savings, debt repayment, investments, purchases, or other financial objectives.

### Goal model

```ts
export type GoalType = "debt" | "savings" | "investment" | "purchase" | "other";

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

### Field descriptions

| Field           | Type     | Description                     |
| --------------- | -------- | ------------------------------- |
| `id`            | number   | Auto-generated goal identifier  |
| `name`          | string   | Goal name                       |
| `type`          | GoalType | Goal classification             |
| `targetAmount`  | number   | Target financial amount         |
| `currentAmount` | number   | Recorded progress               |
| `deadline`      | string   | Optional target completion date |
| `createdAt`     | string   | Record creation timestamp       |
| `updatedAt`     | string   | Last modification timestamp     |

### Goal rules

1. Target amounts must be positive finite numbers.
2. Current amounts must not be negative.
3. Goal progress must be calculated from recorded progress.
4. Progress displayed as a percentage should be capped at 100%.
5. Outstanding debt must not be confused with the amount already repaid.
6. Planned contributions must not automatically increase actual goal progress.

### Goal calculations

For savings and investment goals:

```text
Remaining Amount = Target Amount - Current Amount
```

For debt repayment goals:

```text
Outstanding Debt = Target Amount - Amount Repaid
```

The meaning of `currentAmount` must remain consistent with the goal type.

For debt goals, it represents the amount repaid, not the outstanding debt.

## 9. Settings Table

The `settings` table stores the user's financial configuration.

### Settings model

```ts
export interface FinancialSettings {
  id?: number;
  monthlyIncome: number;
  tithePercentage: number;
  minimumBalance: number;
}
```

### Field descriptions

| Field             | Type   | Description                            |
| ----------------- | ------ | -------------------------------------- |
| `id`              | number | Settings record identifier             |
| `monthlyIncome`   | number | Configured expected monthly income     |
| `tithePercentage` | number | Configured tithe percentage            |
| `minimumBalance`  | number | User-defined minimum balance threshold |

### Settings rules

1. Monthly income is a planning/configuration value.
2. Configured monthly income must not be treated as actual received income.
3. Actual income must be calculated from income transactions.
4. Tithe percentage must be validated within its permitted range.
5. Minimum balance is a user-defined financial safety threshold.

The application should avoid creating multiple active settings records unless multi-profile support is introduced.

## 10. Database Access Layer

Database access should be centralized.

Components should not independently implement database queries or duplicate financial calculations.

Recommended flow:

```text
React Component
      |
      v
Custom Hook
      |
      v
Finance Service
      |
      v
Dexie Database
      |
      v
IndexedDB
```

### Responsibilities

**React components**

- Render financial information.
- Collect user input.
- Display loading, empty, and error states.

**Custom hooks**

- Subscribe to database changes.
- Expose data and loading states.
- Coordinate UI interactions with services.

**Finance services**

- Implement database operations.
- Validate financial mutations.
- Maintain data integrity.
- Perform related updates atomically.

**Dexie database**

- Define tables and indexes.
- Manage database versions.
- Execute transactions.

## 11. Database Queries

Queries should use the available indexes where practical.

Examples:

```ts
// Retrieve all transactions
const transactions = await db.transactions.toArray();

// Retrieve income transactions
const income = await db.transactions.where("type").equals("income").toArray();

// Retrieve expense transactions
const expenses = await db.transactions
  .where("type")
  .equals("expense")
  .toArray();

// Retrieve transactions for a specific month
const transactions = await db.transactions
  .where("date")
  .between(startDate, endDate, true, true)
  .toArray();

// Retrieve a specific month's budget
const budget = await db.budgets.where("month").equals(month).first();

// Retrieve all financial goals
const goals = await db.goals.toArray();
```

The date query assumes transaction dates use a consistently sortable format, such as `YYYY-MM-DD`.

## 12. Reactive Database Queries

The application uses `dexie-react-hooks` to subscribe to IndexedDB changes.

Example:

```ts
import { useLiveQuery } from "dexie-react-hooks";

const transactions = useLiveQuery(() => db.transactions.toArray(), [], []);
```

When the underlying records change, subscribed components can automatically receive updated results.

This reduces the need for manually refreshing database-backed UI.

## 13. Data Validation

Database writes should be validated before persistence.

Zod schemas can validate:

- Transaction types.
- Transaction amounts.
- Expense categories.
- Transaction descriptions.
- Dates.
- Budget allocations.
- Goal targets.
- Goal progress.
- Financial settings.

Example:

```ts
import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.number().finite().positive(),
  category: z
    .enum([
      "food",
      "transport",
      "data",
      "family",
      "miscellaneous",
      "debt",
      "savings",
      "investment",
      "other",
    ])
    .optional(),
  description: z.string().trim().min(1),
  date: z.string().min(1),
});
```

Validation should also enforce business rules that cannot be expressed by the schema alone.

For example, expense categories should be required for expense transactions if that is the application's chosen business rule.

## 14. Data Integrity

Financial records must remain consistent when they are created, updated, or deleted.

### General rules

- Validate records before saving.
- Avoid duplicate records caused by repeated submissions.
- Keep timestamps accurate.
- Avoid silently changing historical transactions.
- Recalculate derived financial values from authoritative records.
- Do not store calculated values as independent facts unless there is a clear reason.

### Atomic operations

When an operation changes multiple related records, use a Dexie transaction.

This ensures that related database updates succeed or fail together.

For example, a future goal contribution workflow may need to update both:

1. The goal's recorded progress.
2. The corresponding expense transaction.

Those changes should not be performed as unrelated writes.

## 15. Database Migrations

Dexie supports versioned database schemas.

When the database structure changes, create a new version rather than modifying an existing released version.

Example:

```ts
this.version(1).stores({
  transactions: "++id, type, category, date, createdAt",
  budgets: "++id, month",
  goals: "++id, type, name, createdAt",
  settings: "++id",
});

// Future schema change
this.version(2).stores({
  transactions: "++id, type, category, date, createdAt, goalId",
  budgets: "++id, month",
  goals: "++id, type, name, createdAt",
  settings: "++id",
});
```

The second schema is an example of a future migration if goal-linked transactions are introduced. It should not be treated as an implemented feature until the migration is actually added.

### Migration rules

1. Never reuse an existing database version number.
2. Preserve existing financial records.
3. Test migrations against databases containing real records.
4. Avoid destructive migrations unless explicitly required.
5. Provide upgrade logic when existing records need transformation.
6. Verify that old application data remains readable after upgrades.

## 16. Data Deletion

Deleting financial records should be deliberate.

The application should:

- Confirm destructive actions where appropriate.
- Remove the intended record.
- Update dependent records when relationships exist.
- Refresh affected calculations.
- Avoid leaving inconsistent goal progress or budget summaries.

Deleting a transaction should not automatically delete an entire goal or budget.

Deleting a goal should not silently erase historical transactions unless an explicit relationship policy is implemented.

## 17. Backup and Recovery

Because Financial OS currently stores data locally, backup and recovery are important considerations.

Potential backup capabilities include:

- Exporting transactions.
- Exporting budgets.
- Exporting goals.
- Exporting financial settings.
- Restoring data from a validated backup file.

A backup should include a schema version and export timestamp.

Import operations should validate the complete dataset before writing records.

Duplicate detection and conflict handling should be considered before implementing restoration.

**Automatic cloud backup is not currently implemented.**

## 18. Performance Considerations

Database performance should be maintained through:

- Appropriate indexes.
- Targeted queries.
- Avoiding unnecessary full-table reads.
- Pagination for large transaction histories.
- Efficient monthly filtering.
- Aggregating financial data in dedicated finance modules.
- Avoiding repeated database queries inside component render cycles.

The application should not introduce indexes without considering their impact on write operations and storage.

## 19. Future Database Extensions

The current database structure can be extended as Financial OS evolves.

Potential future tables include:

| Table                   | Purpose                                     | Status  |
| ----------------------- | ------------------------------------------- | ------- |
| `accounts`              | Store cash, bank, and wallet accounts       | Planned |
| `recurringTransactions` | Manage recurring financial records          | Planned |
| `categories`            | Support configurable transaction categories | Planned |
| `bankConnections`       | Store banking-provider connection metadata  | Planned |
| `syncLogs`              | Track synchronization activity              | Planned |
| `notifications`         | Store application notifications             | Planned |

These tables are not part of the confirmed current schema.

### Future account model

A possible account model:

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

This is a proposed model, not an implemented database entity.

Banking credentials, provider secrets, and sensitive access tokens must not be stored in browser-accessible IndexedDB.

## 20. Banking Database Considerations

Banking integration is future work.

When implemented, the database design will need to account for:

- Financial account identification.
- External transaction identifiers.
- Duplicate transaction prevention.
- Transaction source tracking.
- Synchronization timestamps.
- Provider connection status.
- Account disconnection.
- Transaction reconciliation.
- Historical transaction preservation.

A future transaction model may introduce fields such as:

```ts
accountId?: number;
externalId?: string;
source?: "manual" | "bank";
```

These fields are proposed extensions and should not be assumed to exist in the current transaction model.

Banking synchronization should be coordinated through a secure server-side integration rather than direct browser access to provider credentials.

## 21. Database Security and Privacy

The current database is local to the browser, but local storage should not be considered inherently secure.

Security considerations include:

- Do not store passwords or authentication secrets in IndexedDB.
- Do not store banking-provider secrets in the browser.
- Validate all user-provided values.
- Avoid exposing sensitive financial information unnecessarily.
- Protect application access where appropriate.
- Provide clear data export and deletion controls.
- Consider encryption and recovery requirements before introducing sensitive cloud synchronization.

Client-side validation is useful for application integrity but is not a security boundary for a future server-backed system.

## 22. Current Limitations

The current database architecture has the following limitations:

- Data is stored locally in the browser.
- There is no automatic synchronization between devices.
- There is no cloud database.
- There is no implemented banking integration.
- There is no confirmed bank-account entity.
- Automatic cloud backup is unavailable.
- Data recovery depends on browser storage and any backups the user creates.
- There is no confirmed multi-user or multi-profile support.

These limitations should be considered when evaluating the application's reliability and deployment model.

## 23. Database Design Principles

The database should follow these principles:

1. **Accuracy:** Financial records must represent actual events.
2. **Consistency:** Related records must remain synchronized.
3. **Traceability:** Financial changes should be explainable.
4. **Validation:** Invalid records should not be persisted.
5. **Atomicity:** Related updates should succeed or fail together.
6. **Scalability:** Schema changes should support future features.
7. **Privacy:** Sensitive information should not be unnecessarily exposed.
8. **Recoverability:** Users should have a practical way to back up important financial records.

## 24. Conclusion

The Financial OS database is built around a simple local-first architecture using Dexie.js and IndexedDB.

The current schema provides the foundation for transaction tracking, budgeting, financial goals, and personal financial settings.

Future extensions should preserve the application's core principle: financial information must remain accurate, traceable, and clearly separated between planned values and actual recorded financial activity.
