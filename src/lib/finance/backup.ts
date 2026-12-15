import { db } from "@/lib/db";
import {
  backupSchema,
  encryptedBackupSchema,
  type EncryptedFinancialBackup,
  type FinancialBackup,
} from "@/lib/validation/backup";

const BACKUP_ITERATIONS = 600_000;
const BACKUP_CONTEXT = "Financial OS backup|1";

type BackupProgress = (message: string) => void;

function encodeBase64(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value);

  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

async function deriveEncryptionKey(
  password: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: toArrayBuffer(salt),
      iterations: BACKUP_ITERATIONS,
      hash: "SHA-256",
    },
    passwordKey,
    {
      name: "AES-GCM",
      length: 256,
    },
    false,
    ["encrypt", "decrypt"],
  );
}

// -----------------------------------------------------------------------------
// Backup integrity
// -----------------------------------------------------------------------------

function validateBackupIntegrity(backup: FinancialBackup): void {
  const { transactions, budgets, goals, commitments, settings } = backup.data;

  function assertUniqueIds(records: Array<{ id?: number }>, label: string) {
    const ids = records.flatMap((record) =>
      record.id === undefined ? [] : [record.id],
    );

    if (new Set(ids).size !== ids.length) {
      throw new Error(`Backup contains duplicate ${label} IDs.`);
    }
  }

  assertUniqueIds(transactions, "transaction");
  assertUniqueIds(budgets, "budget");
  assertUniqueIds(goals, "goal");
  assertUniqueIds(commitments, "commitment");
  assertUniqueIds(settings, "settings");

  if (settings.length > 1) {
    throw new Error("Backup contains more than one settings record.");
  }

  const budgetMonths = budgets.map((budget) => budget.month);

  if (new Set(budgetMonths).size !== budgetMonths.length) {
    throw new Error("Backup contains duplicate monthly budgets.");
  }

  const goalIds = new Set(
    goals.flatMap((goal) => (goal.id === undefined ? [] : [goal.id])),
  );

  const expectedCategory = {
    debt: "debt",
    savings: "savings",
    investment: "investment",
    purchase: "other",
    other: "other",
  } as const;

  for (const transaction of transactions) {
    if (transaction.goalId === undefined) continue;

    const goal = goals.find((item) => item.id === transaction.goalId);

    if (!goal || !goalIds.has(transaction.goalId)) {
      throw new Error(
        `Transaction "${transaction.description}" references a missing goal.`,
      );
    }

    if (
      transaction.type !== "expense" ||
      transaction.category !== expectedCategory[goal.type]
    ) {
      throw new Error(
        `Transaction "${transaction.description}" has an invalid goal contribution link.`,
      );
    }
  }
}

// -----------------------------------------------------------------------------
// Create backup
// -----------------------------------------------------------------------------

export async function createBackup(): Promise<FinancialBackup> {
  // Read all tables within one consistent IndexedDB snapshot.
  const data = await db.transaction(
    "r",
    [db.transactions, db.budgets, db.goals, db.commitments, db.settings],
    async () => {
      const [transactions, budgets, goals, commitments, settings] =
        await Promise.all([
          db.transactions.toArray(),
          db.budgets.toArray(),
          db.goals.toArray(),
          db.commitments.toArray(),
          db.settings.toArray(),
        ]);

      return {
        transactions,
        budgets,
        goals,
        commitments,
        settings,
      };
    },
  );

  const backup: FinancialBackup = {
    app: "Financial OS",
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data,
  };

  validateBackupIntegrity(backup);

  return backup;
}

// -----------------------------------------------------------------------------
// Create encrypted backup
// -----------------------------------------------------------------------------

export async function createEncryptedBackup(
  password: string,
  onProgress?: BackupProgress,
): Promise<EncryptedFinancialBackup> {
  if (password.length < 12) {
    throw new Error("Backup password must be at least 12 characters.");
  }

  onProgress?.("Preparing your financial data...");

  const backup = await createBackup();

  onProgress?.("Encrypting your backup...");

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const key = await deriveEncryptionKey(password, salt);

  const encrypted = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(new TextEncoder().encode(BACKUP_CONTEXT)),
    },
    key,
    toArrayBuffer(new TextEncoder().encode(JSON.stringify(backup))),
  );

  return {
    app: "Financial OS",
    format: "encrypted",
    formatVersion: 1,
    algorithm: "AES-GCM",
    kdf: "PBKDF2-SHA256",
    iterations: BACKUP_ITERATIONS,
    salt: encodeBase64(salt),
    iv: encodeBase64(iv),
    ciphertext: encodeBase64(new Uint8Array(encrypted)),
  };
}

// -----------------------------------------------------------------------------
// Decrypt backup
// -----------------------------------------------------------------------------

async function decryptBackup(
  input: EncryptedFinancialBackup,
  password: string,
): Promise<unknown> {
  try {
    const salt = decodeBase64(input.salt);
    const iv = decodeBase64(input.iv);
    const ciphertext = decodeBase64(input.ciphertext);

    if (salt.length !== 16 || iv.length !== 12) {
      throw new Error("Invalid encryption parameters.");
    }

    // Never trust iteration counts supplied by backup files.
    if (input.iterations !== BACKUP_ITERATIONS) {
      throw new Error("Unsupported backup encryption settings.");
    }

    const key = await deriveEncryptionKey(password, salt);

    const decrypted = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: toArrayBuffer(iv),
        additionalData: toArrayBuffer(new TextEncoder().encode(BACKUP_CONTEXT)),
      },
      key,
      toArrayBuffer(ciphertext),
    );

    return JSON.parse(new TextDecoder().decode(decrypted));
  } catch {
    throw new Error(
      "Could not decrypt this backup. Check your password and backup file.",
    );
  }
}

// -----------------------------------------------------------------------------
// Restore backup
// -----------------------------------------------------------------------------

// Backup input normalizer

function normalizeBackupInput(input: unknown): unknown {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return input;
  }

  const backup = input as Record<string, unknown>;
  const data = backup.data;

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return input;
  }

  const records = data as Record<string, unknown>;

  // Older backups did not contain commitments.
  if (!("commitments" in records)) {
    return {
      ...backup,
      data: {
        ...records,
        commitments: [],
      },
    };
  }

  return input;
}

export async function restoreBackup(
  input: unknown,
  password?: string,
  onProgress?: BackupProgress,
): Promise<void> {
  let backupInput = input;

  onProgress?.("Checking backup format...");

  const encryptedResult = encryptedBackupSchema.safeParse(input);

  if (encryptedResult.success) {
    if (!password) {
      throw new Error("Enter the password used to create this backup.");
    }

    onProgress?.("Decrypting your backup...");

    backupInput = await decryptBackup(encryptedResult.data, password);
  }

  onProgress?.("Validating financial records...");

  const result = backupSchema.safeParse(normalizeBackupInput(backupInput));

  if (!result.success) {
    throw new Error(
      "Invalid backup file. It may be corrupted or incompatible with this version of Financial OS.",
    );
  }

  const backup = result.data;

  validateBackupIntegrity(backup);

  onProgress?.("Replacing existing financial records...");

  // Everything is replaced atomically.
  // If any operation fails, Dexie rolls back the transaction.
  await db.transaction(
    "rw",
    db.transactions,
    db.budgets,
    db.goals,
    db.commitments,
    db.settings,
    async () => {
      await Promise.all([
        db.transactions.clear(),
        db.budgets.clear(),
        db.goals.clear(),
        db.commitments.clear(),
        db.settings.clear(),
      ]);

      const rawCommitments = (
        backupInput as {
          data?: { commitments?: unknown[] };
        }
      ).data?.commitments;

      await Promise.all([
        db.transactions.bulkPut(backup.data.transactions),
        db.budgets.bulkPut(backup.data.budgets),
        db.goals.bulkPut(backup.data.goals),
        db.commitments.bulkPut(
          backup.data.commitments.map((commitment, index) => {
            const rawCommitment = rawCommitments?.[index];
            const rawStatus =
              typeof rawCommitment === "object" &&
              rawCommitment !== null &&
              "status" in rawCommitment
                ? rawCommitment.status
                : undefined;
            const rawPaidAt =
              typeof rawCommitment === "object" &&
              rawCommitment !== null &&
              "paidAt" in rawCommitment
                ? rawCommitment.paidAt
                : undefined;

            return {
              ...commitment,
              dueDate: commitment.dueDate ?? "",
              status:
                rawStatus === "paid" ||
                rawStatus === "cancelled" ||
                rawStatus === "pending"
                  ? rawStatus
                  : ("pending" as const),
              paidAt: typeof rawPaidAt === "string" ? rawPaidAt : undefined,
            };
          }),
        ),
        db.settings.bulkPut(backup.data.settings),
      ]);
    },
  );

  onProgress?.("Restoration completed.");
}

// import { db } from "@/lib/db";
// import {
//   backupSchema,
//   encryptedBackupSchema,
//   type EncryptedFinancialBackup,
//   type FinancialBackup,
// } from "@/lib/validation/backup";

// const BACKUP_ITERATIONS = 600_000;
// const BACKUP_CONTEXT = "Financial OS backup|1";

// function encodeBase64(bytes: Uint8Array): string {
//   let binary = "";

//   for (const byte of bytes) {
//     binary += String.fromCharCode(byte);
//   }

//   return btoa(binary);
// }

// function decodeBase64(value: string): Uint8Array {
//   const binary = atob(value);

//   return Uint8Array.from(binary, (character) => character.charCodeAt(0));
// }

// async function deriveEncryptionKey(
//   password: string,
//   salt: Uint8Array,
// ): Promise<CryptoKey> {
//   const passwordKey = await crypto.subtle.importKey(
//     "raw",
//     new TextEncoder().encode(password),
//     "PBKDF2",
//     false,
//     ["deriveKey"],
//   );

//   return crypto.subtle.deriveKey(
//     {
//       name: "PBKDF2",
//       salt: new Uint8Array(salt),
//       iterations: BACKUP_ITERATIONS,
//       hash: "SHA-256",
//     },
//     passwordKey,
//     {
//       name: "AES-GCM",
//       length: 256,
//     },
//     false,
//     ["encrypt", "decrypt"],
//   );
// }

// function validateBackupIntegrity(backup: FinancialBackup): void {
//   const { transactions, budgets, goals, settings } = backup.data;

//   function assertUniqueIds(records: Array<{ id?: number }>, label: string) {
//     const ids = records.flatMap((record) =>
//       record.id === undefined ? [] : [record.id],
//     );

//     if (new Set(ids).size !== ids.length) {
//       throw new Error(`Backup contains duplicate ${label} IDs.`);
//     }
//   }

//   assertUniqueIds(transactions, "transaction");
//   assertUniqueIds(budgets, "budget");
//   assertUniqueIds(goals, "goal");
//   assertUniqueIds(settings, "settings");

//   if (settings.length > 1) {
//     throw new Error("Backup contains more than one settings record.");
//   }

//   const budgetMonths = budgets.map((budget) => budget.month);

//   if (new Set(budgetMonths).size !== budgetMonths.length) {
//     throw new Error("Backup contains duplicate monthly budgets.");
//   }

//   const goalIds = new Set(
//     goals.flatMap((goal) => (goal.id === undefined ? [] : [goal.id])),
//   );

//   const expectedCategory = {
//     debt: "debt",
//     savings: "savings",
//     investment: "investment",
//     purchase: "other",
//     other: "other",
//   } as const;

//   for (const transaction of transactions) {
//     if (transaction.goalId === undefined) continue;

//     const goal = goals.find((item) => item.id === transaction.goalId);

//     if (!goal || !goalIds.has(transaction.goalId)) {
//       throw new Error(
//         `Transaction "${transaction.description}" references a missing goal.`,
//       );
//     }

//     if (
//       transaction.type !== "expense" ||
//       transaction.category !== expectedCategory[goal.type]
//     ) {
//       throw new Error(
//         `Transaction "${transaction.description}" has an invalid goal contribution link.`,
//       );
//     }
//   }
// }

// export async function createBackup(): Promise<FinancialBackup> {
//   const [transactions, budgets, goals, commitments, settings] =
//     await Promise.all([
//       db.transactions.toArray(),
//       db.budgets.toArray(),
//       db.goals.toArray(),
//       db.commitments.toArray(),
//       db.settings.toArray(),
//     ]);

//   return {
//     app: "Financial OS",
//     schemaVersion: 1,
//     exportedAt: new Date().toISOString(),
//     data: {
//       transactions,
//       budgets,
//       goals,
//       commitments,
//       settings,
//     },
//   };
// }

// export async function createEncryptedBackup(
//   password: string,
// ): Promise<EncryptedFinancialBackup> {
//   if (password.length < 12) {
//     throw new Error("Backup password must be at least 12 characters.");
//   }

//   const backup = await createBackup();
//   validateBackupIntegrity(backup);

//   const salt = crypto.getRandomValues(new Uint8Array(16));
//   const iv = crypto.getRandomValues(new Uint8Array(12));

//   const key = await deriveEncryptionKey(password, salt);

//   const encrypted = await crypto.subtle.encrypt(
//     {
//       name: "AES-GCM",
//       iv,
//       additionalData: new TextEncoder().encode(BACKUP_CONTEXT),
//     },
//     key,
//     new TextEncoder().encode(JSON.stringify(backup)),
//   );

//   return {
//     app: "Financial OS",
//     format: "encrypted",
//     formatVersion: 1,
//     algorithm: "AES-GCM",
//     kdf: "PBKDF2-SHA256",
//     iterations: BACKUP_ITERATIONS,
//     salt: encodeBase64(salt),
//     iv: encodeBase64(iv),
//     ciphertext: encodeBase64(new Uint8Array(encrypted)),
//   };
// }

// async function decryptBackup(
//   input: EncryptedFinancialBackup,
//   password: string,
// ): Promise<unknown> {
//   try {
//     const salt = decodeBase64(input.salt);
//     const iv = decodeBase64(input.iv);
//     const ciphertext = decodeBase64(input.ciphertext);

//     if (salt.length !== 16 || iv.length !== 12) {
//       throw new Error("Invalid encryption parameters.");
//     }

//     // Prevent untrusted backup files from requesting excessive work.
//     if (input.iterations !== BACKUP_ITERATIONS) {
//       throw new Error("Unsupported backup encryption settings.");
//     }

//     const key = await deriveEncryptionKey(password, salt);

//     const decrypted = await crypto.subtle.decrypt(
//       {
//         name: "AES-GCM",
//         iv: new Uint8Array(iv),
//         additionalData: new TextEncoder().encode(BACKUP_CONTEXT),
//       },
//       key,
//       new Uint8Array(ciphertext).buffer,
//     );

//     return JSON.parse(new TextDecoder().decode(decrypted));
//   } catch {
//     throw new Error(
//       "Could not decrypt this backup. Check your password and backup file.",
//     );
//   }
// }

// export async function restoreBackup(
//   input: unknown,
//   password?: string,
// ): Promise<void> {
//   let backupInput: unknown = input;

//   const encryptedResult = encryptedBackupSchema.safeParse(input);

//   if (encryptedResult.success) {
//     if (!password) {
//       throw new Error("Enter the password used to create this backup.");
//     }

//     backupInput = await decryptBackup(encryptedResult.data, password);
//   }

//   const result = backupSchema.safeParse(backupInput);

//   if (!result.success) {
//     throw new Error(
//       "Invalid backup file. It may be corrupted or incompatible with this version of Financial OS.",
//     );
//   }

//   const backup = result.data;

//   validateBackupIntegrity(backup);

//   await db.transaction(
//     "rw",
//     db.transactions,
//     db.budgets,
//     db.goals,
//     db.settings,
//     async () => {
//       await Promise.all([
//         db.transactions.clear(),
//         db.budgets.clear(),
//         db.goals.clear(),
//         db.settings.clear(),
//       ]);

//       await Promise.all([
//         db.transactions.bulkPut(backup.data.transactions),
//         db.budgets.bulkPut(backup.data.budgets),
//         db.goals.bulkPut(backup.data.goals),
//         db.settings.bulkPut(backup.data.settings),
//       ]);
//     },
//   );
// }

// import { db } from "@/lib/db";
// import { backupSchema, type FinancialBackup } from "@/lib/validation/backup";

// export async function createBackup(): Promise<FinancialBackup> {
//   const [transactions, budgets, goals, settings] = await Promise.all([
//     db.transactions.toArray(),
//     db.budgets.toArray(),
//     db.goals.toArray(),
//     db.settings.toArray(),
//   ]);

//   return {
//     app: "Financial OS",
//     schemaVersion: 1,
//     exportedAt: new Date().toISOString(),
//     data: {
//       transactions,
//       budgets,
//       goals,
//       settings,
//     },
//   };
// }

// export async function restoreBackup(input: unknown): Promise<void> {
//   const result = backupSchema.safeParse(input);

//   if (!result.success) {
//     throw new Error(
//       "Invalid backup file. The file may be corrupted or incompatible with this version of Financial OS.",
//     );
//   }

//   const backup: FinancialBackup = result.data;

//   await db.transaction(
//     "rw",
//     db.transactions,
//     db.budgets,
//     db.goals,
//     db.settings,
//     async () => {
//       await Promise.all([
//         db.transactions.clear(),
//         db.budgets.clear(),
//         db.goals.clear(),
//         db.settings.clear(),
//       ]);

//       await Promise.all([
//         db.transactions.bulkPut(backup.data.transactions),
//         db.budgets.bulkPut(backup.data.budgets),
//         db.goals.bulkPut(backup.data.goals),
//         db.settings.bulkPut(backup.data.settings),
//       ]);
//     },
//   );
// }
