"use client";

import { Budget } from "@/lib/db/types/finance";
import { X } from "lucide-react";
import DynamicModal from ".";
import { BudgetForm } from "../budget/BudgetForm";

interface BudgetModalProps {
  month: string;
  budget?: Budget;
  onClose: () => void;
  isOpen: boolean;
}

export function BudgetModal({
  month,
  budget,
  onClose,
  isOpen,
}: BudgetModalProps) {
  return (
    <DynamicModal
      onClose={onClose}
      open={isOpen}
      className="w-full max-w-lg rounded-t-2xl bg-background p-6 shadow-xl sm:rounded-2xl"
    >
      <div className=" mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            {budget ? "Edit Budget" : "Create Budget"}
          </h2>

          <p className="text-sm text-muted-foreground">
            Set your planned monthly spending.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-2 hover:bg-muted cursor-pointer"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <BudgetForm month={month} budget={budget} onSuccess={onClose} />
    </DynamicModal>
  );
}
