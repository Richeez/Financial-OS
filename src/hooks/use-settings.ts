"use client";

import { useLiveQuery } from "dexie-react-hooks";

import { db } from "@/lib/db";

export function useSettings() {
  return useLiveQuery(() => db.settings.toCollection().first(), [], undefined);
}
