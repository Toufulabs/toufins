import type { TransactionFilter } from '@/types';

const transactionFilterKey = (filter: TransactionFilter) =>
  [
    filter.periodId ?? null,
    filter.categoryId ?? null,
    filter.type ?? null,
    filter.search?.trim() ?? '',
    filter.ascending ?? false,
  ] as const;

export const queryKeys = {
  appRelease: {
    latest: ['app-release', 'latest'] as const,
  },
  categories: {
    all: ['categories'] as const,
    list: (userId: string | null) => ['categories', 'list', userId] as const,
  },
  currencies: {
    list: ['currencies', 'list'] as const,
  },
  periods: {
    all: ['periods'] as const,
    list: (userId: string | null) => ['periods', 'list', userId] as const,
  },
  summary: {
    all: ['summary'] as const,
    detail: (userId: string | null, periodId: string | null) =>
      ['summary', userId, periodId] as const,
  },
  transactions: {
    all: ['transactions'] as const,
    list: (userId: string | null, filter: TransactionFilter) =>
      ['transactions', 'list', userId, ...transactionFilterKey(filter)] as const,
    infinite: (userId: string | null, filter: TransactionFilter) =>
      ['transactions', 'infinite', userId, ...transactionFilterKey(filter)] as const,
    detail: (userId: string | null, id: string) =>
      ['transactions', 'detail', userId, id] as const,
  },
} as const;
