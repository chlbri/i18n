import { useId, useState, type JSX, type KeyboardEvent } from 'react';

import { translate } from '#/i18n/shared.i18n';
import { cn } from '#/lib/cn';

import { CodeBlock } from './CodeBlock';
import { useLocale } from './locale';

export type PackageManager = 'pnpm' | 'bun' | 'npm' | 'yarn';

interface Manager {
  id: PackageManager;
  label: string;
  add: string;
  addDev: string;
}

const MANAGERS: readonly Manager[] = [
  { id: 'pnpm', label: 'pnpm', add: 'pnpm add', addDev: 'pnpm add -D' },
  { id: 'bun', label: 'bun', add: 'bun add', addDev: 'bun add -d' },
  { id: 'npm', label: 'npm', add: 'npm install', addDev: 'npm install -D' },
  { id: 'yarn', label: 'yarn', add: 'yarn add', addDev: 'yarn add -D' },
];

const PnpmMark = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 24 24'
    width='16'
    height='16'
    fill='currentColor'
    className='h-4 w-4 shrink-0 text-[#f9ad00]'
  >
    <path d='M0 0v7.5h7.5V0H0Zm8.25 0v7.5h7.498V0H8.25Zm8.25 0v7.5H24V0h-7.5ZM8.25 8.25v7.5h7.498v-7.5H8.25Zm8.25 0v7.5H24v-7.5h-7.5ZM0 16.5V24h7.5v-7.5H0Zm8.25 0V24h7.498v-7.5H8.25Zm8.25 0V24H24v-7.5h-7.5Z' />
  </svg>
);

const BunMark = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 24 24'
    width='16'
    height='16'
    fill='currentColor'
    className='h-4 w-4 shrink-0 text-[#fbf0df]'
  >
    <path d='M11.966 22.132c6.609 0 11.966-4.326 11.966-9.661 0-3.308-2.051-6.23-5.204-7.963-1.283-.713-2.291-1.353-3.13-1.885C14.018 1.619 13.043 1 11.966 1c-1.094 0-2.327.783-3.955 1.816a49.78 49.78 0 0 1-2.808 1.692C2.051 6.241 0 9.163 0 12.471c0 5.335 5.357 9.661 11.966 9.661Z' />
  </svg>
);

const NpmMark = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 24 24'
    width='16'
    height='16'
    fill='currentColor'
    className='h-4 w-4 shrink-0 text-[#cb3837]'
  >
    <path d='M1.76 0h20.48a1.76 1.76 0 0 1 1.76 1.76v20.48a1.76 1.76 0 0 1-1.76 1.76H1.76A1.76 1.76 0 0 1 0 22.24V1.76A1.76 1.76 0 0 1 1.76 0zM5.11 19.16h6.93V8.8h3.47v10.36h3.47V5.34H5.13v13.82z' />
  </svg>
);

const YarnMark = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 24 24'
    width='16'
    height='16'
    fill='currentColor'
    className='h-4 w-4 shrink-0 text-[#2e8bc0]'
  >
    <path d='M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm3.5 14.5c-1.2.8-2.9 1.2-4.6 1-1.3-.2-2.2-.8-2.4-1.7-.2-.8.3-1.4.9-1.7-.6-.7-.8-1.8-.4-3 .5-1.4 1.7-2.6 3.1-3.3.2-.7.6-1.4 1.2-1.8.4-.2.8 0 .9.4.2.7.5 1.5.7 2.2.8.5 1.3 1.4 1.4 2.4.1 1.2-.3 2.5-1.1 3.5.7.5 1.1 1.2.3 2Z' />
  </svg>
);

const MANAGER_MARKS: Record<PackageManager, () => JSX.Element> = {
  pnpm: PnpmMark,
  bun: BunMark,
  npm: NpmMark,
  yarn: YarnMark,
};

export interface InstallTabsProps {
  packages: readonly string[];
  dev?: boolean;
  className?: string;
}

export function InstallTabs({ packages, dev = false, className }: InstallTabsProps) {
  const [active, setActive] = useState<PackageManager>('pnpm');
  const { locale } = useLocale();
  const id = useId();
  const panelId = `${id}-panel`;
  const tabId = (manager: PackageManager) => `${id}-${manager}-tab`;

  const current = MANAGERS.find(manager => manager.id === active) ?? MANAGERS[0];

  const select = (manager: PackageManager) => {
    setActive(manager);
    document.getElementById(tabId(manager))?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      select(event.key === 'Home' ? MANAGERS[0].id : MANAGERS.at(-1)!.id);
      return;
    }

    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

    event.preventDefault();
    const offset = event.key === 'ArrowRight' ? 1 : -1;
    const next = MANAGERS[(index + offset + MANAGERS.length) % MANAGERS.length];
    select(next.id);
  };

  const command =
    `${dev ? current.addDev : current.add} ${packages.join(' ')}`.trim();

  return (
    <div
      className={cn(
        'border-mono-line bg-mono-panel/70 overflow-hidden rounded-md border-2 shadow-[5px_5px_0_#191a15]',
        className,
      )}
    >
      <div
        role='tablist'
        aria-label={translate('install.packageManager').to(locale)}
        className='border-mono-line flex items-center gap-1 overflow-x-auto border-b px-2'
      >
        {MANAGERS.map((manager, index) => {
          const selected = manager.id === active;
          const Mark = MANAGER_MARKS[manager.id];

          return (
            <button
              key={manager.id}
              id={tabId(manager.id)}
              type='button'
              role='tab'
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(manager.id)}
              onKeyDown={event => onKeyDown(event, index)}
              className={cn(
                'relative inline-flex cursor-pointer items-center gap-2 px-3 py-2.5 font-mono text-xs transition-colors',
                selected ? 'text-mono-fg' : 'text-mono-comment hover:text-mono-dim',
              )}
            >
              <Mark />
              {manager.label}
              <span
                aria-hidden='true'
                className={cn(
                  'absolute inset-x-2 -bottom-px h-0.5 rounded-full',
                  selected ? 'bg-mono-strawberry-light' : 'bg-transparent',
                )}
              />
            </button>
          );
        })}
      </div>

      <div role='tabpanel' id={panelId} aria-labelledby={tabId(active)}>
        <CodeBlock
          code={command}
          lang='bash'
          title={`install-${active}.sh`}
          lineNumbers={false}
          copyLabel={translate('code.copy').to(locale)}
          copiedLabel={translate('code.copied').to(locale)}
          className='rounded-none border-0 text-xs shadow-none lg:text-sm'
        />
      </div>
    </div>
  );
}
