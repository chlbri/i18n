import { createFileRoute } from '@tanstack/react-router';
import { memo, useMemo, useState } from 'react';

import { PlaygroundWorkbench } from '#/components/playground/PlaygroundWorkbench';
import {
  createTextInputService,
  useStartMachine,
} from '#/components/playground/textInput.service';
import { demoMachine, type DemoLocale } from '#/i18n/demo.i18n';
import { translate } from '#/i18n/playground.i18n';
import { translate as tShared } from '#/i18n/shared.i18n';
import { cn } from '#/lib/cn';
import { Card } from '#/ui/card';
import { CodeBlock } from '#/ui/CodeBlock';
import { KatanaDivider } from '#/ui/KatanaDivider';
import { Kicker } from '#/ui/Kicker';
import { useLocale } from '#/ui/locale';

export const Route = createFileRoute('/playground')({
  context: () => ({ textInputService: createTextInputService() }),
  component: PlaygroundPage,
});

const DEMO_NAME = 'Tanjiro';
const DEMO_COUNT = 3;
const DEMO_AMOUNT = 149.95;
const DEMO_STATUS = 'shipped' as const;
const DEMO_NAMES = ['Tanjiro', 'Nezuko', 'Zenitsu'];

const MemoCodeBlock = memo(CodeBlock);

function PlaygroundPage() {
  const service = Route.useRouteContext({ select: s => s.textInputService });
  useStartMachine(service);

  const { locale } = useLocale();
  const [demoLocale, setDemoLocale] = useState<DemoLocale>('en');
  const [callStyle, setCallStyle] = useState<'lazy' | 'direct'>('lazy');

  const accountContainer = useMemo(
    () =>
      demoMachine
        .translate('account', { greeting: { name: DEMO_NAME } })
        .to(demoLocale),
    [demoLocale],
  );

  const copyLabel = useMemo(() => tShared('code.copy').to(locale), [locale]);
  const copiedLabel = useMemo(() => tShared('code.copied').to(locale), [locale]);

  const codePreview = useMemo(
    () =>
      callStyle === 'lazy'
        ? `// Lazy API: bind key & args, pick locale when rendering
demoMachine.translate('greeting', { name: ${JSON.stringify(DEMO_NAME)} }).to('${demoLocale}');
demoMachine.translate('inbox', { count: ${DEMO_COUNT} }).to('${demoLocale}');
demoMachine.translate('invoice', { amount: ${DEMO_AMOUNT} }).to('${demoLocale}');
demoMachine.translate('orderStatus', { status: '${DEMO_STATUS}' }).to('${demoLocale}');
demoMachine.translate('collaborators', { names: ${JSON.stringify(DEMO_NAMES)} }).to('${demoLocale}');
demoMachine.translate('account', { greeting: { name: ${JSON.stringify(DEMO_NAME)} } }).to('${demoLocale}');`
        : `// Direct API: provide locale and payload in one call
demoMachine.translateWithLocale('${demoLocale}', {
  key: 'greeting',
  args: { name: ${JSON.stringify(DEMO_NAME)} },
});
demoMachine.translateWithLocale('${demoLocale}', {
  key: 'inbox',
  args: { count: ${DEMO_COUNT} },
});
demoMachine.translateWithLocale('${demoLocale}', {
  key: 'account',
  args: { greeting: { name: ${JSON.stringify(DEMO_NAME)} } },
});`,
    [callStyle, demoLocale],
  );

  return (
    <div className='max-w-8xl xl:max-w-9xl 2xl:max-w-10xl mx-auto w-full space-y-10 px-4 py-10 sm:px-8 sm:py-14'>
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

      {/* Interactive Partitioned TextInput Workbench driven by @bemedev/app */}
      <PlaygroundWorkbench
        service={service}
        locale={locale}
        onSyncDemoLocale={setDemoLocale}
      />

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

          <MemoCodeBlock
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

          <MemoCodeBlock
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
