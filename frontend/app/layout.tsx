'use client';
import { Provider } from 'react-redux';
import { store } from '@/core/store';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body suppressHydrationWarning className="bg-gray-50 min-h-screen text-gray-900">
        <Provider store={store}>{children}</Provider>
      </body>
    </html>
  );
}
