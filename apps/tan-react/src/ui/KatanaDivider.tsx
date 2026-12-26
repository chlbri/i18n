export function KatanaDivider({ label }: { label?: string }) {
  return (
    <div
      aria-hidden='true'
      className='flex items-center justify-center gap-4 py-1 select-none'
    >
      <span className='via-mono-line to-mono-strawberry-light/70 h-0.5 flex-1 bg-linear-to-r from-transparent' />
      <svg
        viewBox='0 0 120 20'
        className='h-5 w-28 shrink-0'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
      >
        {/* Tsuka (hilt) diamond wrap */}
        <rect
          x='2'
          y='8'
          width='22'
          height='4'
          rx='1'
          fill='#2e2f28'
          stroke='#ff6b85'
          strokeWidth='1.2'
        />
        <path
          d='M7 8L10 12M13 8L16 12M19 8L22 12'
          stroke='#a6e22e'
          strokeWidth='1'
        />
        {/* Tsuba (flame guard) */}
        <rect
          x='25'
          y='4'
          width='4'
          height='12'
          rx='1.5'
          fill='#e63956'
          stroke='#ff99ac'
          strokeWidth='1'
        />
        {/* Nichirin crimson-strawberry blade */}
        <path
          d='M29 8.5L110 8.5L118 10L110 11.5L29 11.5Z'
          fill='#f8f8f2'
          fillOpacity='0.9'
        />
        <path d='M29 10.5L114 10.5' stroke='#ff6b85' strokeWidth='1.2' />
      </svg>
      {label ? (
        <span className='font-display text-mono-strawberry-light/85 text-xs tracking-[0.25em]'>
          {label}
        </span>
      ) : null}
      <span className='from-mono-strawberry-light/70 via-mono-line h-0.5 flex-1 bg-linear-to-r to-transparent' />
    </div>
  );
}
