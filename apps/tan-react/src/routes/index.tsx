import { Link, createFileRoute } from '@tanstack/react-router';
import { cn } from 'cn';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileCode2,
  GitMerge,
  Globe2,
  Layers,
  Play,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { useState } from 'react';

import { ArchitectureDiagram } from '#/components/home/ArchitectureDiagram';
import { HeroVisual } from '#/components/home/HeroVisual';
import { translate as tCli } from '#/i18n/cli.i18n';
import { translate } from '#/i18n/home.i18n';
import { translate as tShared } from '#/i18n/shared.i18n';
import { Badge } from '#/ui/badge';
import { Card } from '#/ui/card';
import { CodeBlock } from '#/ui/CodeBlock';
import { InstallTabs } from '#/ui/InstallTabs';
import { KatanaDivider } from '#/ui/KatanaDivider';
import { Kicker } from '#/ui/Kicker';
import { useLocale } from '#/ui/locale';

export const Route = createFileRoute('/')({ component: HomePage });

const QUICK_START_CODE = `// src/i18n/accounts.i18n.ts
import { create } from '@bemedev/i18n';

export const accounts = create(
  'accounts',
  dt => ({
    greeting: dt('Hello {name}!'),
    inbox: dt('You have {count:plural}.', {
      plural: { count: { one: '1 message', other: '{?} messages' } },
    }),
    invoice: dt('Total: {amount:number}', {
      number: { amount: { style: 'currency', currency: 'USD' } },
    }),
  }),
  'en',
).provideTranslation('fr-FR', dt => ({
  greeting: dt('Bonjour {name} !'),
  inbox: dt('Vous avez {count:plural}.', {
    plural: { count: { one: '1 message', other: '{?} messages' } },
  }),
}));

// Run once (or in watch mode): pnpm exec i18n-cli generate --cwd src
accounts.translate('inbox', { count: 3 }).to('fr-FR');
// => "Vous avez 3 messages."`;

const STEP_ICONS = [FileCode2, Terminal, Layers, Sparkles] as const;
const STEP_ACCENTS = [
  'text-mono-strawberry-light border-mono-strawberry-light/50',
  'text-mono-cyan border-mono-cyan/50',
  'text-mono-green border-mono-green/50',
  'text-mono-purple border-mono-purple/50',
] as const;

const LINK_CLASS =
  'text-mono-strawberry-light font-semibold underline decoration-mono-strawberry-light/50 decoration-2 underline-offset-4 transition-colors hover:text-mono-strawberry-soft';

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

function HomePage() {
  const { locale } = useLocale();
  const steps = translate('quickStart.steps').to(locale);
  const features = translate('features.items').to(locale);
  const runtimeHighlights = translate('libraries.runtime.highlights').to(locale);
  const cliHighlights = translate('libraries.cli.highlights').to(locale);
  const copyLabel = tShared('code.copy').to(locale);
  const copiedLabel = tShared('code.copied').to(locale);

  return (
    <div className='relative px-4 py-10 sm:px-8 sm:py-14'>
      {/* Ambient parallax Monokai + strawberry Hinokami glows */}
      <div
        aria-hidden='true'
        className='parallax-scene pointer-events-none absolute inset-0 overflow-clip'
      >
        <div className='parallax-deep bg-mono-strawberry/12 absolute top-1/4 -right-32 size-96 rounded-full blur-3xl' />
        <div className='parallax-medium bg-mono-cyan/8 absolute top-1/2 -left-40 size-80 rounded-full blur-3xl' />
        <div className='parallax-deep bg-mono-strawberry-light/10 absolute top-2/3 -right-28 size-96 rounded-full blur-3xl' />
        <div className='parallax-medium bg-mono-green/7 absolute bottom-10 left-1/4 size-80 rounded-full blur-3xl' />
      </div>

      <div className='relative mx-auto max-w-7xl space-y-20 sm:space-y-24'>
        {/* Hero — Demon Slayer Manga Cover Spread */}
        <section className='parallax-scene border-mono-strawberry-light/50 bg-mono-panel/95 relative overflow-hidden rounded-md border-2 p-8 shadow-[8px_8px_0_#191a15] sm:p-10 lg:p-12'>
          {/* Ichimatsu haori corner backdrop & halftone */}
          <div
            aria-hidden='true'
            className='bg-ichimatsu pointer-events-none absolute inset-0 opacity-75'
          />
          <div
            aria-hidden='true'
            className='from-mono-bg/95 via-mono-panel/85 to-mono-bg/75 pointer-events-none absolute inset-0 bg-linear-to-r'
          />
          <div
            aria-hidden='true'
            className='parallax-medium bg-mono-strawberry/18 absolute top-0 right-0 -mt-20 -mr-20 h-80 w-80 rounded-full blur-3xl'
          />

          {/* Vertical decorative manga chapter spine */}
          <div
            aria-hidden='true'
            className='text-mono-strawberry-light/30 pointer-events-none absolute top-6 right-5 hidden font-mono text-xs font-bold tracking-[0.35em] uppercase select-none [writing-mode:vertical-rl] xl:block'
          >
            BEMEDEV · I18N · FORM I
          </div>

          <div className='relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12'>
            <div className='rise-in space-y-7'>
              <div className='flex flex-wrap items-center gap-2'>
                <Badge variant='default'>
                  <Cpu className='h-3.5 w-3.5' />{' '}
                  {translate('hero.zeroDeps').to(locale)}
                </Badge>
                <Badge variant='blue'>
                  {translate('hero.tinyBundle').to(locale)}
                </Badge>
                <Badge variant='purple'>
                  {translate('hero.hermesReady').to(locale)}
                </Badge>
                <Badge variant='active'>MIT</Badge>
              </div>

              <h1 className='font-display max-w-xl text-4xl leading-[1.15] font-extrabold tracking-tight sm:text-5xl xl:text-[3.5rem]'>
                <span className='text-mono-fg'>
                  {translate('hero.titleLead').to(locale)}
                </span>
                <span className='text-mono-strawberry-light'>
                  {translate('hero.titleAccent1').to(locale)}
                </span>
                <span className='text-mono-fg'>
                  {translate('hero.titleJoin').to(locale)}
                </span>
                <span className='text-mono-strawberry-soft decoration-mono-strawberry/70 underline decoration-4 underline-offset-8'>
                  {translate('hero.titleAccent2').to(locale)}
                </span>
                <span className='text-mono-fg'>
                  {translate('hero.titleTail').to(locale)}
                </span>
              </h1>

              <p className='text-mono-dim max-w-xl font-sans text-base leading-relaxed'>
                {translate('hero.descriptionLead').to(locale)}
                <code className='border-mono-strawberry-light/40 bg-mono-bg text-mono-strawberry-light rounded-xs border px-1.5 py-0.5 font-mono text-sm font-semibold'>
                  @bemedev/i18n*
                </code>
                {translate('hero.descriptionBody').to(locale)}
                <em className='text-mono-fg font-semibold not-italic'>
                  {translate('hero.descriptionStrong1').to(locale)}
                </em>
                {translate('hero.descriptionMiddle').to(locale)}
                <em className='text-mono-fg font-semibold not-italic'>
                  {translate('hero.descriptionStrong2').to(locale)}
                </em>
                {translate('hero.descriptionTail').to(locale)}
              </p>

              <div className='flex flex-wrap items-center gap-3.5'>
                <Link
                  to='/playground'
                  className='border-mono-strawberry-soft/70 from-mono-strawberry to-mono-strawberry-light text-mono-fg inline-flex min-h-12 items-center gap-2 rounded-sm border-2 bg-linear-to-r px-6 text-base font-bold shadow-[4px_4px_0_#191a15] transition-all hover:translate-x-px hover:translate-y-px hover:brightness-110'
                >
                  <Play className='h-4 w-4 fill-current' />
                  {translate('hero.primaryCta').to(locale)}
                  <ArrowRight className='h-4 w-4' />
                </Link>

                <Link
                  to='/'
                  hash='cli'
                  className='border-mono-line bg-mono-bg text-mono-fg hover:border-mono-strawberry-light hover:bg-mono-raise inline-flex min-h-12 items-center gap-2 rounded-sm border-2 px-5 text-base font-semibold shadow-[4px_4px_0_#191a15] transition-all hover:translate-x-px hover:translate-y-px'
                >
                  <Terminal className='text-mono-strawberry-light h-4 w-4' />
                  {translate('hero.secondaryCta').to(locale)}
                </Link>
              </div>

              <p className='text-mono-comment border-mono-line border-t-2 border-dashed pt-5 font-mono text-xs leading-relaxed'>
                <span className='text-mono-strawberry-light font-semibold'>
                  @bemedev/i18n
                </span>{' '}
                <span>v1.3.0</span> ·{' '}
                <span className='text-mono-cyan font-semibold'>
                  @bemedev/i18n-cli
                </span>{' '}
                <span>v1.3.0</span>
              </p>
            </div>

            <div className='rise-in relative' style={{ animationDelay: '140ms' }}>
              <div className='parallax-soft border-mono-line bg-mono-bg/85 rounded-md border-2 p-3 shadow-[6px_6px_0_#191a15] sm:p-4'>
                <HeroVisual ariaLabel={translate('hero.visualAria').to(locale)} />
              </div>
            </div>
          </div>
        </section>

        <KatanaDivider />

        {/* Quick Start */}
        <section id='quickstart' className='scroll-mt-24 space-y-10'>
          <div className='reveal-fade space-y-3'>
            <Kicker stamp='I'>{translate('quickStart.kicker').to(locale)}</Kicker>
            <h2 className='font-display text-mono-fg text-2xl font-bold tracking-tight sm:text-3xl'>
              {translate('quickStart.title').to(locale)}
            </h2>
          </div>

          <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
            <div className='reveal space-y-3'>
              <p className='text-mono-dim text-sm italic'>
                {translate('quickStart.installRuntime').to(locale)}
              </p>
              <InstallTabs packages={['@bemedev/i18n']} />
            </div>
            <div className='reveal space-y-3'>
              <p className='text-mono-dim text-sm italic'>
                {translate('quickStart.installCli').to(locale)}
              </p>
              <InstallTabs packages={['@bemedev/i18n-cli']} dev />
            </div>
          </div>

          <ol
            role='list'
            className='grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4'
          >
            {steps.map((step, i) => {
              const Icon = STEP_ICONS[i % STEP_ICONS.length];
              return (
                <li
                  key={i}
                  className='reveal manga-panel flex flex-col gap-4 rounded-md p-5'
                >
                  <div className='flex items-start justify-between gap-3'>
                    <span
                      className={cn(
                        'bg-mono-bg flex size-11 items-center justify-center rounded-sm border-2 shadow-[2px_2px_0_#191a15]',
                        STEP_ACCENTS[i % STEP_ACCENTS.length],
                      )}
                    >
                      <Icon className='h-5 w-5' />
                    </span>
                    <span className='hanko-seal size-7 font-mono text-xs font-bold'>
                      0{i + 1}
                    </span>
                  </div>
                  <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                    {step}
                  </p>
                </li>
              );
            })}
          </ol>

          <div className='reveal min-w-0 space-y-4'>
            <CodeBlock
              code={QUICK_START_CODE}
              title='src/i18n/accounts.i18n.ts'
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
            <div className='border-mono-strawberry-light/40 bg-mono-panel/85 text-mono-comment rounded-sm border-l-4 px-4 py-3 font-mono text-xs leading-relaxed shadow-[3px_3px_0_#191a15]'>
              <span className='text-mono-strawberry-light font-bold'>TIP:</span>{' '}
              {translate('quickStart.visualNote').to(locale)}
            </div>
          </div>

          <p className='text-mono-comment reveal-fade font-sans text-sm leading-relaxed'>
            {translate('quickStart.footerLead').to(locale)}
            <Link to='/playground' className={LINK_CLASS}>
              {translate('quickStart.footerLink').to(locale)}
            </Link>
            {translate('quickStart.footerTail').to(locale)}
            <Link to='/' hash='cli' className={LINK_CLASS}>
              {translate('quickStart.footerCliLink').to(locale)}
            </Link>
            {translate('quickStart.footerEnd').to(locale)}
          </p>
        </section>

        <KatanaDivider />

        {/* Philosophy / 3 Pillars */}
        <section id='features' className='scroll-mt-24 space-y-10'>
          <div className='reveal-fade space-y-3'>
            <Kicker stamp='II'>{translate('features.kicker').to(locale)}</Kicker>
            <h2 className='font-display text-mono-fg text-2xl font-bold tracking-tight sm:text-3xl'>
              {translate('features.title').to(locale)}
            </h2>
          </div>

          <div className='grid w-full grid-cols-1 gap-6 md:grid-cols-3'>
            <Card className='reveal overflow-hidden p-0'>
              <div className='bg-halftone border-mono-line bg-mono-bg/85 border-b-2 p-5'>
                <div className='flex flex-wrap gap-2 font-mono text-xs'>
                  <span className='border-mono-strawberry-light/50 bg-mono-strawberry/20 text-mono-strawberry-light rounded-xs border px-2 py-1'>
                    {'{count:plural}'}
                  </span>
                  <span className='border-mono-cyan/50 bg-mono-cyan/12 text-mono-cyan rounded-xs border px-2 py-1'>
                    {'{price:number}'}
                  </span>
                  <span className='border-mono-green/50 bg-mono-green/12 text-mono-green rounded-xs border px-2 py-1'>
                    {'{date:date}'}
                  </span>
                  <span className='border-mono-purple/50 bg-mono-purple/12 text-mono-purple rounded-xs border px-2 py-1'>
                    {'{items:list}'}
                  </span>
                  <span className='border-mono-yellow/50 bg-mono-yellow/12 text-mono-yellow rounded-xs border px-2 py-1'>
                    {'{status:enum}'}
                  </span>
                </div>
              </div>
              <div className='space-y-3 p-6'>
                <h3 className='font-display text-mono-strawberry-light flex items-center gap-2 text-lg font-bold'>
                  <Sparkles className='h-4 w-4' />
                  {features.formatters.title}
                </h3>
                <p className='text-mono-fg font-sans text-sm font-semibold'>
                  {features.formatters.lead}
                </p>
                <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                  {features.formatters.body}
                </p>
              </div>
            </Card>

            <Card className='reveal overflow-hidden p-0'>
              <div className='bg-ichimatsu border-mono-line bg-mono-bg/85 border-b-2 p-5 font-mono text-xs'>
                <div className='flex items-center gap-2'>
                  <span className='border-mono-strawberry-light/60 bg-mono-strawberry/20 text-mono-strawberry-light rounded-xs border px-2.5 py-1 font-bold'>
                    en-US
                  </span>
                  <span className='text-mono-comment'>→</span>
                  <span className='border-mono-green/60 bg-mono-green/15 text-mono-green rounded-xs border px-2.5 py-1 font-bold'>
                    en
                  </span>
                </div>
                <p className='text-mono-comment mt-3 text-[11px]'>
                  nested.tags.[0] · number · boolean
                </p>
              </div>
              <div className='space-y-3 p-6'>
                <h3 className='font-display text-mono-green flex items-center gap-2 text-lg font-bold'>
                  <GitMerge className='h-4 w-4' />
                  {features.fallbacks.title}
                </h3>
                <p className='text-mono-fg font-sans text-sm font-semibold'>
                  {features.fallbacks.lead}
                </p>
                <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                  {features.fallbacks.body}
                </p>
              </div>
            </Card>

            <Card className='reveal overflow-hidden p-0'>
              <div className='bg-seigaiha border-mono-line bg-mono-bg/85 border-b-2 p-5 font-mono text-xs'>
                <div className='text-mono-comment'>$ i18n-cli generate</div>
                <div className='text-mono-cyan mt-2 font-semibold'>
                  Written: <span className='text-mono-fg'>i18n.gen.ts</span>
                </div>
              </div>
              <div className='space-y-3 p-6'>
                <h3 className='font-display text-mono-cyan flex items-center gap-2 text-lg font-bold'>
                  <Zap className='h-4 w-4' />
                  {features.registry.title}
                </h3>
                <p className='text-mono-fg font-sans text-sm font-semibold'>
                  {features.registry.lead}
                </p>
                <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                  {features.registry.body}
                </p>
              </div>
            </Card>
          </div>
        </section>

        <KatanaDivider />

        {/* The Two Libraries */}
        <section id='libraries' className='scroll-mt-24 space-y-10'>
          <div className='reveal-fade flex flex-wrap items-end justify-between gap-4'>
            <div className='space-y-3'>
              <Kicker stamp='III'>{translate('libraries.kicker').to(locale)}</Kicker>
              <h2 className='font-display text-mono-fg text-2xl font-bold tracking-tight sm:text-3xl'>
                {translate('libraries.title').to(locale)}
              </h2>
            </div>

            <div className='flex flex-wrap gap-2'>
              <Badge variant='default'>@bemedev/i18n</Badge>
              <Badge variant='blue'>@bemedev/i18n-cli</Badge>
            </div>
          </div>

          <div className='parallax-scene reveal-scale border-mono-line bg-mono-panel/90 relative overflow-hidden rounded-md border-2 p-4 shadow-[6px_6px_0_#191a15] sm:p-6'>
            <div className='bg-halftone pointer-events-none absolute inset-0 opacity-40' />
            <div className='relative overflow-x-auto pb-1'>
              <div className='min-w-160 lg:min-w-0'>
                <ArchitectureDiagram
                  ariaLabel={translate('libraries.diagramAria').to(locale)}
                />
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
            {/* @bemedev/i18n card — Nezuko Asanoha strawberry accent */}
            <Card className='reveal bg-asanoha border-mono-strawberry-light/55 flex flex-col justify-between gap-6'>
              <div className='space-y-4'>
                <div className='flex items-center justify-between gap-3'>
                  <span className='text-mono-strawberry-light font-mono text-lg font-bold'>
                    @bemedev/i18n
                  </span>
                  <Badge variant='default'>
                    {translate('libraries.runtime.badge').to(locale)}
                  </Badge>
                </div>
                <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                  {translate('libraries.runtime.tagline').to(locale)}
                </p>
                <ul className='space-y-2.5 text-sm'>
                  {runtimeHighlights.map((item, idx) => (
                    <li key={idx} className='text-mono-fg flex items-start gap-2.5'>
                      <CheckCircle2 className='text-mono-strawberry-light mt-0.5 h-4 w-4 shrink-0' />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Link
                  to='/playground'
                  className='border-mono-strawberry-soft/70 from-mono-strawberry to-mono-strawberry-light text-mono-fg inline-flex items-center gap-2 rounded-sm border-2 bg-linear-to-r px-4 py-2 text-sm font-bold shadow-[3px_3px_0_#191a15] transition hover:brightness-110'
                >
                  {translate('libraries.runtime.cta').to(locale)}
                  <ArrowRight className='h-4 w-4' />
                </Link>
              </div>
            </Card>

            {/* @bemedev/i18n-cli card — Water Breathing Seigaiha cyan accent */}
            <Card className='reveal bg-seigaiha border-mono-cyan/50 flex flex-col justify-between gap-6'>
              <div className='space-y-4'>
                <div className='flex items-center justify-between gap-3'>
                  <span className='text-mono-cyan font-mono text-lg font-bold'>
                    @bemedev/i18n-cli
                  </span>
                  <Badge variant='blue'>
                    {translate('libraries.cli.badge').to(locale)}
                  </Badge>
                </div>
                <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                  {translate('libraries.cli.tagline').to(locale)}
                </p>
                <ul className='space-y-2.5 text-sm'>
                  {cliHighlights.map((item, idx) => (
                    <li key={idx} className='text-mono-fg flex items-start gap-2.5'>
                      <CheckCircle2 className='text-mono-cyan mt-0.5 h-4 w-4 shrink-0' />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Link
                  to='/'
                  hash='cli'
                  className='border-mono-cyan/60 bg-mono-cyan/15 text-mono-cyan hover:bg-mono-cyan/25 inline-flex items-center gap-2 rounded-sm border-2 px-4 py-2 text-sm font-bold shadow-[3px_3px_0_#191a15] transition'
                >
                  {translate('libraries.cli.cta').to(locale)}
                  <ArrowRight className='h-4 w-4' />
                </Link>
              </div>
            </Card>
          </div>
        </section>

        <KatanaDivider />

        <CliStudioSection />

        {/* Live Dogfood Banner — Manga Splash Panel */}
        <section className='reveal border-mono-strawberry-light/65 bg-mono-panel relative overflow-hidden rounded-md border-2 p-8 shadow-[8px_8px_0_#191a15] sm:p-10'>
          <div
            aria-hidden='true'
            className='bg-ichimatsu pointer-events-none absolute inset-0 opacity-80'
          />
          <div
            aria-hidden='true'
            className='from-mono-strawberry/25 via-mono-panel/90 to-mono-bg/95 pointer-events-none absolute inset-0 bg-linear-to-r'
          />
          <div className='relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center'>
            <div className='max-w-2xl space-y-3'>
              <Kicker stamp='V'>
                <span className='inline-flex items-center gap-1.5'>
                  <Globe2 className='h-3.5 w-3.5' />
                  {translate('liveBanner.kicker').to(locale)}
                </span>
              </Kicker>
              <h2 className='font-display text-mono-fg text-2xl font-bold tracking-tight sm:text-3xl'>
                {translate('liveBanner.title').to(locale)}
              </h2>
              <p className='text-mono-dim text-sm leading-relaxed sm:text-base'>
                {translate('liveBanner.body').to(locale)}
              </p>
            </div>

            <div className='flex flex-wrap gap-3'>
              <Link
                to='/playground'
                className='border-mono-strawberry-soft/70 from-mono-strawberry to-mono-strawberry-light text-mono-fg inline-flex min-h-11 items-center gap-2 rounded-sm border-2 bg-linear-to-r px-5 text-sm font-bold shadow-[4px_4px_0_#191a15] transition hover:brightness-110'
              >
                {translate('liveBanner.ctaPlayground').to(locale)}
                <ArrowRight className='h-4 w-4' />
              </Link>
              <Link
                to='/'
                hash='cli'
                className='border-mono-line bg-mono-bg text-mono-fg hover:border-mono-strawberry-light inline-flex min-h-11 items-center gap-2 rounded-sm border-2 px-5 text-sm font-semibold shadow-[4px_4px_0_#191a15] transition'
              >
                {translate('liveBanner.ctaCli').to(locale)}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function CliStudioSection() {
  const { locale } = useLocale();
  const [preset, setPreset] = useState<PresetId>('basic');
  const [command, setCommand] = useState<'generate' | 'watch'>('generate');
  const [cwd, setCwd] = useState('src');
  const [glob, setGlob] = useState('**/*.i18n.ts');
  const [excludes, setExcludes] = useState('');
  const [dryRun, setDryRun] = useState(false);

  const presetLabels = tCli('presets').to(locale);
  const copyLabel = tShared('code.copy').to(locale);
  const copiedLabel = tShared('code.copied').to(locale);
  const headers = tCli('tableHeaders').to(locale);
  const rows = tCli('rows').to(locale);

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
    <section id='cli' className='scroll-mt-24 space-y-10'>
      <div className='reveal-fade space-y-3'>
        <Kicker stamp='IV'>{tCli('kicker').to(locale)}</Kicker>
        <h2 className='font-display text-mono-fg text-2xl font-bold tracking-tight sm:text-3xl'>
          {tCli('title').to(locale)}
        </h2>
        <p className='text-mono-dim max-w-3xl text-sm leading-relaxed sm:text-base'>
          {tCli('subtitle').to(locale)}
        </p>
      </div>

      {/* Source -> Generated Registry Comparator */}
      <div className='space-y-5'>
        <div className='flex flex-wrap items-end justify-between gap-4'>
          <div className='space-y-1.5'>
            <h3 className='font-display text-mono-fg flex items-center gap-2 text-xl font-bold'>
              {tCli('inspectorTitle').to(locale)}
            </h3>
            <p className='text-mono-dim text-sm'>
              {tCli('inspectorSubtitle').to(locale)}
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
              <Badge variant='default'>{tCli('sourcePane').to(locale)}</Badge>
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
              <Badge variant='blue'>{tCli('outputPane').to(locale)}</Badge>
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
      </div>

      <KatanaDivider />

      {/* Interactive Command Builder */}
      <div className='space-y-5'>
        <div className='space-y-1.5'>
          <h3 className='font-display text-mono-fg flex items-center gap-2 text-xl font-bold'>
            <Terminal className='text-mono-strawberry-light h-5 w-5' />
            {tCli('builderTitle').to(locale)}
          </h3>
          <p className='text-mono-dim text-sm'>
            {tCli('builderSubtitle').to(locale)}
          </p>
        </div>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]'>
          <Card className='bg-seigaiha space-y-5'>
            <div className='space-y-2'>
              <span className='text-mono-comment block font-mono text-xs font-semibold uppercase'>
                {tCli('commandLabel').to(locale)}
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
                  {tCli('cwdLabel').to(locale)}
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
                  {tCli('globLabel').to(locale)}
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
                  {tCli('excludesLabel').to(locale)}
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
                  {tCli('dryRunDesc').to(locale)}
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
              title={tCli('terminalTitle').to(locale)}
              lineNumbers={false}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          </div>
        </div>
      </div>

      {/* Reference Table */}
      <div className='space-y-4'>
        <h3 className='font-display text-mono-fg text-xl font-bold'>
          {tCli('referenceTitle').to(locale)}
        </h3>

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
      </div>
    </section>
  );
}
