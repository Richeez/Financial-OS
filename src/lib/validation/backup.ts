import { z } from "zod";

const transactionSchema = z.object({
  id: z.number().int().positive().optional(),
  type: z.enum(["income", "expense"]),
  amount: z.number().positive(),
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
  description: z.string(),
  date: z.string(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  goalId: z.number().int().positive().optional(),
});

const budgetSchema = z.object({
  id: z.number().int().positive().optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  food: z.number().min(0),
  transport: z.number().min(0),
  data: z.number().min(0),
  family: z.number().min(0),
  miscellaneous: z.number().min(0),
});

const goalSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string(),
  type: z.enum(["debt", "savings", "investment", "purchase", "other"]),
  targetAmount: z.number().positive(),
  currentAmount: z.number().min(0),
  deadline: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

const settingsSchema = z.object({
  id: z.number().int().positive().optional(),
  monthlyIncome: z.number().min(0),
  tithePercentage: z.number().min(0).max(100),
  minimumBalance: z.number().min(0),
  openingBalance: z.number().min(0),
});

export const backupSchema = z.object({
  app: z.literal("Financial OS"),
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  data: z.object({
    transactions: z.array(transactionSchema),
    budgets: z.array(budgetSchema),
    goals: z.array(goalSchema),
    settings: z.array(settingsSchema),
  }),
});

export const encryptedBackupSchema = z.object({
  app: z.literal("Financial OS"),
  format: z.literal("encrypted"),
  formatVersion: z.literal(1),
  algorithm: z.literal("AES-GCM"),
  kdf: z.literal("PBKDF2-SHA256"),
  iterations: z.number().int().positive(),
  salt: z.string().min(1),
  iv: z.string().min(1),
  ciphertext: z.string().min(1),
});

export type FinancialBackup = z.infer<typeof backupSchema>;
export type EncryptedFinancialBackup = z.infer<typeof encryptedBackupSchema>;

// import { z } from "zod";

// const transactionSchema = z.object({
//   id: z.number().int().positive().optional(),
//   type: z.enum(["income", "expense"]),
//   amount: z.number().positive(),
//   category: z
//     .enum([
//       "food",
//       "transport",
//       "data",
//       "family",
//       "miscellaneous",
//       "debt",
//       "savings",
//       "investment",
//       "other",
//     ])
//     .optional(),
//   description: z.string(),
//   date: z.string(),
//   createdAt: z.string(),
//   updatedAt: z.string().optional(),
//   goalId: z.number().int().positive().optional(),
// });

// const budgetSchema = z.object({
//   id: z.number().int().positive().optional(),
//   month: z.string().regex(/^\d{4}-\d{2}$/),
//   food: z.number().min(0),
//   transport: z.number().min(0),
//   data: z.number().min(0),
//   family: z.number().min(0),
//   miscellaneous: z.number().min(0),
// });

// const goalSchema = z.object({
//   id: z.number().int().positive().optional(),
//   name: z.string(),
//   type: z.enum(["debt", "savings", "investment", "purchase", "other"]),
//   targetAmount: z.number().positive(),
//   currentAmount: z.number().min(0),
//   deadline: z.string().optional(),
//   createdAt: z.string(),
//   updatedAt: z.string().optional(),
// });

// const settingsSchema = z.object({
//   id: z.number().int().positive().optional(),
//   monthlyIncome: z.number().min(0),
//   tithePercentage: z.number().min(0).max(100),
//   minimumBalance: z.number().min(0),
//   openingBalance: z.number().min(0),
// });

// export const backupSchema = z.object({
//   app: z.literal("Financial OS"),
//   schemaVersion: z.literal(1),
//   exportedAt: z.string(),
//   data: z.object({
//     transactions: z.array(transactionSchema),
//     budgets: z.array(budgetSchema),
//     goals: z.array(goalSchema),
//     settings: z.array(settingsSchema),
//   }),
// });

// export type FinancialBackup = z.infer<typeof backupSchema>;
