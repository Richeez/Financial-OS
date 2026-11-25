"use client";

import { db } from "@/lib/db";
import { useLiveQuery } from "dexie-react-hooks";

export function useBudget(month: string) {
  return useLiveQuery(
    () => db.budgets.where("month").equals(month).first(),
    [month],
  );
}
