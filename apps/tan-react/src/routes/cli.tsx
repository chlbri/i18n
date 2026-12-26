import { createFileRoute } from '@tanstack/react-router';
import { ArrowRight, Terminal } from 'lucide-react';
import { useState } from 'react';

import { translate } from '#/i18n/cli.i18n';
import { translate as tShared } from '#/i18n/shared.i18n';
import { cn } from '#/lib/cn';
import { Badge } from '#/ui/badge';
import { Card } from '#/ui/card';
import { CodeBlock } from '#/ui/CodeBlock';
import { KatanaDivider } from '#/ui/KatanaDivider';
import { Kicker } from '#/ui/Kicker';
import { useLocale } from '#/ui/locale';

export const Route = createFileRoute('/cli')({ component: CliStudioPage });

type PresetId = 'basic' | 'formatters' | 'nested' | 'light';

const PRESETS: Record<
  PresetId,
  { filename: string; source: string; generated: string }
> = {
  basic: {
    filename: 'src/i18n/accounts.i18n.ts',
    source: `import { create } from '@bemedev/i18n';

export const accounts = create(
  'accounts',
  dt => ({
    greetings: dt('Hello {name}!'),
    nested: {
      title: 'Accounts',
      count: dt('{count:number} items'),
    },
  }),
  'en',
);`,
    generated: `import type { _I18nMessage } from '@bemedev/i18n';

declare module '@bemedev/i18n' {
  interface Register {
    accounts: {
      paths: 'greetings' | 'nested' | 'nested.title' | 'nested.count';
      params: {
        greetings: { name: string };
        'nested.count': { count: number };
      };
      values: {
        greetings: string;
        nested: { title: string; count: string };
        'nested.title': string;
        'nested.count': string;
      };
      translation: Partial<{
        greetings: _I18nMessage;
        nested: Partial<{
          title: _I18nMessage;
          count: _I18nMessage;
        }>;
      }>;
    };
  }
}`,
  },
  formatters: {
    filename: 'src/i18n/orders.i18n.ts',
    source: `import { create } from '@bemedev/i18n';

export const orders = create(
  'orders',
  dt => ({
    summary: dt('{count:plural} due on {due:date}', {
      plural: { count: { one: '1 order', other: '{?} orders' } },
      date: { due: { dateStyle: 'medium' } },
    }),
    status: dt('State: {state:enum}', {
      enum: { state: { open: 'Open', closed: 'Closed' } },
    }),
    owners: dt('Owners: {people:list}', {
      list: { people: { style: 'short' } },
    }),
  }),
  'en',
);`,
    generated: `import type { _I18nMessage } from '@bemedev/i18n';

declare module '@bemedev/i18n' {
  interface Register {
    orders: {
      paths: 'summary' | 'status' | 'owners';
      params: {
        summary: { count: number; due: Date };
        status: { state: 'open' | 'closed' };
        owners: { people: string[] };
      };
      values: {
        summary: string;
        status: string;
        owners: string;
      };
      translation: Partial<{
        summary: _I18nMessage;
        status: _I18nMessage;
        owners: _I18nMessage;
      }>;
    };
  }
}`,
  },
  nested: {
    filename: 'src/i18n/workspace.i18n.ts',
    source: `import { create } from '@bemedev/i18n';

export const workspace = create(
  'workspace',
  {
    plan: {
      name: 'Pro',
      seats: 10,
      active: true,
      features: ['Typed keys', 'Partial fallback'],
    },
  },
  'en',
);`,
    generated: `import type { _I18nMessage } from '@bemedev/i18n';

declare module '@bemedev/i18n' {
  interface Register {
    workspace: {
      paths:
        | 'plan'
        | 'plan.name'
        | 'plan.seats'
        | 'plan.active'
        | 'plan.features'
        | 'plan.features.[0]'
        | 'plan.features.[1]';
      params: {};
      values: {
        plan: {
          name: string;
          seats: number;
          active: boolean;
          features: [string, string];
        };
        'plan.name': string;
        'plan.seats': number;
        'plan.active': boolean;
        'plan.features': [string, string];
        'plan.features.[0]': string;
        'plan.features.[1]': string;
      };
      translation: Partial<{
        plan: Partial<{
          name: _I18nMessage;
          seats: number;
          active: boolean;
          features: (_I18nMessage | undefined)[];
        }>;
      }>;
    };
  }
}`,
  },
  light: {
    filename: 'src/i18n/quiz.i18n.ts + quiz.fr.ts',
    source: `// 1. Base machine (discovered by i18n-cli)
import { create, type DefineTransition_F, type I18n } from '@bemedev/i18n';

const config = (dt: DefineTransition_F) => ({
  title: 'Type-safe Quiz',
  progress: dt('Question {n:number} of {total:number}'),
});

export type QuizMachine = I18n<ReturnType<typeof config>, ['en']>;
export const machine = create('quiz', config, 'en');

// 2. Type-only locale file (ignored by CLI, zero runtime coupling)
import { translation } from '@bemedev/i18n';
import type { QuizMachine } from './quiz.i18n';

export const fr = translation.fromMachine<QuizMachine>(
  dt => ({
    title: 'Quiz typé',
    progress: dt('Question {n:number} sur {total:number}'),
  }),
  'fr-FR',
);`,
    generated: `// Only create('quiz', ...) is scanned; translation.fromMachine is ignored.
import type { _I18nMessage } from '@bemedev/i18n';

declare module '@bemedev/i18n' {
  interface Register {
    quiz: {
      paths: 'title' | 'progress';
      params: {
        progress: { n: number; total: number };
      };
      values: {
        title: string;
        progress: string;
      };
      translation: Partial<{
        title: _I18nMessage;
        progress: _I18nMessage;
      }>;
    };
  }
}`,
  },
};

function CliStudioPage() {
  const { locale } = useLocale();
  const [preset, setPreset] = useState<PresetId>('basic');
  const [command, setCommand] = useState<'generate' | 'watch'>('generate');
  const [cwd, setCwd] = useState('src');
  const [glob, setGlob] = useState('**/*.i18n.ts');
  const [excludes, setExcludes] = useState('');
  const [dryRun, setDryRun] = useState(false);

  const presetLabels = translate('presets').to(locale);
  const copyLabel = tShared('code.copy').to(locale);
  const copiedLabel = tShared('code.copied').to(locale);
  const headers = translate('tableHeaders').to(locale);
  const rows = translate('rows').to(locale);

  const cliParts = ['pnpm exec i18n-cli', command];
  if (cwd.trim() && cwd.trim() !== '.') cliParts.push(`--cwd ${cwd.trim()}`);
  if (glob.trim() && glob.trim() !== '**/*.i18n.ts') {
    cliParts.push(`--glob "${glob.trim()}"`);
  }
  if (excludes.trim()) cliParts.push(`--excludes "${excludes.trim()}"`);
  if (dryRun) cliParts.push('--dry-run');
  const builtCommand = cliParts.join(' ');

  const simulatedOutput =
    command === 'generate'
      ? dryRun
        ? `[i18n-cli] Dry run — 5 machine(s) discovered in ${cwd || '.'}\n// declare module '@bemedev/i18n' { interface Register { ... } }`
        : `[i18n-cli] Written: i18n.gen.ts (5 machine(s))`
      : `[i18n-cli] Written: i18n.gen.ts (5 machine(s))\n\n[i18n-cli] Watching for changes in ${cwd || '.'}...\nPress Ctrl+C to stop.\n\n[i18n-cli] Change detected: i18n/home.i18n.ts\n[i18n-cli] Written: i18n.gen.ts (5 machine(s))`;

  const activePreset = PRESETS[preset];

  const referenceRows = [
    { flag: 'i18n-cli generate', alias: '—', def: '—', desc: rows.generate },
    { flag: 'i18n-cli watch', alias: 'dev', def: '—', desc: rows.watch },
    { flag: '--cwd', alias: '-c', def: 'process.cwd()', desc: rows.cwd },
    { flag: '--glob', alias: '-g', def: '**/*.i18n.ts', desc: rows.glob },
    { flag: '--excludes', alias: '-e', def: '[]', desc: rows.excludes },
    { flag: '--dry-run', alias: '-d', def: 'false', desc: rows.dryRun },
  ];

  return (
    <div className='mx-auto w-full max-w-7xl space-y-12 px-4 py-10 sm:px-8 sm:py-14'>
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

      {/* Source -> Generated Registry Comparator */}
      <section className='space-y-5'>
        <div className='flex flex-wrap items-end justify-between gap-4'>
          <div className='space-y-1.5'>
            <h2 className='font-display text-mono-fg flex items-center gap-2 text-xl font-bold'>
              {translate('inspectorTitle').to(locale)}
            </h2>
            <p className='text-mono-dim text-sm'>
              {translate('inspectorSubtitle').to(locale)}
            </p>
          </div>

          <div className='flex flex-wrap gap-2'>
            {(Object.keys(PRESETS) as PresetId[]).map(id => (
              <button
                key={id}
                type='button'
                onClick={() => setPreset(id)}
                className={cn(
                  'cursor-pointer rounded-sm border-2 px-3.5 py-1.5 font-mono text-xs font-semibold shadow-[2px_2px_0_#191a15] transition-colors',
                  preset === id
                    ? 'border-mono-strawberry-light bg-mono-strawberry/25 text-mono-fg'
                    : 'border-mono-line bg-mono-panel text-mono-dim hover:border-mono-strawberry-light/50 hover:text-mono-fg',
                )}
              >
                {presetLabels[id]}
              </button>
            ))}
          </div>
        </div>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
          <div className='min-w-0 space-y-2'>
            <div className='flex items-center justify-between'>
              <Badge variant='default'>{translate('sourcePane').to(locale)}</Badge>
              <span className='text-mono-comment font-mono text-xs'>
                {activePreset.filename}
              </span>
            </div>
            <CodeBlock
              code={activePreset.source}
              lang='ts'
              title={activePreset.filename}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          </div>

          <div className='min-w-0 space-y-2'>
            <div className='flex items-center justify-between'>
              <Badge variant='blue'>{translate('outputPane').to(locale)}</Badge>
              <span className='text-mono-comment inline-flex items-center gap-1 font-mono text-xs'>
                ts-morph <ArrowRight className='h-3 w-3' /> Register
              </span>
            </div>
            <CodeBlock
              code={activePreset.generated}
              lang='ts'
              title='src/i18n.gen.ts'
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          </div>
        </div>
      </section>

      <KatanaDivider />

      {/* Interactive Command Builder */}
      <section className='space-y-5'>
        <div className='space-y-1.5'>
          <h2 className='font-display text-mono-fg flex items-center gap-2 text-xl font-bold'>
            <Terminal className='text-mono-strawberry-light h-5 w-5' />
            {translate('builderTitle').to(locale)}
          </h2>
          <p className='text-mono-dim text-sm'>
            {translate('builderSubtitle').to(locale)}
          </p>
        </div>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]'>
          <Card className='bg-seigaiha space-y-5'>
            <div className='space-y-2'>
              <span className='text-mono-comment block font-mono text-xs font-semibold uppercase'>
                {translate('commandLabel').to(locale)}
              </span>
              <div className='flex gap-2'>
                {(['generate', 'watch'] as const).map(cmd => (
                  <button
                    key={cmd}
                    type='button'
                    onClick={() => setCommand(cmd)}
                    className={cn(
                      'cursor-pointer rounded-sm border-2 px-4 py-2 font-mono text-xs font-bold shadow-[2px_2px_0_#191a15] transition-colors',
                      command === cmd
                        ? 'border-mono-strawberry-light bg-mono-strawberry/25 text-mono-fg'
                        : 'border-mono-line bg-mono-bg text-mono-dim hover:border-mono-strawberry-light/50',
                    )}
                  >
                    {cmd}
                    {cmd === 'watch' ? (
                      <span className='text-mono-comment ml-1.5 font-normal'>
                        (dev)
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>

            <div className='space-y-3.5'>
              <label className='block space-y-1.5'>
                <span className='text-mono-comment block font-mono text-xs'>
                  {translate('cwdLabel').to(locale)}
                </span>
                <input
                  type='text'
                  value={cwd}
                  onChange={e => setCwd(e.target.value)}
                  className='border-mono-line bg-mono-bg text-mono-fg focus:border-mono-strawberry-light w-full rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
                />
              </label>

              <label className='block space-y-1.5'>
                <span className='text-mono-comment block font-mono text-xs'>
                  {translate('globLabel').to(locale)}
                </span>
                <input
                  type='text'
                  value={glob}
                  onChange={e => setGlob(e.target.value)}
                  className='border-mono-line bg-mono-bg text-mono-fg focus:border-mono-strawberry-light w-full rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
                />
              </label>

              <label className='block space-y-1.5'>
                <span className='text-mono-comment block font-mono text-xs'>
                  {translate('excludesLabel').to(locale)}
                </span>
                <input
                  type='text'
                  placeholder='**/fixtures/**'
                  value={excludes}
                  onChange={e => setExcludes(e.target.value)}
                  className='border-mono-line bg-mono-bg text-mono-fg placeholder:text-mono-comment/60 focus:border-mono-strawberry-light w-full rounded-sm border-2 px-3 py-2 font-mono text-sm transition-colors outline-none'
                />
              </label>

              <label className='border-mono-line bg-mono-bg/80 flex cursor-pointer items-center gap-3 rounded-sm border-2 px-3.5 py-2.5'>
                <input
                  type='checkbox'
                  checked={dryRun}
                  onChange={e => setDryRun(e.target.checked)}
                  className='accent-mono-strawberry h-4 w-4 cursor-pointer'
                />
                <span className='text-mono-dim font-mono text-xs'>
                  <span className='text-mono-orange font-semibold'>--dry-run</span> —{' '}
                  {translate('dryRunDesc').to(locale)}
                </span>
              </label>
            </div>
          </Card>

          <div className='min-w-0 space-y-4'>
            <CodeBlock
              code={builtCommand}
              lang='bash'
              title='package.json script'
              lineNumbers={false}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
            <CodeBlock
              code={simulatedOutput}
              lang='text'
              title={translate('terminalTitle').to(locale)}
              lineNumbers={false}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          </div>
        </div>
      </section>

      {/* Reference Table */}
      <section className='space-y-4'>
        <h2 className='font-display text-mono-fg text-xl font-bold'>
          {translate('referenceTitle').to(locale)}
        </h2>

        <div className='border-mono-line bg-mono-panel/85 overflow-x-auto rounded-md border-2 shadow-[5px_5px_0_#191a15]'>
          <table className='w-full border-collapse text-left text-sm'>
            <thead className='border-mono-line bg-mono-bg border-b-2 font-mono text-xs uppercase'>
              <tr>
                <th className='text-mono-strawberry-light px-4 py-3'>
                  {headers.flag}
                </th>
                <th className='text-mono-comment px-4 py-3'>{headers.short}</th>
                <th className='text-mono-comment px-4 py-3'>{headers.defaultVal}</th>
                <th className='text-mono-comment px-4 py-3'>
                  {headers.description}
                </th>
              </tr>
            </thead>
            <tbody className='divide-mono-line/70 divide-y'>
              {referenceRows.map(row => (
                <tr
                  key={row.flag}
                  className='hover:bg-mono-raise/40 transition-colors'
                >
                  <td className='text-mono-fg px-4 py-3 font-mono text-xs font-semibold'>
                    {row.flag}
                  </td>
                  <td className='text-mono-orange px-4 py-3 font-mono text-xs'>
                    {row.alias}
                  </td>
                  <td className='text-mono-cyan px-4 py-3 font-mono text-xs'>
                    {row.def}
                  </td>
                  <td className='text-mono-dim px-4 py-3 text-sm'>{row.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
