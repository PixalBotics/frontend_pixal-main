import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  const alignClass = align === 'center' ? 'mx-auto text-center' : 'text-left';

  return (
    <div className={`max-w-4xl min-w-0 ${alignClass} ${className}`}>
      {eyebrow ? <p className="pb-section-label">{eyebrow}</p> : null}
      <h2
        className="font-display min-w-0 overflow-wrap-anywhere font-semibold leading-[1.08] tracking-[-0.035em] text-white"
        style={{ fontSize: 'var(--text-h2)' }}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-5 leading-relaxed text-pb-muted ${
            align === 'center' ? 'mx-auto max-w-3xl' : 'max-w-3xl'
          }`}
          style={{ fontSize: 'var(--text-lead)' }}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
