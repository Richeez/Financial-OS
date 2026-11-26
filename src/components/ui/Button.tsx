"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

export type ButtonProps = {
  variant?: "primary" | "secondary" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      startIcon,
      endIcon,
      children,
      className,
      disabled,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    // Size styles
    const sizeClasses = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2 text-base",
      lg: "px-5 py-2.5 text-lg",
    };

    // Base button styles
    const baseClasses =
      "inline-flex items-center justify-center font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed cursor-pointer";

    // Variant styles
    const variantClasses =
      variant === "secondary"
        ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus-visible:ring-gray-400 disabled:bg-Neutrals100 disabled:text-Neutrals600"
        : variant === "danger"
          ? "bg-[#D00416] text-white text-sm hover:opacity-95 hover:bg-red-700 disabled:bg-[#D00416] disabled:text-white disabled:opacity-30"
          : variant === "success"
            ? "bg-Secondary700 text-white hover:opacity-95 hover:bg-Secondary800 disabled:bg-Secondary700 disabled:text-white disabled:opacity-30"
            : "bg-Primary700 text-white hover:opacity-95 hover:bg-Primary700 focus-visible:ring-Primary800 disabled:bg-Neutrals100 disabled:text-Neutrals600";

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={twMerge(
          baseClasses,
          sizeClasses[size],
          variantClasses,
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center">
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4 text-inherit"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            {children}
          </span>
        ) : (
          <span className="flex items-center gap-2">
            {startIcon}
            {children}
            {endIcon}
          </span>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";
export default Button;
