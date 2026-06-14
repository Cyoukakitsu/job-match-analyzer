import type { Metadata } from 'next';
import Providers from '@/components/Providers';
import AppNavbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: '転職アシスタント',
  description: '求人票と履歴書のマッチ度を AI で分析するツール',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-background">
        <Providers>
          <AppNavbar />
          <main className="max-w-3xl mx-auto px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
