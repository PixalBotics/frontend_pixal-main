'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRightIcon } from './Icons';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  showArrow?: boolean;
  children: React.ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  showArrow = false,
  children,
  className = '',
  ...rest
}: ButtonProps) {
  const reduceMotion = useReducedMotion();

  const baseStyles =
    'font-medium inline-flex items-center justify-center gap-2 font-sans transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pb-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-pb-bg disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary: 'bg-pb-accent text-white hover:bg-[#6849e8] rounded-full',
    secondary: 'bg-pb-surface text-pb-text border border-pb-border hover:border-pb-accent/40 rounded-full',
    outline:
      'border border-white/25 bg-transparent text-pb-text hover:border-white/50 hover:bg-white/5 rounded-full',
    ghost: 'bg-transparent text-pb-muted hover:text-pb-text rounded-lg',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-2.5 text-sm sm:text-base',
    lg: 'px-8 py-3.5 text-base',
  };

  return (
    <motion.div
      style={{ display: 'inline-block' }}
      whileHover={reduceMotion ? undefined : { y: -1 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
    >
      <button
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...rest}
      >
        <span className="relative z-10 flex items-center gap-2">{children}</span>
        {showArrow && (
          <span className="relative z-10 flex items-center">
            <ArrowRightIcon className="ml-0.5 h-4 w-4" />
          </span>
        )}
      </button>
    </motion.div>
  );
}
