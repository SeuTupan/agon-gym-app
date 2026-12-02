import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'offlineFirst',
      retry: 1,
      staleTime: 60_000,
      gcTime: 1000 * 60 * 30,
    },
    mutations: {
      networkMode: 'offlineFirst',
      retry: 0,
    },
  },
});
