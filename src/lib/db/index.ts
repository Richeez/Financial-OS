import Dexie, { Table } from "dexie";
import {
  Budget,
  FinancialGoal,
  FinancialSettings,
  Transaction,
} from "./types/finance";

export class FinancialDatabase extends Dexie {
  transactions!: Table<Transaction, number>;
  budgets!: Table<Budget, number>;
  goals!: Table<FinancialGoal, number>;
  settings!: Table<FinancialSettings, number>;

  constructor() {
    super("financial-os");

    this.version(1).stores({
      transactions: "++id, type, category, date, createdAt",

      budgets: "++id, month",

      goals: "++id, type, name, createdAt",

      settings: "++id",
    });

    this.version(2).stores({
      transactions: "++id, type, category, date, createdAt, goalId",
      budgets: "++id, month",
      goals: "++id, type, name, createdAt",
      settings: "++id",
    });
  }
}

export const db = new FinancialDatabase();
