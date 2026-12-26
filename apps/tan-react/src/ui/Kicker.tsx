import type { ReactNode } from 'react';

import { cn } from '#/lib/cn';

export const Kicker = ({
  children,
  stamp = 'I',
  className,
}: {
  children: ReactNode;
  stamp?: string;
  className?: string;
}) => (
  <div
    className={cn(
      'text-mono-strawberry-light inline-flex items-center gap-2.5 font-mono text-xs font-bold tracking-[0.2em] uppercase',
      className,
    )}
  >
    <span aria-hidden='true' className='hanko-seal font-mono text-[11px]'>
      {stamp}
    </span>
    <span>{children}</span>
    <span
      aria-hidden='true'
      className='from-mono-strawberry-light/70 h-px w-8 bg-linear-to-r to-transparent'
    />
  </div>
);
