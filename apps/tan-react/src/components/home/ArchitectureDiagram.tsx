export function ArchitectureDiagram({ ariaLabel }: { ariaLabel: string }) {
  return (
    <svg
      viewBox='0 0 880 188'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full select-none'
    >
      {/* Left: @bemedev/i18n */}
      <g transform='translate(12, 24)'>
        <rect x='5' y='5' width='250' height='136' rx='4' fill='#191a15' />
        <rect
          width='250'
          height='136'
          rx='4'
          fill='#2e2f28'
          stroke='#ff6b85'
          strokeWidth='2'
        />
        <text
          x='20'
          y='34'
          fill='#ff6b85'
          fontFamily='JetBrains Mono, monospace'
          fontSize='13'
          fontWeight='700'
        >
          @bemedev/i18n
        </text>
        <text
          x='20'
          y='58'
          fill='#cfccc3'
          fontFamily='Manrope, sans-serif'
          fontSize='11.5'
        >
          Zero-dep runtime · &lt; 10kb
        </text>
        <text
          x='20'
          y='86'
          fill='#a09c88'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          create() · dt() · translation()
        </text>
        <text
          x='20'
          y='110'
          fill='#a6e22e'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          Intl + Hermes fallbacks
        </text>
      </g>

      {/* Connector Left -> Center */}
      <path
        d='M 264 92 L 320 92'
        stroke='#ff6b85'
        strokeWidth='2.5'
        strokeDasharray='6 4'
        className='motion-safe:animate-flow-dash'
      />
      <polygon points='317,86 329,92 317,98' fill='#ff6b85' />

      {/* Center: Register Augmentation */}
      <g transform='translate(328, 34)'>
        <rect x='5' y='5' width='224' height='116' rx='4' fill='#191a15' />
        <rect
          width='224'
          height='116'
          rx='4'
          fill='#272822'
          stroke='#ae81ff'
          strokeWidth='2'
        />
        <text
          x='112'
          y='34'
          textAnchor='middle'
          fill='#ae81ff'
          fontFamily='JetBrains Mono, monospace'
          fontSize='12'
          fontWeight='700'
        >
          i18n.gen.ts
        </text>
        <text
          x='112'
          y='58'
          textAnchor='middle'
          fill='#f8f8f2'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          declare module &apos;@bemedev/i18n&apos;
        </text>
        <text
          x='112'
          y='78'
          textAnchor='middle'
          fill='#66d9ef'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          interface Register &#123; ... &#125;
        </text>
        <text
          x='112'
          y='100'
          textAnchor='middle'
          fill='#a09c88'
          fontFamily='Manrope, sans-serif'
          fontSize='10.5'
        >
          Instant flat type lookups
        </text>
      </g>

      {/* Connector Right -> Center */}
      <path
        d='M 616 92 L 560 92'
        stroke='#66d9ef'
        strokeWidth='2.5'
        strokeDasharray='6 4'
        className='motion-safe:animate-flow-dash'
      />
      <polygon points='563,86 551,92 563,98' fill='#66d9ef' />

      {/* Right: @bemedev/i18n-cli */}
      <g transform='translate(618, 24)'>
        <rect x='5' y='5' width='250' height='136' rx='4' fill='#191a15' />
        <rect
          width='250'
          height='136'
          rx='4'
          fill='#2e2f28'
          stroke='#66d9ef'
          strokeWidth='2'
        />
        <text
          x='20'
          y='34'
          fill='#66d9ef'
          fontFamily='JetBrains Mono, monospace'
          fontSize='13'
          fontWeight='700'
        >
          @bemedev/i18n-cli
        </text>
        <text
          x='20'
          y='58'
          fill='#cfccc3'
          fontFamily='Manrope, sans-serif'
          fontSize='11.5'
        >
          Build-time compiler · Node ≥ 24
        </text>
        <text
          x='20'
          y='86'
          fill='#a09c88'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          i18n-cli generate | watch
        </text>
        <text
          x='20'
          y='110'
          fill='#e6db74'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          ts-morph + fast-glob + watch
        </text>
      </g>
    </svg>
  );
}
