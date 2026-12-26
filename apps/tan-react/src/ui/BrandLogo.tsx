import { cva, type VariantProps } from 'class-variance-authority';
import { useId, type SVGProps } from 'react';

import { cn } from '#/lib/cn';

const brandLogoVariants = cva(
  'shrink-0 rounded-[22%] backdrop-blur-md drop-shadow-[0_2px_8px_rgb(230_57_86/0.28)] select-none',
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
  extends SVGProps<SVGSVGElement>, VariantProps<typeof brandLogoVariants> {
  /** Top-left glyph. Defaults to `'語'`. */
  topGlyph?: string;
  /** Bottom-right glyph. Defaults to `'@'`. */
  bottomGlyph?: string;
  /** Accessible label. When provided, exposes the SVG as an image instead of hiding it from assistive tech. */
  label?: string;
}

export function BrandLogo({
  className,
  size,
  interactive,
  topGlyph = '語',
  bottomGlyph = '@',
  label,
  ...props
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  return (
    <svg
      viewBox='0 0 64 64'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(brandLogoVariants({ size, interactive }), className)}
      {...props}
    >
      {label ? <title>{label}</title> : null}
      <defs>
        <clipPath id={id('clip')}>
          <rect x='2' y='2' width='60' height='60' rx='14' />
        </clipPath>

        {/* Translucent strawberry glass base */}
        <linearGradient
          id={id('glass')}
          x1='2'
          y1='2'
          x2='62'
          y2='62'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0%' stopColor='#ff8fa3' stopOpacity='0.44' />
          <stop offset='50%' stopColor='#e63956' stopOpacity='0.28' />
          <stop offset='100%' stopColor='#ff6b85' stopOpacity='0.42' />
        </linearGradient>

        {/* Soft luminous inner bloom */}
        <radialGradient
          id={id('bloom')}
          cx='0'
          cy='0'
          r='1'
          gradientUnits='userSpaceOnUse'
          gradientTransform='translate(20 18) scale(42)'
        >
          <stop offset='0%' stopColor='#ffffff' stopOpacity='0.26' />
          <stop offset='48%' stopColor='#ff6b85' stopOpacity='0.14' />
          <stop offset='100%' stopColor='#e63956' stopOpacity='0' />
        </radialGradient>

        {/* Curved liquid-glass specular sheen */}
        <linearGradient
          id={id('sheen')}
          x1='6'
          y1='2'
          x2='34'
          y2='42'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0%' stopColor='#ffffff' stopOpacity='0.34' />
          <stop offset='58%' stopColor='#ffffff' stopOpacity='0.06' />
          <stop offset='100%' stopColor='#ffffff' stopOpacity='0' />
        </linearGradient>

        {/* Delicate diagonal light facet */}
        <linearGradient
          id={id('facet')}
          x1='16'
          y1='48'
          x2='48'
          y2='16'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0%' stopColor='#ffffff' stopOpacity='0' />
          <stop offset='50%' stopColor='#ffffff' stopOpacity='0.35' />
          <stop offset='100%' stopColor='#ffffff' stopOpacity='0' />
        </linearGradient>

        {/* Crisp glass outer rim */}
        <linearGradient
          id={id('rim')}
          x1='2'
          y1='2'
          x2='62'
          y2='62'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0%' stopColor='#ffffff' stopOpacity='0.88' />
          <stop offset='35%' stopColor='#ff99ac' stopOpacity='0.65' />
          <stop offset='70%' stopColor='#e63956' stopOpacity='0.45' />
          <stop offset='100%' stopColor='#ffd1dc' stopOpacity='0.8' />
        </linearGradient>

        {/* Subtle inner bevel */}
        <linearGradient
          id={id('bevel')}
          x1='4'
          y1='4'
          x2='60'
          y2='60'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0%' stopColor='#ffffff' stopOpacity='0.32' />
          <stop offset='50%' stopColor='#ffffff' stopOpacity='0' />
          <stop offset='100%' stopColor='#ffb3c1' stopOpacity='0.22' />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${id('clip')})`}>
        <rect x='2' y='2' width='60' height='60' fill={`url(#${id('glass')})`} />
        <rect x='2' y='2' width='60' height='60' fill={`url(#${id('bloom')})`} />
        <path
          d='M 2 2 H 62 V 20 C 44 26 24 34 2 44 Z'
          fill={`url(#${id('sheen')})`}
        />
        <line
          x1='16'
          y1='48'
          x2='48'
          y2='16'
          stroke={`url(#${id('facet')})`}
          strokeWidth='1'
          strokeLinecap='round'
        />
      </g>

      <rect
        x='4'
        y='4'
        width='56'
        height='56'
        rx='12'
        stroke={`url(#${id('bevel')})`}
        strokeWidth='1'
      />
      <rect
        x='2'
        y='2'
        width='60'
        height='60'
        rx='14'
        stroke={`url(#${id('rim')})`}
        strokeWidth='2'
      />

      <text
        x='21'
        y='29.5'
        textAnchor='middle'
        fill='#ffffff'
        fontFamily="'Shippori Mincho', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif"
        fontSize='23'
        fontWeight='700'
      >
        {topGlyph}
      </text>

      <text
        x='43'
        y='51'
        textAnchor='middle'
        fill='#ffffff'
        fontFamily="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize='22'
        fontWeight='700'
      >
        {bottomGlyph}
      </text>
    </svg>
  );
}
