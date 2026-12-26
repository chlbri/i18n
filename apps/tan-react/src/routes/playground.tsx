import { createFileRoute } from '@tanstack/react-router';
import {
  Calendar,
  Hash,
  Layers,
  List,
  MessageSquare,
  SlidersHorizontal,
  Tag,
} from 'lucide-react';
import { useState } from 'react';

import { demoMachine, type DemoLocale } from '#/i18n/demo.i18n';
import { translate } from '#/i18n/playground.i18n';
import { translate as tShared } from '#/i18n/shared.i18n';
import { cn } from '#/lib/cn';
import { Badge } from '#/ui/badge';
import { Card } from '#/ui/card';
import { CodeBlock } from '#/ui/CodeBlock';
import { KatanaDivider } from '#/ui/KatanaDivider';
import { Kicker } from '#/ui/Kicker';
import { useLocale } from '#/ui/locale';

export const Route = createFileRoute('/playground')({ component: PlaygroundPage });

const DEMO_LOCALES: ReadonlyArray<{
  code: DemoLocale;
  label: string;
  partial?: boolean;
}> = [
  { code: 'en', label: 'en (base)' },
  { code: 'en-US', label: 'en-US', partial: true },
  { code: 'fr-FR', label: 'fr-FR' },
  { code: 'fr-CA', label: 'fr-CA', partial: true },
  { code: 'es-ES', label: 'es-ES' },
];

type OrderStatus = 'pending' | 'packed' | 'shipped' | 'delivered';
const STATUSES: readonly OrderStatus[] = [
  'pending',
  'packed',
  'shipped',
  'delivered',
];

function PlaygroundPage() {
  const { locale } = useLocale();
  const [demoLocale, setDemoLocale] = useState<DemoLocale>('en');
  const [name, setName] = useState('Tanjiro');
  const [count, setCount] = useState(3);
  const [amount, setAmount] = useState(149.95);
  const [dateStr, setDateStr] = useState('2026-12-26');
  const [status, setStatus] = useState<OrderStatus>('shipped');
  const [namesRaw, setNamesRaw] = useState('Tanjiro, Nezuko, Zenitsu');
  const [callStyle, setCallStyle] = useState<'lazy' | 'direct'>('lazy');

  const parsedDate = new Date(`${dateStr}T12:00:00Z`);
  const safeDate = Number.isNaN(parsedDate.getTime())
    ? new Date('2026-12-26T12:00:00Z')
    : parsedDate;
  const namesList = namesRaw
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  const safeNames = namesList.length > 0 ? namesList : ['Tanjiro'];

  const isPartial = DEMO_LOCALES.find(l => l.code === demoLocale)?.partial;

  // Live @bemedev/i18n execution
  const greetingOut = demoMachine.translate('greeting', { name }).to(demoLocale);
  const inboxOut = demoMachine.translate('inbox', { count }).to(demoLocale);
  const invoiceOut = demoMachine.translate('invoice', { amount }).to(demoLocale);
  const lastSyncOut = demoMachine
    .translate('lastSync', { date: safeDate })
    .to(demoLocale);
  const orderStatusOut = demoMachine
    .translate('orderStatus', { status })
    .to(demoLocale);
  const collaboratorsOut = demoMachine
    .translate('collaborators', { names: safeNames })
    .to(demoLocale);
  const arrayItemOut = demoMachine.translate('account.tags.[1]').to(demoLocale);
  const accountContainer = demoMachine
    .translate('account', { greeting: { name } })
    .to(demoLocale);

  const labels = translate('labels').to(locale);
  const copyLabel = tShared('code.copy').to(locale);
  const copiedLabel = tShared('code.copied').to(locale);

  const codePreview =
    callStyle === 'lazy'
      ? `// Lazy API: bind key & args, pick locale when rendering
demoMachine.translate('greeting', { name: ${JSON.stringify(name)} }).to('${demoLocale}');
demoMachine.translate('inbox', { count: ${count} }).to('${demoLocale}');
demoMachine.translate('invoice', { amount: ${amount} }).to('${demoLocale}');
demoMachine.translate('orderStatus', { status: '${status}' }).to('${demoLocale}');
demoMachine.translate('collaborators', { names: ${JSON.stringify(safeNames)} }).to('${demoLocale}');
demoMachine.translate('account', { greeting: { name: ${JSON.stringify(name)} } }).to('${demoLocale}');`
      : `// Direct API: provide locale and payload in one call
demoMachine.translateWithLocale('${demoLocale}', {
  key: 'greeting',
  args: { name: ${JSON.stringify(name)} },
});
demoMachine.translateWithLocale('${demoLocale}', {
  key: 'inbox',
  args: { count: ${count} },
});
demoMachine.translateWithLocale('${demoLocale}', {
  key: 'account',
  args: { greeting: { name: ${JSON.stringify(name)} } },
});`;

  const outputs = [
    {
      badge: labels.interpolation,
      key: 'greeting',
      value: greetingOut,
      icon: MessageSquare,
      accent: 'text-mono-strawberry-light',
    },
    {
      badge: labels.plural,
      key: 'inbox',
      value: inboxOut,
      icon: Hash,
      accent: 'text-mono-green',
    },
    {
      badge: labels.number,
      key: 'invoice',
      value: invoiceOut,
      icon: SlidersHorizontal,
      accent: 'text-mono-cyan',
    },
    {
      badge: labels.date,
      key: 'lastSync',
      value: lastSyncOut,
      icon: Calendar,
      accent: 'text-mono-yellow',
    },
    {
      badge: labels.enum,
      key: 'orderStatus',
      value: orderStatusOut,
      icon: Tag,
      accent: 'text-mono-purple',
    },
    {
      badge: labels.list,
      key: 'collaborators',
      value: collaboratorsOut,
      icon: List,
      accent: 'text-mono-orange-light',
    },
    {
      badge: labels.arrayPath,
      key: 'account.tags.[1]',
      value: arrayItemOut,
      icon: Layers,
      accent: 'text-mono-strawberry-soft',
    },
  ];

  return (
    <div className='mx-auto w-full max-w-7xl space-y-10 px-4 py-10 sm:px-8 sm:py-14'>
      {/* Header */}
      <div className='rise-in space-y-3'>
        <Kicker stamp='I'>{translate('kicker').to(locale)}</Kicker>
        <h1 className='font-display text-mono-fg text-3xl font-extrabold tracking-tight sm:text-4xl'>
          {translate('title').to(locale)}
        </h1>
        <p className='text-mono-dim max-w-3xl text-sm leading-relaxed sm:text-base'>
          {translate('subtitle').to(locale)}
        </p>
      </div>

      {/* Main Split Grid */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]'>
        {/* Controls Column */}
        <Card className='space-y-6'>
          <div className='flex items-center justify-between gap-2'>
            <h2 className='text-mono-fg font-mono text-sm font-bold tracking-wide uppercase'>
              {translate('controlsTitle').to(locale)}
            </h2>
            <Badge variant='default'>@bemedev/i18n</Badge>
          </div>

          {/* Locale Pills */}
          <div className='space-y-2.5'>
            <label className='text-mono-comment block font-mono text-xs font-semibold'>
              {translate('targetLocale').to(locale)}
            </label>
            <div className='flex flex-wrap gap-2'>
              {DEMO_LOCALES.map(item => {
                const active = demoLocale === item.code;
                return (
                  <button
                    key={item.code}
                    type='button'
                    onClick={() => setDemoLocale(item.code)}
                    className={cn(
                      'cursor-pointer rounded-sm border-2 px-3 py-1.5 font-mono text-xs font-semibold shadow-[2px_2px_0_#191a15] transition-colors',
                      active
                        ? 'border-mono-strawberry-light bg-mono-strawberry/25 text-mono-fg'
                        : 'border-mono-line bg-mono-bg text-mono-dim hover:border-mono-strawberry-light/50 hover:text-mono-fg',
                    )}
                  >
                    {item.label}
                    {item.partial ? (
                      <span className='text-mono-strawberry-soft ml-1.5 text-[10px]'>
                        *
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            {isPartial ? (
              <p className='text-mono-strawberry-soft font-mono text-xs'>
                * {translate('partialHint').to(locale)}
              </p>
            ) : null}
          </div>

          {/* Inputs */}
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <label className='space-y-1.5'>
              <span className='text-mono-comment block font-mono text-xs'>
                {translate('fields.name').to(locale)}
              </span>
              <input
                type='text'
                value={name}
                onChange={e => setName(e.target.value)}
                className='border-mono-line bg-mono-bg text-mono-fg focus:border-mono-strawberry-light w-full rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
              />
            </label>

            <label className='space-y-1.5'>
              <span className='text-mono-comment block font-mono text-xs'>
                {translate('fields.count').to(locale)}
              </span>
              <div className='flex items-center gap-2'>
                <input
                  type='number'
                  min={0}
                  max={999}
                  value={count}
                  onChange={e => setCount(Math.max(0, Number(e.target.value) || 0))}
                  className='border-mono-line bg-mono-bg text-mono-fg focus:border-mono-strawberry-light w-full rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
                />
                <div className='flex gap-1'>
                  {[0, 1, 5].map(preset => (
                    <button
                      key={preset}
                      type='button'
                      onClick={() => setCount(preset)}
                      className={cn(
                        'border-mono-line bg-mono-bg hover:border-mono-strawberry-light/60 cursor-pointer rounded-sm border-2 px-2 py-2 font-mono text-xs transition-colors',
                        count === preset
                          ? 'border-mono-strawberry-light text-mono-strawberry-light'
                          : 'text-mono-comment',
                      )}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </label>

            <label className='space-y-1.5'>
              <span className='text-mono-comment block font-mono text-xs'>
                {translate('fields.amount').to(locale)}
              </span>
              <input
                type='number'
                step='0.05'
                value={amount}
                onChange={e => setAmount(Number(e.target.value) || 0)}
                className='border-mono-line bg-mono-bg text-mono-fg focus:border-mono-strawberry-light w-full rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
              />
            </label>

            <label className='space-y-1.5'>
              <span className='text-mono-comment block font-mono text-xs'>
                {translate('fields.date').to(locale)}
              </span>
              <input
                type='date'
                value={dateStr}
                onChange={e => setDateStr(e.target.value)}
                className='border-mono-line bg-mono-bg text-mono-fg focus:border-mono-strawberry-light w-full rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
              />
            </label>

            <label className='space-y-1.5'>
              <span className='text-mono-comment block font-mono text-xs'>
                {translate('fields.status').to(locale)}
              </span>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as OrderStatus)}
                className='border-mono-line bg-mono-bg text-mono-fg focus:border-mono-strawberry-light w-full cursor-pointer rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
              >
                {STATUSES.map(st => (
                  <option key={st} value={st} className='bg-mono-panel'>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <label className='space-y-1.5'>
              <span className='text-mono-comment block font-mono text-xs'>
                {translate('fields.names').to(locale)}
              </span>
              <input
                type='text'
                value={namesRaw}
                onChange={e => setNamesRaw(e.target.value)}
                className='border-mono-line bg-mono-bg text-mono-fg focus:border-mono-strawberry-light w-full rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
              />
            </label>
          </div>
        </Card>

        {/* Formatted Outputs Column */}
        <Card className='space-y-4'>
          <div className='flex items-center justify-between gap-2'>
            <h2 className='text-mono-fg font-mono text-sm font-bold tracking-wide uppercase'>
              {translate('outputsTitle').to(locale)}
            </h2>
            <Badge variant='active'>{demoLocale}</Badge>
          </div>

          <div className='space-y-3'>
            {outputs.map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.key}
                  className='border-mono-line bg-mono-bg/80 hover:border-mono-strawberry-light/50 rounded-sm border-2 p-3.5 shadow-[3px_3px_0_#191a15] transition-colors'
                >
                  <div className='mb-1.5 flex items-center justify-between gap-2'>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 font-mono text-xs font-semibold',
                        item.accent,
                      )}
                    >
                      <Icon className='h-3.5 w-3.5' />
                      {item.badge}
                    </span>
                    <code className='text-mono-comment font-mono text-[11px]'>
                      {item.key}
                    </code>
                  </div>
                  <p className='text-mono-fg font-sans text-sm font-semibold'>
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <KatanaDivider />

      {/* Recursive Container + Equivalent Code */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        <Card className='space-y-4'>
          <div className='space-y-1.5'>
            <h2 className='font-display text-mono-fg text-base font-bold tracking-wide'>
              {translate('fallbackTitle').to(locale)}
            </h2>
            <p className='text-mono-dim text-xs leading-relaxed'>
              {translate('fallbackSubtitle').to(locale)}
            </p>
          </div>

          <CodeBlock
            code={JSON.stringify(accountContainer, null, 2)}
            lang='json'
            title={`account (${demoLocale}).json`}
            copyLabel={copyLabel}
            copiedLabel={copiedLabel}
          />
        </Card>

        <Card className='space-y-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <h2 className='font-display text-mono-fg text-base font-bold tracking-wide'>
              {translate('codeTitle').to(locale)}
            </h2>

            <div className='border-mono-line bg-mono-bg flex rounded-sm border-2 p-0.5 font-mono text-xs'>
              <button
                type='button'
                onClick={() => setCallStyle('lazy')}
                className={cn(
                  'cursor-pointer rounded-xs px-2.5 py-1 transition-colors',
                  callStyle === 'lazy'
                    ? 'bg-mono-strawberry/25 text-mono-strawberry-light font-semibold'
                    : 'text-mono-comment hover:text-mono-fg',
                )}
              >
                {translate('lazyMode').to(locale)}
              </button>
              <button
                type='button'
                onClick={() => setCallStyle('direct')}
                className={cn(
                  'cursor-pointer rounded-xs px-2.5 py-1 transition-colors',
                  callStyle === 'direct'
                    ? 'bg-mono-strawberry/25 text-mono-strawberry-light font-semibold'
                    : 'text-mono-comment hover:text-mono-fg',
                )}
              >
                {translate('directMode').to(locale)}
              </button>
            </div>
          </div>

          <CodeBlock
            code={codePreview}
            lang='ts'
            title='usage.ts'
            copyLabel={copyLabel}
            copiedLabel={copiedLabel}
          />
        </Card>
      </div>
    </div>
  );
}
