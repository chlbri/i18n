import { cva, type VariantProps } from 'class-variance-authority';
import type React from 'react';

import { cn } from '#/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-xs font-semibold tracking-wide shadow-[2px_2px_0_#191a15] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mono-strawberry-light',
  {
    variants: {
      variant: {
        default:
          'border border-mono-strawberry-light/60 bg-mono-strawberry/20 text-mono-strawberry-light',
        secondary: 'border border-mono-line bg-mono-raise text-mono-dim',
        active:
          'border border-mono-green/50 bg-mono-green/12 text-mono-green motion-safe:animate-pulse',
        warning: 'border border-mono-yellow/50 bg-mono-yellow/12 text-mono-yellow',
        danger:
          'border border-mono-strawberry/60 bg-mono-strawberry/20 text-mono-strawberry-light',
        purple: 'border border-mono-purple/50 bg-mono-purple/12 text-mono-purple',
        blue: 'border border-mono-cyan/50 bg-mono-cyan/12 text-mono-cyan',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
