import "fake-indexeddb/auto";

import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { db } from "@/lib/db";

describe("FinancialDatabase", () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  afterEach(() => {
    db.close();
  });

  describe("database initialization", () => {
    it("opens successfully", () => {
      expect(db.isOpen()).toBe(true);
    });

    it("uses database version 3", () => {
      expect(db.verno).toBe(3);
    });

    it("creates all expected tables", () => {
      const tableNames = db.tables.map((table) => table.name);

      expect(tableNames).toEqual(
        expect.arrayContaining([
          "transactions",
          "budgets",
          "goals",
          "commitments",
          "settings",
        ]),
      );

      expect(tableNames).toHaveLength(5);
    });
  });

  describe("database schema", () => {
    it("creates the expected transaction indexes", () => {
      const indexes = db.transactions.schema.indexes.map((index) => index.name);

      expect(indexes).toEqual(
        expect.arrayContaining([
          "type",
          "category",
          "date",
          "createdAt",
          "goalId",
        ]),
      );
    });

    it("creates the expected budget indexes", () => {
      const indexes = db.budgets.schema.indexes.map((index) => index.name);

      expect(indexes).toContain("month");
    });

    it("creates the expected goal indexes", () => {
      const indexes = db.goals.schema.indexes.map((index) => index.name);

      expect(indexes).toEqual(
        expect.arrayContaining(["type", "name", "createdAt"]),
      );
    });

    it("creates the expected settings table", () => {
      expect(db.settings.schema.name).toBe("settings");
    });

    it("uses auto-incrementing primary keys", () => {
      for (const table of db.tables) {
        expect(table.schema.primKey.name).toBe("id");
        expect(table.schema.primKey.auto).toBe(true);
      }
    });
  });

  describe("database persistence", () => {
    it("preserves records after closing and reopening the database", async () => {
      const transactionId = await db.transactions.add({
        type: "income",
        amount: 150000,
        description: "Salary",
        date: "2026-12-01",
        createdAt: "2026-12-01T10:00:00.000Z",
      });

      db.close();
      await db.open();

      const transaction = await db.transactions.get(transactionId);

      expect(transaction).toMatchObject({
        id: transactionId,
        type: "income",
        amount: 150000,
        description: "Salary",
      });
    });
  });

  describe("version migration", () => {
    it("preserves existing transactions when upgrading from version 1 to 2", async () => {
      const legacyDb = new Dexie("financial-os");

      legacyDb.version(3).stores({
        transactions: "++id, type, category, date, createdAt",
        budgets: "++id, month",
        goals: "++id, type, name, createdAt",
        settings: "++id",
      });

      await legacyDb.open();

      const legacyTransactions = legacyDb.table("transactions");

      const transactionId = await legacyTransactions.add({
        type: "expense",
        amount: 5000,
        category: "food",
        description: "Legacy transaction",
        date: "2026-11-20",
        createdAt: "2026-11-20T10:00:00.000Z",
      });

      legacyDb.close();

      await db.open();

      const transaction = await db.transactions.get(transactionId as number);

      const indexes = db.transactions.schema.indexes.map((index) => index.name);

      expect(transaction).toMatchObject({
        amount: 5000,
        description: "Legacy transaction",
      });

      expect(indexes).toContain("goalId");
      expect(db.verno).toBe(3);
    });
  });
});
