import { db } from "@/lib/db";
import type { FinancialSettings } from "@/lib/db/types/finance";

export async function getSettings(): Promise<FinancialSettings | undefined> {
  return db.settings.toCollection().first();
}

export async function saveSettings(
  settings: Omit<FinancialSettings, "id">,
): Promise<number> {
  const existing = await getSettings();

  if (existing?.id !== undefined) {
    await db.settings.update(existing.id, {
      ...settings,
    });

    return existing.id;
  }

  return db.settings.add(settings);
}
