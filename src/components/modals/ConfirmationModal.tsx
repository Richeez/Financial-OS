"use client";

import { getErrorMessage } from "@/utils";
import Image from "next/image";
import React, { useEffect, useId, useState } from "react";
import { twMerge } from "tailwind-merge";
import DynamicModal from ".";
import Button from "../ui/Button";
import Checkbox from "../ui/CheckBox";

type ConfirmationModalProps = {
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
  modalDetails?: string;
  equal?: boolean;
  showTextarea?: boolean;
  initialReason?: string;
  confirmButtonVariant?: "secondary" | "danger" | "primary" | "success";
  cancelButtonVariant?: "secondary" | "danger" | "primary" | "success";
  loadingText?: string;
  resetAll?: () => void | Promise<void>;
};

export default function ConfirmationModal({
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
  resetAll,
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
        "pt-8 pb-8 pr-15 pl-15 flex flex-col items-center justify-center w-[40vw]",
        modalClassName,
      )}
      backdropClassName="bg-black/40"
    >
      <div className=" w-full flex flex-col justify-center items-center gap-2">
        <Image
          src={src}
          alt="confirmation icon"
          width={imgSize}
          height={imgSize}
        />

        <div className="text-center">
          <h2 id={titleId} className="font-larken-bold! capitalize text-2xl">
            {title}
          </h2>
          <p id={descId} className="mt-3 text-center font-faktum text-gray-800">
            {modalDetails}
          </p>
          {extraText && (
            <p className="font-faktum text-gray-800">{extraText}</p>
          )}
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

        {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}

        {showCheckbox && (
          <Checkbox
            checked={isChecked}
            onCheckedChange={setIsChecked}
            label={label}
            checkboxClassName=" h-4 w-4 cursor-pointer"
          />
        )}

        <div className="mt-4 flex gap-5">
          <Button
            variant={cancelButtonVariant}
            className={`rounded border px-10 py-3 text-sm ${equal && "flex-1"}`}
            // className={`bg-transparent border-Neutrals300 rounded border px-10 py-3 text-Neutrals900 text-sm hover:bg-Neutrals100 ${equal && "flex-1"}`}
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirmButtonVariant}
            className={`px-10 py-3 text-sm rounded-lg  ${equal && "flex-1"}`}
            // className={`bg-[#D00416]  border  px-10 py-3 text-sm rounded-lg hover:bg-red-700 disabled:bg-[#D00416] disabled:opacity-60 ${equal && "flex-1"}`}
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
