import { z } from "zod";

export const settingsSchema = z.object({
  monthlyIncome: z.number().min(0, "Monthly income cannot be negative."),
  tithePercentage: z
    .number()
    .min(0, "Tithe percentage cannot be negative.")
    .max(100, "Tithe percentage cannot exceed 100%."),
  minimumBalance: z.number().min(0, "Minimum balance cannot be negative."),
  openingBalance: z.number().min(0, "Opening balance cannot be negative."),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
