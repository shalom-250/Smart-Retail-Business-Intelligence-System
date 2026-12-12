import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/AppShell';
import './globals.css';

export const metadata: Metadata = {
  title: 'SRBIS — Smart Retail Business Intelligence System',
  description:
    'AI-Powered Multi-Branch Supermarket Management, Sales Analytics, Inventory Monitoring and Demand Forecasting Platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f5f7fa] text-slate-900 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
