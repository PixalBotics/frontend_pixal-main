'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { NAV_LOGO } from '@/images';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export default function Logo({ className = '', showText = true }: LogoProps) {
  const reduceMotion = useReducedMotion();
  const [introFlip, setIntroFlip] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.requestAnimationFrame(() => setIntroFlip(true));
    return () => window.cancelAnimationFrame(id);
  }, [reduceMotion]);

  return (
    <Link
      href="/"
      className={`group inline-flex h-auto items-center gap-2.5 sm:gap-3 ${className}`}
      aria-label="Pixalbotics home"
    >
      <span className="relative block h-9 w-11 shrink-0 [perspective:480px] sm:h-10 sm:w-12">
        <span
          className={`pb-logo-mark relative block h-full w-full ${
            introFlip ? 'pb-logo-mark--intro' : ''
          }`}
          onAnimationEnd={() => setIntroFlip(false)}
        >
          <Image
            src={NAV_LOGO}
            alt="Pixalbotics"
            fill
            sizes="48px"
            className="object-contain object-center"
            priority
          />
        </span>
      </span>
      {showText && (
        <span className="pb-logo-wordmark inline-flex items-center leading-none">
          <span className="pb-logo-wordmark__title">PIXALBOTICS</span>
          <span className="pb-logo-wordmark__dot">.</span>
        </span>
      )}
    </Link>
  );
}
