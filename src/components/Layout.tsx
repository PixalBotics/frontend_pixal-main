'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import VisitorBeacon from './VisitorBeacon';
import ConvergeWidget from './ConvergeWidget';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <>
        <ConvergeWidget />
        {children}
      </>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-pb-bg text-pb-text">
      <VisitorBeacon />
      <Header />
      <main id="main" className="relative z-0 min-w-0 flex-1 overflow-x-clip">
        {children}
      </main>
      <Footer />
      <ConvergeWidget />
    </div>
  );
}
