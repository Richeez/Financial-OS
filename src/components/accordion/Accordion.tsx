"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { ReactNode, useEffect, useId, useRef, useState } from "react";
import { useAccordionGroup } from "./AccordionGroup";

type AccordionProps = {
  title?: ReactNode;
  desc?: ReactNode;
  children?: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  IconUp?: ReactNode;
  IconDown?: ReactNode;
  rightIcon?: ReactNode;
  leftIcon?: ReactNode;
  waveOnToggle?: boolean;
  open?: boolean;
  activeBgColor?: string;
  buttonClassName?: string;
  inactiveBgColor?: string;
  onOpenChange?: (open: boolean) => void;
  onToggle?: () => void;
  renderContent?: boolean;
};

export function Accordion({
  id: propsId,
  title,
  children,
  defaultOpen = false,
  className,
  IconUp = <ChevronUp className="h-5 w-5 text-muted-foreground" />,
  IconDown = <ChevronDown className="h-5 w-5 text-muted-foreground" />,
  activeBgColor = "bg-[#E5E7EB]",
  inactiveBgColor = "bg-[#F3F4F6]",
  buttonClassName = "",
  waveOnToggle = false,
  open: controlledOpen,
  leftIcon,
  desc,
  onOpenChange,
  onToggle,
  renderContent = true,
}: AccordionProps & { id?: string }) {
  const localId = useId();
  const id = propsId || localId;

  const group = useAccordionGroup();
  const isGrouped = Boolean(group);
  const register = group?.register;
  const toggleGrouped = group?.toggle;

  // 🚨 Enforce correctness
  if (isGrouped && !propsId) {
    throw new Error("Accordion inside AccordionGroup must have an id");
  }

  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const [isWaveActive, setIsWaveActive] = useState(false);
  const [waveKey, setWaveKey] = useState(0);
  const [waveDirection, setWaveDirection] = useState<"out" | "in">("out");

  const waveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isControlled = typeof controlledOpen === "boolean";

  useEffect(() => {
    return () => {
      if (waveTimeoutRef.current) clearTimeout(waveTimeoutRef.current);
    };
  }, []);

  // Calculate open state correctly
  const open = isGrouped
    ? group!.openIds.has(id)
    : isControlled
      ? controlledOpen
      : localOpen;

  // Handle registration and un-registration
  useEffect(() => {
    if (!isGrouped || !register) return;
    register(id, defaultOpen);
  }, [isGrouped, register, id, defaultOpen]);

  const toggle = () => {
    const nextOpen = !open;

    if (waveOnToggle) {
      setWaveDirection(nextOpen ? "out" : "in");
      setIsWaveActive(true);
      setWaveKey((value) => value + 1);
      if (waveTimeoutRef.current) clearTimeout(waveTimeoutRef.current);
      waveTimeoutRef.current = setTimeout(() => {
        setIsWaveActive(false);
      }, 750);
    }

    onToggle?.();

    if (isGrouped) {
      toggleGrouped?.(id);
    } else {
      if (isControlled) {
        onOpenChange?.(nextOpen);
      } else {
        setLocalOpen(nextOpen);
      }
    }
  };

  return (
    <div className={`relative ${className ?? ""}`}>
      <AnimatePresence>
        {waveOnToggle && isWaveActive && (
          <motion.div
            key={`accordion-wave-${waveKey}`}
            initial={{ opacity: 0.0, scale: 0.98 }}
            animate={{ opacity: [0.0, 0.65, 0.0], scale: [0.98, 1.06, 1.2] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            onAnimationComplete={() => setIsWaveActive(false)}
            className={`pulse-ring ${waveDirection === "out" ? "pulse-ring-out" : "pulse-ring-in"}`}
          />
        )}
      </AnimatePresence>

      <div className="relative overflow-hidden rounded-xl border bg-card shadow-custom3 ">
        <button
          type="button"
          onClick={() => toggle()}
          aria-expanded={open}
          className={`flex ${buttonClassName || ""} ${open ? activeBgColor : inactiveBgColor} gap-3 w-full text-left items-center justify-between p-4 cursor-pointer`}
        >
          {leftIcon && leftIcon}
          <div>
            <div className="font-medium">{title}</div>
            <div className="text-sm text-muted-foreground">{desc}</div>
          </div>

          {open ? IconUp : IconDown}
        </button>

        {renderContent && (
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden px-5 pb-5"
              >
                {children}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
