export function HeroVisual({ ariaLabel }: { ariaLabel: string }) {
  return (
    <svg
      viewBox='0 0 540 368'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full select-none'
    >
      <defs>
        <linearGradient id='hinokami-grad' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#e63956' />
          <stop offset='60%' stopColor='#ff6b85' />
          <stop offset='100%' stopColor='#fd971f' />
        </linearGradient>
        <pattern id='manga-dots' width='8' height='8' patternUnits='userSpaceOnUse'>
          <circle cx='2' cy='2' r='1' fill='#ff6b85' fillOpacity='0.18' />
        </pattern>
      </defs>

      {/* Manga speedlines & halftone background */}
      <rect width='540' height='368' fill='url(#manga-dots)' rx='6' />
      <g stroke='#49483e' strokeOpacity='0.35' strokeWidth='1'>
        <line x1='0' y1='0' x2='180' y2='120' />
        <line x1='540' y1='0' x2='360' y2='120' />
        <line x1='0' y1='368' x2='180' y2='248' />
        <line x1='540' y1='368' x2='360' y2='248' />
      </g>

      {/* Hinokami flame arc sweeping behind panels */}
      <path
        d='M 18 190 Q 170 115 275 184 T 522 178'
        fill='none'
        stroke='url(#hinokami-grad)'
        strokeWidth='5'
        strokeLinecap='round'
        strokeOpacity='0.35'
      />

      {/* Panel 1: *.i18n.ts */}
      <g transform='translate(20, 20)'>
        <rect x='5' y='5' width='226' height='118' rx='4' fill='#191a15' />
        <rect
          width='226'
          height='118'
          rx='4'
          fill='#2e2f28'
          stroke='#49483e'
          strokeWidth='2'
        />
        {/* Hanko stamp */}
        <rect
          x='192'
          y='10'
          width='24'
          height='24'
          rx='2'
          fill='#e63956'
          fillOpacity='0.22'
          stroke='#ff6b85'
          strokeWidth='1.5'
        />
        <text
          x='204'
          y='26'
          textAnchor='middle'
          fill='#ff6b85'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
          fontWeight='700'
        >
          01
        </text>
        <text
          x='14'
          y='26'
          fill='#ff6b85'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
          fontWeight='700'
        >
          *.i18n.ts
        </text>
        <text
          x='14'
          y='54'
          fill='#ff6b85'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          create(
          <tspan fill='#e6db74'>&apos;home&apos;</tspan>
          <tspan fill='#f8f8f2'>, dt =&gt; (&#123;</tspan>
        </text>
        <text
          x='22'
          y='74'
          fill='#f8f8f2'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          inbox: <tspan fill='#a6e22e'>dt</tspan>(
          <tspan fill='#e6db74'>&apos;&#123;n:plural&#125;&apos;</tspan>)
        </text>
        <text
          x='22'
          y='92'
          fill='#f8f8f2'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          date: <tspan fill='#a6e22e'>dt</tspan>(
          <tspan fill='#e6db74'>&apos;&#123;d:date&#125;&apos;</tspan>)
        </text>
        <text
          x='14'
          y='109'
          fill='#f8f8f2'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          &#125;), <tspan fill='#e6db74'>&apos;en&apos;</tspan>)
        </text>
      </g>

      {/* Slash Connector 1 -> 2 */}
      <path
        d='M 248 79 L 296 79'
        fill='none'
        stroke='#ff6b85'
        strokeWidth='2.5'
        strokeDasharray='6 4'
        className='motion-safe:animate-flow-dash'
      />
      <polygon points='293,73 305,79 293,85' fill='#ff6b85' />

      {/* Panel 2: @bemedev/i18n-cli */}
      <g transform='translate(304, 20)'>
        <rect x='5' y='5' width='216' height='118' rx='4' fill='#191a15' />
        <rect
          width='216'
          height='118'
          rx='4'
          fill='#2e2f28'
          stroke='#ff6b85'
          strokeWidth='2'
        />
        <rect
          x='182'
          y='10'
          width='24'
          height='24'
          rx='2'
          fill='#66d9ef'
          fillOpacity='0.15'
          stroke='#66d9ef'
          strokeWidth='1.5'
        />
        <text
          x='194'
          y='26'
          textAnchor='middle'
          fill='#66d9ef'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
          fontWeight='700'
        >
          02
        </text>
        <text
          x='14'
          y='26'
          fill='#66d9ef'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
          fontWeight='700'
        >
          @bemedev/i18n-cli
        </text>
        <text
          x='14'
          y='56'
          fill='#a09c88'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          $ i18n-cli generate
        </text>
        <text
          x='14'
          y='78'
          fill='#a6e22e'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          ✓ AST scan (ts-morph)
        </text>
        <text
          x='14'
          y='100'
          fill='#f8f8f2'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
        >
          → <tspan fill='#ff6b85'>i18n.gen.ts</tspan>
        </text>
      </g>

      {/* Vertical connector 2 -> 3 */}
      <path
        d='M 412 140 L 412 184'
        fill='none'
        stroke='#66d9ef'
        strokeWidth='2.5'
        strokeDasharray='6 4'
        className='motion-safe:animate-flow-dash'
      />
      <polygon points='406,181 412,193 418,181' fill='#66d9ef' />

      {/* Panel 3: i18n.gen.ts Registry */}
      <g transform='translate(286, 194)'>
        <rect x='5' y='5' width='234' height='148' rx='4' fill='#191a15' />
        <rect
          width='234'
          height='148'
          rx='4'
          fill='#2e2f28'
          stroke='#66d9ef'
          strokeWidth='2'
        />
        <rect
          x='200'
          y='10'
          width='24'
          height='24'
          rx='2'
          fill='#ae81ff'
          fillOpacity='0.18'
          stroke='#ae81ff'
          strokeWidth='1.5'
        />
        <text
          x='212'
          y='26'
          textAnchor='middle'
          fill='#ae81ff'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
          fontWeight='700'
        >
          03
        </text>
        <text
          x='14'
          y='26'
          fill='#ae81ff'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
          fontWeight='700'
        >
          i18n.gen.ts
        </text>
        <text
          x='14'
          y='54'
          fill='#ff6b85'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
        >
          interface <tspan fill='#66d9ef'>Register</tspan>{' '}
          <tspan fill='#f8f8f2'>&#123;</tspan>
        </text>
        <text
          x='22'
          y='72'
          fill='#f8f8f2'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
        >
          home: &#123;
        </text>
        <text
          x='30'
          y='89'
          fill='#cfccc3'
          fontFamily='JetBrains Mono, monospace'
          fontSize='9.5'
        >
          paths: <tspan fill='#e6db74'>&apos;inbox&apos; | &apos;date&apos;</tspan>
        </text>
        <text
          x='30'
          y='105'
          fill='#cfccc3'
          fontFamily='JetBrains Mono, monospace'
          fontSize='9.5'
        >
          params: &#123; n: <tspan fill='#66d9ef'>number</tspan> &#125;
        </text>
        <text
          x='30'
          y='121'
          fill='#cfccc3'
          fontFamily='JetBrains Mono, monospace'
          fontSize='9.5'
        >
          values: &#123; inbox: <tspan fill='#66d9ef'>string</tspan> &#125;
        </text>
        <text
          x='14'
          y='137'
          fill='#f8f8f2'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
        >
          &#125;
        </text>
      </g>

      {/* Connector 3 -> 4 */}
      <path
        d='M 284 268 L 250 268'
        fill='none'
        stroke='#a6e22e'
        strokeWidth='2.5'
        strokeDasharray='6 4'
        className='motion-safe:animate-flow-dash'
      />
      <polygon points='253,262 241,268 253,274' fill='#a6e22e' />

      {/* Panel 4: Typed Runtime Output */}
      <g transform='translate(20, 194)'>
        <rect x='5' y='5' width='222' height='148' rx='4' fill='#191a15' />
        <rect
          width='222'
          height='148'
          rx='4'
          fill='#2e2f28'
          stroke='#a6e22e'
          strokeWidth='2'
        />
        <rect
          x='188'
          y='10'
          width='24'
          height='24'
          rx='2'
          fill='#a6e22e'
          fillOpacity='0.18'
          stroke='#a6e22e'
          strokeWidth='1.5'
        />
        <text
          x='200'
          y='26'
          textAnchor='middle'
          fill='#a6e22e'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
          fontWeight='700'
        >
          04
        </text>
        <text
          x='14'
          y='26'
          fill='#a6e22e'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10.5'
          fontWeight='700'
        >
          @bemedev/i18n
        </text>

        <text
          x='14'
          y='56'
          fill='#a6e22e'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
        >
          translate<tspan fill='#f8f8f2'>(</tspan>
          <tspan fill='#e6db74'>&apos;inbox&apos;</tspan>
          <tspan fill='#f8f8f2'>, &#123; n: </tspan>
          <tspan fill='#ae81ff'>3</tspan>
          <tspan fill='#f8f8f2'> &#125;)</tspan>
        </text>
        <text
          x='22'
          y='74'
          fill='#f8f8f2'
          fontFamily='JetBrains Mono, monospace'
          fontSize='10'
        >
          .<tspan fill='#a6e22e'>to</tspan>(
          <tspan fill='#e6db74'>&apos;fr-FR&apos;</tspan>)
        </text>

        {/* Strawberry speech/output box */}
        <rect
          x='14'
          y='92'
          width='194'
          height='42'
          rx='3'
          fill='#e63956'
          fillOpacity='0.22'
          stroke='#ff6b85'
          strokeWidth='1.5'
        />
        <text
          x='24'
          y='109'
          fill='#ff99ac'
          fontFamily='JetBrains Mono, monospace'
          fontSize='9'
          fontWeight='700'
        >
          OUTPUT · fr-FR
        </text>
        <text
          x='24'
          y='125'
          fill='#f8f8f2'
          fontFamily='Manrope, sans-serif'
          fontSize='11'
          fontWeight='700'
        >
          &ldquo;3 messages non lus&rdquo;
        </text>
      </g>
    </svg>
  );
}
