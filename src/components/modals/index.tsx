"use client";

import React, { HTMLAttributes, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { twMerge } from "tailwind-merge";

interface DynamicModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  ariaLabel?: string;
  ariaDescription?: string;
  disableBackdropClick?: boolean;
  className?: string;
  backdropClassName?: string;
}

const DynamicModal = ({
  open,
  onClose,
  children,
  ariaLabel = "modal-title",
  ariaDescription = "modal-description",
  disableBackdropClick = false,
  className = "",
  backdropClassName,
}: DynamicModalProps & HTMLAttributes<HTMLDivElement>) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };

    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden"; // Prevent background scroll
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = ""; // Re-enable scroll
    };
  }, [open, onClose]);

  // Handle click outside (backdrop)
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      if (disableBackdropClick) return;
      onClose();
    }
  };

  if (typeof window === "undefined") return null;

  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabel}
      aria-describedby={ariaDescription}
      onClick={handleBackdropClick}
      className={twMerge(
        "fixed inset-0 bg-black/50 w-screen max-h-screen flex justify-center items-center z-1300",
        backdropClassName,
      )}
    >
      <div
        ref={modalRef}
        className={twMerge(
          "relative bg-white shadow-2xl rounded-lg p-5 max-h-[90vh] scroll-container outline-none",
          "max-w-137.5 w-[90vw]",
          className,
        )}
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        {children}
      </div>
    </div>,
    document.body,
  );
};

export default DynamicModal;
