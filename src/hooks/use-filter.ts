"use client";

import { useCallback, useState } from "react";

type UseFilterOptions<T extends string | number> = {
  defaultValue: T;
};

export function useFilter<T extends string | number>({
  defaultValue,
}: UseFilterOptions<T>) {
  const [value, setValue] = useState<T>(defaultValue);

  const setFilter: React.Dispatch<React.SetStateAction<T>> = useCallback(
    (next) => {
      setValue((prev) => {
        const resolved =
          typeof next === "function" ? (next as (prev: T) => T)(prev) : next;

        return resolved;
      });
    },
    [],
  );
  return {
    value,
    setValue: setFilter,
  };
}
