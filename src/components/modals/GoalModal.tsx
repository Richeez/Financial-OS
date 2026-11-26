"use client";

import { FinancialGoal } from "@/lib/db/types/finance";
import { X } from "lucide-react";
import { GoalForm } from "../goals/GoalForm";

interface GoalModalProps {
  goal?: FinancialGoal;
  onClose: () => void;
}

export function GoalModal({ goal, onClose }: GoalModalProps) {
  return (
    <div className="fixed inset-0 z-100 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
      <div className="w-full max-w-lg rounded-t-2xl bg-background p-6 shadow-xl sm:rounded-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              {goal ? "Edit Goal" : "Create Goal"}
            </h2>

            <p className="text-sm text-muted-foreground">
              Track something you want to achieve.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 hover:bg-muted"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <GoalForm goal={goal} onSuccess={onClose} />
      </div>
    </div>
  );
}
