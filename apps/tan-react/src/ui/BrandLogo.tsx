import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '#/lib/cn';

const LOGO_SRC = '/images/Logo.appiconset/mac32pt2x.png';

const brandLogoVariants = cva(
  'shrink-0 rounded-[22%] object-cover backdrop-blur-md drop-shadow-[0_2px_8px_rgb(230_57_86/0.28)] select-none',
  {
    variants: {
      size: {
        xs: 'size-5',
        sm: 'size-7',
        md: 'size-8',
        lg: 'size-12',
        xl: 'size-16',
      },
      interactive: {
        false: '',
        true: 'transition-transform duration-300 group-hover:scale-105 hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:hover:scale-100',
      },
    },
    defaultVariants: { size: 'md', interactive: false },
  },
);

export interface BrandLogoProps
  extends
    Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'>,
    VariantProps<typeof brandLogoVariants> {
  /** Image source. Defaults to `'/images/logo.png'`. */
  src?: string;
  /** Accessible label. When provided, exposes the image to assistive tech instead of hiding it. */
  label?: string;
}

export function BrandLogo({
  className,
  size,
  interactive,
  src = LOGO_SRC,
  label,
  ...props
}: BrandLogoProps) {
  return (
    <img
      src={src}
      alt={label ?? ''}
      draggable={false}
      aria-hidden={label ? undefined : true}
      className={cn(brandLogoVariants({ size, interactive }), className)}
      {...props}
    />
  );
}
