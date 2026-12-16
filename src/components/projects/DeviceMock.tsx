'use client';

import Image from 'next/image';

type Props = {
  imageSrc: string;
  name: string;
  compact?: boolean;
  className?: string;
};

export default function DeviceMock({ imageSrc, name, compact = false, className = '' }: Props) {
  const remote = typeof imageSrc === 'string' && imageSrc.startsWith('http');

  return (
    <div className={`relative ${compact ? 'h-full min-h-[220px]' : 'mx-auto w-full max-w-lg'} ${className}`}>
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(118,87,246,0.55) 0%, transparent 70%)',
        }}
        aria-hidden
      />
      <div className={`relative z-10 ${compact ? 'w-[78%]' : 'w-full'}`}>
        <div className="overflow-hidden rounded-t-xl border border-white/15 bg-[#111118] shadow-[0_30px_80px_-30px_rgba(118,87,246,0.65)]">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
          </div>
          <div className="relative aspect-[16/10]">
            <Image
              src={imageSrc}
              alt={name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 90vw, 520px"
              unoptimized={remote}
            />
          </div>
        </div>
        <div className="mx-auto h-2 w-[92%] rounded-b-md bg-[#1a1a22]" />
        <div className="mx-auto h-1.5 w-[70%] rounded-b-lg bg-[#0e0e14]" />
      </div>
      <div
        className={`absolute z-20 overflow-hidden rounded-[1.1rem] border border-white/20 bg-[#0c0c12] shadow-2xl ${
          compact ? 'bottom-2 right-0 w-[34%]' : '-bottom-4 right-2 w-[28%] sm:right-0'
        }`}
      >
        <div className="mx-auto mt-1.5 h-1 w-8 rounded-full bg-white/15" />
        <div className="relative m-1.5 aspect-[9/16] overflow-hidden rounded-[0.85rem]">
          <Image
            src={imageSrc}
            alt=""
            fill
            className="object-cover object-left"
            sizes="120px"
            unoptimized={remote}
          />
        </div>
      </div>
    </div>
  );
}
