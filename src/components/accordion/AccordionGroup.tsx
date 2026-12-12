"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type AccordionGroupContextType = {
  openIds: Set<string>;
  toggle: (id: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  register: (id: string, defaultOpen?: boolean) => void;
  allowMultiple: boolean;
};

const AccordionGroupContext = createContext<AccordionGroupContextType | null>(
  null,
);

export function useAccordionGroup() {
  return useContext(AccordionGroupContext);
}

type AccordionGroupProps = {
  children: ReactNode;
  allowMultiple?: boolean;
  showToggleAll?: boolean;
  className?: string;
};

export function AccordionGroup({
  children,
  allowMultiple = true,
  showToggleAll = false,
  className,
}: AccordionGroupProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [allIds, setAllIds] = useState<Set<string>>(new Set());

  const register = useCallback(
    (id: string, defaultOpen = false) => {
      setAllIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));

      // Only set as open if not already in openIds and defaultOpen is true
      setOpenIds((prev) => {
        if (defaultOpen && !prev.has(id)) {
          const next = new Set(prev);
          if (!allowMultiple) next.clear(); // Clear other open items if not allowing multiple
          next.add(id);
          return next;
        }
        return prev;
      });
    },
    [allowMultiple],
  );

  const toggle = useCallback(
    (id: string) => {
      setOpenIds((prev) => {
        const next = new Set(prev);

        if (next.has(id)) {
          next.delete(id);
        } else {
          if (!allowMultiple) next.clear();
          next.add(id);
        }

        return next;
      });
    },
    [allowMultiple],
  );

  const expandAll = useCallback(() => setOpenIds(new Set(allIds)), [allIds]);
  const collapseAll = () => setOpenIds(new Set());

  const allExpanded = allIds.size > 0 && openIds.size === allIds.size;

  const value = useMemo(
    () => ({
      openIds,
      toggle,
      expandAll,
      collapseAll,
      register,
      allowMultiple,
    }),
    [openIds, allowMultiple, toggle, expandAll, register],
  );

  return (
    <AccordionGroupContext.Provider value={value}>
      <div className={`space-y-4 ${className ?? ""}`}>
        {showToggleAll && allowMultiple && (
          <button
            onClick={allExpanded ? collapseAll : expandAll}
            className="w-full rounded-lg bg-gray-100 py-2 text-sm
            font-medium text-gray-700 hover:bg-gray-200 transition"
          >
            {allExpanded ? "Collapse All" : "Expand All"}
          </button>
        )}

        {children}
      </div>
    </AccordionGroupContext.Provider>
  );
}
