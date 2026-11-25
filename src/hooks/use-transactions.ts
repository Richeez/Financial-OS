"use client";

import { useLiveQuery } from "dexie-react-hooks";

import { db } from "@/lib/db";

export function useTransactions(month?: string) {
  return useLiveQuery(
    async () => {
      const transactions = await db.transactions
        .orderBy("date")
        .reverse()
        .toArray();

      if (!month) {
        return transactions;
      }

      return transactions.filter((transaction) =>
        transaction.date.startsWith(month),
      );
    },
    [month],
    [],
  );
}
