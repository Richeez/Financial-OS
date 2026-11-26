"use client";

import { useEffect, useMemo, useState } from "react";

interface UsePaginationOptions<T> {
  data: T[];
  pageSize?: number;
  resetKey?: string;
}

export function usePagination<T>({
  data,
  pageSize = 10,
  resetKey,
}: UsePaginationOptions<T>) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(Math.ceil(data.length / pageSize), 1);

  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, totalPages));
  }, [totalPages]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;

    return data.slice(start, start + pageSize);
  }, [data, page, pageSize]);

  function nextPage() {
    setPage((currentPage) => Math.min(currentPage + 1, totalPages));
  }

  function previousPage() {
    setPage((currentPage) => Math.max(currentPage - 1, 1));
  }

  function goToPage(nextPage: number) {
    setPage(Math.min(Math.max(nextPage, 1), totalPages));
  }

  return {
    page,
    pageSize,
    totalPages,
    totalItems: data.length,
    paginatedData,
    nextPage,
    previousPage,
    goToPage,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}
