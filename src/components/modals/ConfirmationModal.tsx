"use client";

import { formatAmount, getErrorMessage } from "@/utils";
import { AlertTriangle } from "lucide-react";
import React, { ReactNode, useEffect, useId, useState } from "react";
import { twMerge } from "tailwind-merge";
import DynamicModal from ".";
import Button from "../ui/Button";
import Checkbox from "../ui/CheckBox";

type ConfirmationModalProps = {
  data?: any;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  title: string;
  extraText?: string;
  label?: string;
  src?: string;
  imgSize?: number;
  modalClassName?: string;
  showCheckbox?: boolean;
  onConfirm: (reason?: string) => void | Promise<void>;
  onSuccess?: () => void | Promise<void>;
  confirmLabel?: string;
  cancelLabel?: string;
  reasonLabel?: string;
  placeholder?: string;
  modalDetails?: string | ReactNode;
  equal?: boolean;
  showTextarea?: boolean;
  initialReason?: string;
  type?: string;
  confirmButtonVariant?: "secondary" | "danger" | "primary" | "success";
  cancelButtonVariant?: "secondary" | "danger" | "primary" | "success";
  loadingText?: string;
  resetAll?: () => void | Promise<void>;
};

export default function ConfirmationModal({
  data,
  open,
  setOpen,
  title,
  onConfirm,
  onSuccess,
  confirmLabel = "Proceed",
  modalClassName,
  cancelLabel = "Cancel",
  showCheckbox = false,
  label = "I understand the consequences of this action",
  extraText,
  modalDetails = "This action is irreversible. Are you sure you want to proceed?",
  equal,
  src = "/icons-svg/alert.svg",
  imgSize = 80,
  initialReason = "",
  showTextarea = false,
  placeholder = "Write your reason",
  confirmButtonVariant = "danger",
  cancelButtonVariant = "secondary",
  loadingText = "Processing...",
  type,
}: ConfirmationModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [reason, setReason] = useState(initialReason);

  const reactId = useId();
  const safeId = reactId.replace(/[^a-zA-Z0-9_-]/g, "");
  const titleId = `confirmation-req-modal-title-${safeId}`;
  const descId = `confirmation-req-modal-desc-${safeId}`;

  useEffect(() => {
    if (!open) return;
    setError(null);
    setIsChecked(false);
  }, [open]);

  const handleClose = () => {
    if (isSubmitting) return;
    setOpen(false);
    setError(null);
    setIsChecked(false);
    setReason("");
  };

  const handleConfirm = async () => {
    if (!reason.trim() && showTextarea) {
      setError("Please enter a reason before proceeding.");
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onConfirm(reason?.trim());
      setOpen(false);
      setIsChecked(false);
      await onSuccess?.();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DynamicModal
      open={open}
      onClose={handleClose}
      ariaLabel={titleId}
      ariaDescription={descId}
      className={twMerge(
        "pt-8 pb-8 pr-6 pl-6 flex flex-col items-center justify-center max-w-md",
        modalClassName,
      )}
      backdropClassName="bg-black/40"
    >
      <div className=" w-full flex flex-col justify-center items-center gap-1">
        <div className="flex items-start justify-center gap-2">
          <div className="flex gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>

            <div>
              <h2 id={titleId} className="text-lg font-semibold">
                {title}
              </h2>
              <p id={descId} className="mt-1 text-sm text-muted-foreground">
                {modalDetails}
              </p>

              {extraText && (
                <p className="font-faktum text-gray-800">{extraText}</p>
              )}
            </div>
          </div>
        </div>

        {showTextarea && (
          <textarea
            className=" w-full placeholder:text-gray-400 rounded border border-gray-300 pt-5 pb-2 pl-4 pr-4 font-faktum! text-sm outline-none focus:border-black"
            rows={3}
            placeholder={placeholder}
            value={reason}
            style={{ resize: "none" }}
            onChange={(e) => setReason(e.target.value)}
            disabled={isSubmitting}
          />
        )}

        <div className="mt-3 rounded-xl bg-muted/50 p-4">
          <p className="text-sm font-medium">{data?.description}</p>

          {type === "transaction" && (
            <p
              className={`mt-1 text-lg font-bold ${
                data?.type === "income" ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {data?.amount && data?.type === "income" ? "+" : "-"}
              {formatAmount(data?.amount).abbreviated}
            </p>
          )}
        </div>

        {data?.goalId !== undefined && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-700">
            Deleting this goal will permanently remove the goal and all
            transactions associated with its contribution. This will also affect
            your recorded expenses and available balance.
          </div>
          // <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-700">
          //   This is linked to a financial goal. Deleting it will also reverse
          //   the contribution from that goal.
          // </div>
        )}

        {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}

        {showCheckbox && (
          <Checkbox
            checked={isChecked}
            onCheckedChange={setIsChecked}
            label={label}
            checkboxClassName=" h-4 w-4 cursor-pointer"
          />
        )}

        <div className="flex justify-end gap-5">
          <Button
            variant={cancelButtonVariant}
            className={`rounded border px-4 py-2.5 text-sm ${equal && "flex-1"}`}
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirmButtonVariant}
            className={`px-4 py-2.5 text-sm rounded-lg  ${equal && "flex-1"}`}
            onClick={handleConfirm}
            disabled={isSubmitting || (showCheckbox && !isChecked)}
          >
            {isSubmitting ? loadingText : confirmLabel}
          </Button>
        </div>
      </div>
    </DynamicModal>
  );
}
