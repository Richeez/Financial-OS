"use client";

import { db } from "@/lib/db";
import { useLiveQuery } from "dexie-react-hooks";

export function useGoals() {
  return useLiveQuery(
    () => db.goals.orderBy("createdAt").reverse().toArray(),
    [],
    [],
  );
}

export function useGoal(id?: number) {
  return useLiveQuery(async () => {
    if (!id) return undefined;

    return db.goals.get(id);
  }, [id]);
}
