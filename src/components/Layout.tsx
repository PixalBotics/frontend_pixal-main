'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import VisitorBeacon from './VisitorBeacon';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-pb-bg text-pb-text">
      <VisitorBeacon />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
