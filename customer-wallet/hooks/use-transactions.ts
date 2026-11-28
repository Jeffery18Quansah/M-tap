import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { getTransactionsService } from "@/services/transactions";

const PAGE_SIZE = 12;

export const useRecentTransactions = () =>
  useQuery({
    queryKey: ["transactions", "recent"],
    queryFn: () => getTransactionsService(null, 5),
  });

// All payments, loaded one page at a time with "Load more".
export const useTransactions = () =>
  useInfiniteQuery({
    queryKey: ["transactions", "all"],
    queryFn: ({ pageParam }) => getTransactionsService(pageParam, PAGE_SIZE),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.next_cursor,
  });
