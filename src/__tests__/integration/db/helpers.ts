import { afterEach, beforeEach } from "vitest";

import { db } from "@/lib/db";

export function useDatabase() {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  afterEach(() => {
    db.close();
  });
}
