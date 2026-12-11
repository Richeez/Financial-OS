"use client";

import { useLiveQuery } from "dexie-react-hooks";

import { getCommitments } from "@/lib/db/commitments";

export function useCommitments() {
  const commitments = useLiveQuery(() => getCommitments(), []);

  return commitments;
}
