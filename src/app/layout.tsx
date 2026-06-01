import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/lib/providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'FF Tournament Point Calculator',
  description: 'Automated point calculator for Free Fire tournaments using AI Vision',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen text-surface-50 antialiased selection:bg-primary-500/30 selection:text-primary-200 overflow-x-hidden`}>
        <div className="fixed inset-0 pointer-events-none -z-10">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary-500/20 to-transparent" />
          <div className="absolute top-0 w-full h-[500px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-900/20 via-background to-background" />
        </div>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
