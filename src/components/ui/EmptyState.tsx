'use client';

import React from 'react';
import { FiInbox } from 'react-icons/fi';

interface EmptyStateProps {
  message?: string;
  subtitle?: string;
  showSubtitle?: boolean;
  className?: string;
}

export default function EmptyState({
  message = 'No data yet.',
  subtitle = 'Check back later or add content from admin.',
  showSubtitle = true,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center px-4 py-16 text-center ${className}`}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-pb-border bg-pb-surface">
        <FiInbox className="text-pb-accent" size={28} strokeWidth={1.5} />
      </div>
      <p className="text-lg font-medium text-pb-text">{message}</p>
      {showSubtitle && <p className="mt-1 text-sm text-pb-muted">{subtitle}</p>}
    </div>
  );
}
