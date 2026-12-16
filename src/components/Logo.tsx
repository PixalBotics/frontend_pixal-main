'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { images } from '@/images';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export default function Logo({ className = '', showText = true }: LogoProps) {
  return (
    <Link href="/" className={`site-logo group flex items-center gap-3 ${className}`} aria-label="Pixalbotics home">
      <span className="relative h-11 w-11 shrink-0 sm:h-12 sm:w-12 lg:h-14 lg:w-14">
        <Image
          src={images.logo}
          alt=""
          fill
          sizes="56px"
          className="object-contain"
          priority
        />
      </span>
      {showText && (
        <span className="flex min-w-0 flex-col">
          <span className="site-logo__word text-lg font-semibold leading-tight tracking-tight sm:text-xl lg:text-2xl">
            pixalbotics
          </span>
          <span className="site-logo__tag text-[10px] font-medium uppercase tracking-[0.14em] sm:text-xs">
            Byfleet · Software &amp; AI
          </span>
        </span>
      )}
    </Link>
  );
}
