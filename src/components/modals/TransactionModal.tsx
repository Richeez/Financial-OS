"use client";

import { X } from "lucide-react";
import DynamicModal from ".";
import { TransactionForm } from "../transactions/TransactionForm";

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
}

export function TransactionModal({ open, onClose }: TransactionModalProps) {
  if (!open) {
    return null;
  }

  return (
    <DynamicModal
      // className="fixed inset-0 z-100 flex items-end justify-center bg-black/50 p-0 md:items-center md:p-4"
      onClose={onClose}
      open={open}
      data-testid="transaction-modal"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Add transaction</h2>

          <p className="text-sm text-muted-foreground">
            Record money coming in or going out.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 hover:bg-muted cursor-pointer"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <TransactionForm onSuccess={onClose} />
    </DynamicModal>
  );
}
