'use client';

import { usePathname } from 'next/navigation';
import { Familjen_Grotesk, IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';
import ProtectedRoute from '@/components/ProtectedRoute';
import './admin.css';

const familjen = Familjen_Grotesk({
  subsets: ['latin'],
  variable: '--font-admin-display',
  display: 'swap',
});

const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-admin-body',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-outlier',
  display: 'swap',
});

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';
  const fontClass = `${familjen.variable} ${plex.variable} ${jetbrains.variable}`;

  if (isLoginPage) {
    return <div className={fontClass}>{children}</div>;
  }

  return (
    <div className={fontClass}>
      <ProtectedRoute requireAdmin={true}>{children}</ProtectedRoute>
    </div>
  );
}
