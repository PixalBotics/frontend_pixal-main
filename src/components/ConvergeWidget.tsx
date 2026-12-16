'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';

const SCRIPT_SRC =
  'https://api-staging.convergeit.app/widget/quasars/quasars-solutions/pixalbotics.com/assetsloader.js';

function removeWidgetDom() {
  document
    .querySelectorAll(
      'script[src*="convergeit.app/widget"], iframe[src*="convergeit"], [id*="converge" i], [class*="converge" i], [data-converge]',
    )
    .forEach((el) => el.remove());
  // Common chat bubbles appended to body without a converge class
  document.querySelectorAll('body > div').forEach((el) => {
    const id = (el.id || '').toLowerCase();
    const cls = (typeof el.className === 'string' ? el.className : '').toLowerCase();
    if (id.includes('converge') || cls.includes('converge') || id.includes('quasar')) {
      el.remove();
    }
  });
}

/** Public-site chat only — never on /admin. */
export default function ConvergeWidget() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) removeWidgetDom();
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <Script
      src={SCRIPT_SRC}
      strategy="lazyOnload"
      data-cfasync="false"
    />
  );
}
