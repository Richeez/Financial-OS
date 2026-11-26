import { Check } from "lucide-react";
import { forwardRef, InputHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  containerClassName?: string;
  labelClassName?: string;
  checkboxClassName?: string;
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      containerClassName,
      labelClassName,
      checkboxClassName,
      onCheckedChange,
      checked,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <label
        className={twMerge(
          "flex items-center gap-2 cursor-pointer select-none w-fit",
          containerClassName,
        )}
      >
        <div className="relative flex items-center justify-center">
          <input
            ref={ref}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            className={twMerge(
              // base styles
              "peer h-5 w-5 rounded border-2 appearance-none transition-colors cursor-pointer duration-200",
              // unchecked
              "border-gray-300 bg-white",
              // checked
              "checked:bg-Primary500 checked:border-Primary500",
              // remove focus ring and shadow
              "focus:outline-none focus:ring-0 focus:shadow-none",
              checkboxClassName,
            )}
            onChange={(e) => onCheckedChange?.(e.target.checked)}
            {...props}
          />

          {/* Bold centered checkmark */}
          <Check
            className={twMerge(
              "absolute text-white text-[16px] font-bold opacity-0",
              "peer-checked:opacity-100 transition-opacity duration-200 pointer-events-none",
            )}
          />
        </div>

        {label && (
          <span className={twMerge("text-gray-800 text-sm", labelClassName)}>
            {label}
          </span>
        )}
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";
export default Checkbox;
