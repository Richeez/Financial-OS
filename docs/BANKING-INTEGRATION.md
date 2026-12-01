# Banking Integration

## 1. Overview

Banking integration is a planned feature for Financial OS that will allow users to connect supported financial accounts and import bank transactions into the application.

The goal is to reduce manual transaction entry while maintaining accurate financial records.

Financial OS currently uses a local-first architecture powered by IndexedDB and Dexie.js. Banking integration has not yet been implemented.

This document describes the proposed architecture, requirements, security considerations, and implementation strategy.

## 2. Objectives

The proposed banking integration should:

- Allow users to connect supported bank accounts.
- Retrieve account information through an approved banking provider.
- Import bank transactions.
- Synchronize new transactions periodically or on demand.
- Prevent duplicate transactions.
- Allow users to disconnect bank accounts.
- Preserve manually recorded transactions.
- Support transaction review and reconciliation.
- Protect sensitive financial information.

## 3. Current Implementation Status

| Capability                        | Status          |
| --------------------------------- | --------------- |
| Manual transaction management     | Implemented     |
| Local IndexedDB storage           | Implemented     |
| Bank account connection           | Not implemented |
| Open Banking provider integration | Not implemented |
| Automatic transaction import      | Not implemented |
| Transaction synchronization       | Not implemented |
| Bank account balances             | Not implemented |
| Transaction reconciliation        | Not implemented |
| Bank account disconnection        | Not implemented |

The application must not display bank synchronization as available until the required functionality has been implemented.

## 4. Proposed Architecture

Banking integration should introduce a server-side integration layer.

```text
Financial OS Browser
        |
        v
Next.js Server / API
        |
        v
Banking Integration Service
        |
        v
Open Banking Provider
        |
        v
Financial Institution
```

### 4.1 Browser Layer

The browser will handle:

- Initiating account connection.
- Displaying supported institutions.
- Showing connected accounts.
- Displaying synchronization status.
- Allowing users to review imported transactions.
- Initiating manual synchronization.
- Disconnecting accounts.

The browser must not directly handle banking provider secrets.

### 4.2 Server Layer

The server will handle:

- Provider authentication.
- Secure token management.
- Account information retrieval.
- Transaction retrieval.
- Transaction normalization.
- Duplicate detection.
- Synchronization operations.
- Webhook processing.
- Account disconnection.

### 4.3 Banking Provider Layer

The banking provider will act as the intermediary between Financial OS and supported financial institutions.

A provider should be selected based on:

- Supported Nigerian financial institutions.
- Account information availability.
- Transaction history availability.
- API reliability.
- Security controls.
- Pricing.
- Documentation quality.
- Regulatory and compliance requirements.

## 5. Potential Banking Providers

### 5.1 Mono

[Mono](https://mono.co/) is a potential provider to evaluate for Nigerian banking connectivity.

Its suitability should be assessed against the application's requirements before implementation.

Evaluation should include:

- Institution coverage.
- Account connection flow.
- Account information endpoints.
- Transaction history endpoints.
- Webhook support.
- Authentication requirements.
- Token lifecycle.
- Pricing and usage limits.
- Provider-specific compliance obligations.

### 5.2 Provider Abstraction

Financial OS should avoid coupling its financial logic directly to a single provider.

A provider abstraction will make it easier to replace or introduce additional providers.

A proposed interface:

```ts
interface BankingProvider {
  connectAccount(): Promise<unknown>;

  getAccounts(connectionId: string): Promise<unknown[]>;

  getTransactions(
    accountId: string,
    options?: {
      from?: string;
      to?: string;
      cursor?: string;
    },
  ): Promise<unknown[]>;

  disconnectAccount(connectionId: string): Promise<void>;
}
```

This is an architectural example, not an implemented interface. The final contract should reflect the selected provider's API and authentication flow.

## 6. Proposed Data Models

The following models are proposals for future implementation. They are not part of the current four-table database schema.

### 6.1 Financial Account

A financial account represents a connected bank account or manually managed financial account.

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

Sensitive account identifiers should be minimized and protected. Full account numbers should not be stored unless strictly necessary.

### 6.2 Extended Transaction Metadata

Bank-imported transactions will require additional metadata to identify their source and prevent duplicates.

Proposed fields:

```ts
interface BankingTransactionMetadata {
  accountId?: number;

  externalId?: string;

  source: "manual" | "bank";
}
```

These fields should be introduced through a deliberate database migration.

### 6.3 Synchronization Record

A synchronization record could track the status of each synchronization operation.

```ts
export interface SyncRecord {
  id?: number;

  accountId: number;

  status: "pending" | "success" | "failed";

  startedAt: string;
  completedAt?: string;

  importedCount: number;

  errorMessage?: string;
}
```

The record should contain operational metadata only, not access tokens or other provider secrets.

## 7. Account Connection Flow

The proposed connection workflow:

1. User opens the accounts section.
2. User selects the option to connect a bank.
3. Financial OS requests a connection session from its server.
4. The server communicates with the selected banking provider.
5. The provider presents its supported account authorization flow.
6. The user grants the requested consent.
7. The provider returns an authorization result.
8. The server securely stores the necessary provider credentials or references.
9. Financial OS retrieves the authorized accounts.
10. The connected accounts become available in the application.

Users must understand what information they are authorizing and how it will be used.

## 8. Transaction Synchronization

### 8.1 Initial Synchronization

After connecting an account, Financial OS should:

1. Retrieve the authorized account information.
2. Retrieve available transaction history.
3. Validate the provider response.
4. Normalize transaction records.
5. Identify existing transactions.
6. Import new transactions.
7. Record synchronization status.
8. Update the account's last synchronization time.

The application should clearly distinguish imported transactions from manually entered transactions.

### 8.2 Subsequent Synchronization

Subsequent synchronization should retrieve only transactions that have not already been processed.

Depending on provider capabilities, synchronization may use:

- Date ranges.
- Pagination cursors.
- Provider transaction identifiers.
- Webhook notifications.
- Periodic server-side jobs.

The implementation should not assume every provider supports the same synchronization mechanism.

### 8.3 Duplicate Prevention

Duplicate prevention is essential.

A proposed duplicate detection strategy:

1. Check whether the provider transaction identifier already exists.
2. Check the associated financial account.
3. Use additional transaction attributes as a fallback when identifiers are unavailable.
4. Avoid importing a transaction when it has already been processed.

A database uniqueness constraint or equivalent atomic check should be used where the architecture supports it.

Transaction matching should not rely exclusively on amount and date because legitimate transactions can share those values.

## 9. Transaction Normalization

Different providers may return different transaction formats.

Financial OS should normalize provider responses into its internal transaction model.

A normalized transaction should contain:

- Transaction type.
- Amount.
- Description.
- Category, where available.
- Transaction date.
- Creation timestamp.
- External transaction identifier.
- Associated financial account.
- Transaction source.

Provider-specific fields should remain within the banking integration layer unless they are needed by the application's financial domain.

### 9.1 Income and Expense Classification

Provider transaction descriptions may not reliably identify transaction types.

The application should use the provider's documented debit and credit indicators where available.

Imported transactions should be validated before being classified as income or expenses.

Transfers between accounts owned by the same user require special handling to avoid counting the same movement as both income and expense.

## 10. Transaction Review and Reconciliation

Automatic import should not compromise the integrity of financial records.

A proposed review workflow should allow users to:

- Inspect imported transactions.
- Confirm transaction descriptions.
- Assign categories.
- Identify transfers.
- Exclude irrelevant transactions.
- Compare imported transactions with manually recorded entries.

Financial OS should avoid silently creating duplicate records when a user has already entered a bank transaction manually.

A future reconciliation process may support matching imported transactions with existing manual records.

## 11. Security Requirements

Banking integration introduces additional security responsibilities.

### 11.1 Secret Management

Banking provider secrets must:

- Be stored on the server.
- Be supplied through secure environment variables or a managed secrets service.
- Never be exposed through browser JavaScript.
- Never use `NEXT_PUBLIC_` environment variable names.
- Never be committed to source control.
- Be rotated when compromised.

Example environment variables:

```env
BANKING_PROVIDER=mono
BANKING_API_SECRET=
BANKING_WEBHOOK_SECRET=
```

These are illustrative names only. Actual configuration must follow the selected provider's documentation.

### 11.2 Access Token Protection

Provider access tokens and refresh tokens, where applicable, must be protected.

Requirements:

- Never expose tokens to the browser.
- Encrypt stored credentials where supported by the architecture.
- Restrict access to authorized server-side operations.
- Avoid logging token values.
- Define token expiration and refresh handling.
- Support credential revocation and account disconnection.

### 11.3 User Consent

Users must explicitly authorize bank connections.

Financial OS should:

- Explain the data being requested.
- Explain why the data is needed.
- Request only necessary permissions.
- Respect consent expiration.
- Provide a clear disconnection process.

### 11.4 Webhook Security

If the provider supports webhooks:

- Verify webhook signatures.
- Reject invalid requests.
- Validate event payloads.
- Prevent replay processing where supported.
- Make event processing idempotent.
- Avoid trusting webhook payloads without verification.

### 11.5 Data Minimization

Only store information required for the application's functionality.

Avoid storing:

- Banking passwords.
- PINs.
- Card security codes.
- Unnecessary personal identifiers.
- Unnecessary account details.

Financial OS should never request or store a user's online banking password as part of a custom authentication process.

## 12. API Design

The following endpoints are illustrative proposals for a future server-side API.

| Method | Endpoint                                 | Purpose                       |
| ------ | ---------------------------------------- | ----------------------------- |
| POST   | `/api/banking/connect`                   | Initiate account connection   |
| GET    | `/api/banking/accounts`                  | Retrieve connected accounts   |
| GET    | `/api/banking/accounts/:id`              | Retrieve account details      |
| POST   | `/api/banking/accounts/:id/sync`         | Initiate synchronization      |
| DELETE | `/api/banking/accounts/:id`              | Disconnect an account         |
| GET    | `/api/banking/accounts/:id/transactions` | Retrieve account transactions |
| POST   | `/api/banking/webhooks/:provider`        | Receive provider events       |

These endpoints have not been implemented.

All account ownership and authorization checks must be performed on the server.

## 13. Database Evolution

The current application uses Dexie.js and IndexedDB.

Banking integration will require additional schema and synchronization considerations.

Potential changes include:

- Adding a financial accounts table.
- Adding account references to transactions.
- Adding external transaction identifiers.
- Adding synchronization records.
- Introducing indexes for duplicate detection.

Any schema changes must use a new Dexie database version.

Existing financial records must remain accessible after migration.

### 13.1 Local-First Considerations

The current application is designed around local IndexedDB storage.

Introducing a server-side banking integration creates a hybrid architecture.

The implementation must define:

- Which data is authoritative.
- How server-imported transactions reach the local database.
- How offline changes are handled.
- How synchronization conflicts are resolved.
- How account disconnection affects locally stored records.

The application must not silently overwrite manually entered data.

## 14. Error Handling

Banking integration should handle:

- Unsupported financial institutions.
- Failed account authorization.
- Expired consent.
- Expired provider credentials.
- Provider downtime.
- Network failures.
- Rate limits.
- Invalid provider responses.
- Partial transaction history.
- Failed synchronization.
- Duplicate transaction attempts.

Users should receive clear messages without exposing internal credentials, provider secrets, or sensitive technical details.

Failed synchronization should be recoverable without duplicating transactions.

## 15. Account Disconnection

Users should be able to disconnect a financial institution.

The disconnection workflow should:

1. Verify the account belongs to the user.
2. Revoke provider authorization where supported.
3. Remove or invalidate stored credentials.
4. Stop future synchronization.
5. Update account connection status.
6. Preserve existing financial records according to the user's data-retention choices.

Disconnecting an account should not automatically delete its previously imported transactions.

## 16. Privacy and Compliance

Banking integration must be designed around applicable privacy and financial-services requirements.

Before implementation, assess:

- Applicable Nigerian data protection requirements.
- Relevant financial-services regulations.
- Provider contractual requirements.
- User consent requirements.
- Data retention obligations.
- Data deletion requirements.
- Cross-border data processing implications.

The appropriate legal and compliance requirements must be verified against current authoritative sources before launch.

## 17. Testing Strategy

The banking integration should include:

### Unit Tests

- Transaction normalization.
- Debit and credit classification.
- Duplicate detection.
- Date handling.
- Amount validation.
- Account mapping.
- Synchronization state transitions.

### Integration Tests

- Provider authentication.
- Account retrieval.
- Transaction retrieval.
- Token expiration.
- Webhook signature verification.
- Synchronization failures.
- Account disconnection.

### Security Tests

- Secret exposure checks.
- Unauthorized account access.
- Invalid webhook requests.
- Replay attempts.
- Token leakage through logs.
- Duplicate processing.

### End-to-End Tests

- Connect a test bank account.
- Import transactions.
- Review imported transactions.
- Categorize transactions.
- Synchronize again.
- Disconnect the account.

Testing should use provider sandbox environments where available.

## 18. Implementation Phases

A proposed implementation sequence:

### Phase 1: Provider Research

- Evaluate available providers.
- Confirm institution coverage.
- Review API documentation.
- Understand pricing and limitations.
- Select an integration provider.

### Phase 2: Backend Foundation

- Establish server-side API routes.
- Implement provider configuration.
- Add secure secret management.
- Create the provider abstraction.
- Establish authentication and authorization requirements.

### Phase 3: Account Connection

- Implement the connection flow.
- Store account references securely.
- Retrieve authorized accounts.
- Display connected account information.

### Phase 4: Transaction Import

- Retrieve transaction history.
- Normalize provider responses.
- Implement duplicate detection.
- Import transactions.
- Track synchronization status.

### Phase 5: Reconciliation

- Identify possible manual and imported transaction matches.
- Provide transaction review.
- Handle transfers.
- Prevent duplicate financial calculations.

### Phase 6: Production Readiness

- Implement monitoring.
- Improve error recovery.
- Complete security testing.
- Verify compliance requirements.
- Review provider limits and costs.

## 19. Important Financial Integrity Rules

Banking integration must preserve the existing financial principles of Financial OS.

1. Imported transactions must not be confused with manually recorded transactions.
2. Duplicate transactions must not affect financial calculations.
3. Transfers between owned accounts must not be treated as new income or expenses.
4. Bank balances must remain distinct from calculated application balances.
5. Failed synchronization must not create incomplete financial records.
6. Disconnecting an account must not silently erase historical records.
7. Imported transaction amounts must be validated.
8. Users must retain control over transaction categorization.
9. Provider responses must not be trusted without validation.
10. Financial calculations must use the application's normalized transaction data.

## 20. Limitations

Banking integration is not currently available.

The current application:

- Does not connect to financial institutions.
- Does not retrieve bank balances.
- Does not automatically import transactions.
- Does not synchronize bank accounts.
- Does not store banking access tokens.
- Does not provide automated transaction reconciliation.

The availability of future banking functionality will depend on provider support, implementation requirements, security reviews, and applicable regulations.

## 21. Future Improvements

Potential improvements include:

- Multiple connected financial institutions.
- Multiple accounts per institution.
- Automatic synchronization.
- Transaction categorization assistance.
- Account balance history.
- Cash-flow reconciliation.
- Transfer detection.
- Synchronization notifications.
- Provider failover.
- Cloud backup and recovery.

## 22. Conclusion

Banking integration is a planned extension of Financial OS.

The implementation should preserve the application's local-first foundation while introducing a secure server-side integration layer.

The most important considerations are account authorization, secure credential management, reliable transaction synchronization, duplicate prevention, and financial data integrity.

The goal is not simply to import bank transactions, but to make Financial OS more useful without compromising the accuracy and trustworthiness of its financial records.
