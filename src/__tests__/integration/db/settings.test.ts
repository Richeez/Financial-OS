import { describe, expect, it } from "vitest";

import { db } from "@/lib/db";
import { getSettings, saveSettings } from "@/lib/db/settings";

import { useDatabase } from "./helpers";

useDatabase();

const settingsInput = {
  monthlyIncome: 150000,
  tithePercentage: 10,
  minimumBalance: 10000,
  openingBalance: 50000,
};

describe("Settings service", () => {
  describe("getSettings", () => {
    it("returns undefined when settings do not exist", async () => {
      expect(await getSettings()).toBeUndefined();
    });

    it("returns existing settings", async () => {
      await saveSettings(settingsInput);

      expect(await getSettings()).toMatchObject(settingsInput);
    });
  });

  describe("saveSettings", () => {
    it("creates settings when none exist", async () => {
      const id = await saveSettings(settingsInput);

      expect(await db.settings.get(id)).toMatchObject({
        ...settingsInput,
        id,
      });
    });

    it("updates existing settings instead of creating duplicates", async () => {
      const firstId = await saveSettings(settingsInput);

      const secondId = await saveSettings({
        ...settingsInput,
        monthlyIncome: 200000,
      });

      expect(secondId).toBe(firstId);
      expect(await db.settings.count()).toBe(1);
      expect((await getSettings())?.monthlyIncome).toBe(200000);
    });
  });
});
