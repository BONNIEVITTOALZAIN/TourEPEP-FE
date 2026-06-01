'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Toaster } from 'react-hot-toast';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e1b2e',
            color: '#e2e8f0',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#1e1b2e' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#1e1b2e' },
          },
        }}
      />
    </QueryClientProvider>
  );
}
