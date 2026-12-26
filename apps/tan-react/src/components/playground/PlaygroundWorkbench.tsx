import { useService } from '@bemedev/app-reactjs';
import { Code2, Sparkles } from 'lucide-react';
import { useEffect } from 'react';

import type { DemoLocale } from '#/i18n/demo.i18n';
import { translate } from '#/i18n/playground.i18n';
import { translate as tShared } from '#/i18n/shared.i18n';
import { cn } from '#/lib/cn';
import { Badge } from '#/ui/badge';
import { CodeBlock } from '#/ui/CodeBlock';
import type { Locale } from '#/ui/locale';

import {
  evaluatePartsWithI18n,
  generateMachineSnippet,
  joinPartsText,
  validatePartKeys,
} from './engine';
import { PartitionedTextInput } from './PartitionedTextInput';
import type { TextInputContext } from './textInput.machine';
import type { TextInputService } from './textInput.service';
import { getPartUnderlineColor } from './theme';
import type { EvaluatedPart, KeyValidationIssue } from './types';

const DEMO_LOCALE_SET = new Set<string>(['en', 'en-US', 'fr-FR', 'fr-CA', 'es-ES']);

type TextInputState = TextInputService['state'];

type ContextCache = {
  keyIssues?: Record<string, KeyValidationIssue>;
  evaluated?: EvaluatedPart[];
  generatedCode?: string;
  hasText?: boolean;
};

const contextCaches = new WeakMap<TextInputContext, ContextCache>();

const getContextCache = (context: TextInputContext): ContextCache => {
  const cached = contextCaches.get(context);
  if (cached) return cached;
  const next: ContextCache = {};
  contextCaches.set(context, next);
  return next;
};

const getKeyIssues = (context: TextInputContext) => {
  const cache = getContextCache(context);
  cache.keyIssues ??= validatePartKeys(context.parts);
  return cache.keyIssues;
};

const getEvaluated = (context: TextInputContext) => {
  const cache = getContextCache(context);
  cache.evaluated ??= evaluatePartsWithI18n(
    context.parts,
    context.languages,
    context.activeLang,
    context.translations,
  );
  return cache.evaluated;
};

const getGeneratedCode = (context: TextInputContext) => {
  const cache = getContextCache(context);
  cache.generatedCode ??= generateMachineSnippet(
    context.parts,
    context.languages,
    context.activeLang,
    context.translations,
  );
  return cache.generatedCode;
};

const getHasText = (context: TextInputContext) => {
  const cache = getContextCache(context);
  cache.hasText ??= joinPartsText(context.parts).trim().length > 0;
  return cache.hasText;
};

const selectActiveLang = (state: TextInputState) => state.context.activeLang;

const selectHasText = (state: TextInputState) => getHasText(state.context);

const selectKeyIssues = (state: TextInputState) => getKeyIssues(state.context);

const selectEvaluated = (state: TextInputState) => getEvaluated(state.context);

const selectLanguageIndexes = (state: TextInputState) =>
  state.context.languages.map((_, index) => index);

const selectLanguageAt = (index: number) => (state: TextInputState) => {
  const { languages, activeLang } = state.context;
  const lang = languages[index];
  return { lang, active: lang === activeLang };
};

const selectPartIndexes = (state: TextInputState) =>
  state.context.parts.map((_, index) => index);

const selectEvaluatedAt = (index: number) => (state: TextInputState) =>
  getEvaluated(state.context)[index];

const selectOutputTab = (state: TextInputState) => state.context.outputTab;

const selectGeneratedCode = (state: TextInputState) =>
  getGeneratedCode(state.context);

export interface PlaygroundWorkbenchProps {
  service: TextInputService;
  locale: Locale;
  onSyncDemoLocale: (demoLocale: DemoLocale) => void;
}

export function PlaygroundWorkbench({
  service,
  locale,
  onSyncDemoLocale,
}: PlaygroundWorkbenchProps) {
  return (
    <div className='space-y-6'>
      <DemoLocaleSync service={service} onSyncDemoLocale={onSyncDemoLocale} />
      <WorkbenchInput service={service} locale={locale} />
      <WorkbenchOutput service={service} locale={locale} />
    </div>
  );
}

interface ServiceProps {
  service: TextInputService;
}

interface DemoLocaleSyncProps extends ServiceProps {
  onSyncDemoLocale: (demoLocale: DemoLocale) => void;
}

function DemoLocaleSync({ service, onSyncDemoLocale }: DemoLocaleSyncProps) {
  const hooks = useService(service);

  return hooks.Wrapper({
    selector: selectActiveLang,
    children: activeLang => (
      <DemoLocaleEffect
        activeLang={activeLang}
        onSyncDemoLocale={onSyncDemoLocale}
      />
    ),
  });
}

interface DemoLocaleEffectProps {
  activeLang: string;
  onSyncDemoLocale: (demoLocale: DemoLocale) => void;
}

function DemoLocaleEffect({ activeLang, onSyncDemoLocale }: DemoLocaleEffectProps) {
  useEffect(() => {
    if (DEMO_LOCALE_SET.has(activeLang)) {
      onSyncDemoLocale(activeLang as DemoLocale);
    }
  }, [activeLang, onSyncDemoLocale]);

  return null;
}

interface WorkbenchInputProps extends ServiceProps {
  locale: Locale;
}

function WorkbenchInput({ service, locale }: WorkbenchInputProps) {
  const hooks = useService(service);
  const WrappedKeyIssues = hooks.wrap(selectKeyIssues);
  const WrappedEvaluated = hooks.wrap(selectEvaluated);

  return (
    <WrappedKeyIssues>
      {keyIssues => (
        <WrappedEvaluated>
          {evaluated => (
            <PartitionedTextInput
              service={service}
              keyIssues={keyIssues}
              evaluated={evaluated}
              locale={locale}
            />
          )}
        </WrappedEvaluated>
      )}
    </WrappedKeyIssues>
  );
}

interface WorkbenchOutputProps extends ServiceProps {
  locale: Locale;
}

function WorkbenchOutput({ service, locale }: WorkbenchOutputProps) {
  const hooks = useService(service);
  const renderOutput = hooks.wrap.noParams(selectHasText, hasText =>
    hasText ? (
      <div className='border-mono-line bg-mono-panel/75 space-y-4 rounded-md border-2 p-5 shadow-[5px_5px_0_#191a15]'>
        <OutputHeader service={service} locale={locale} />
        <OutputBody service={service} locale={locale} />
      </div>
    ) : null,
  );

  return renderOutput();
}

function OutputHeader({ service, locale }: WorkbenchOutputProps) {
  const outputLabels = translate('output').to(locale);

  return (
    <div className='flex flex-wrap items-center justify-between gap-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <h2 className='text-mono-fg font-mono text-xs font-bold tracking-wider uppercase'>
          {outputLabels.title}
        </h2>
        <LanguageBar service={service} />
      </div>
      <OutputTabSwitcher service={service} locale={locale} />
    </div>
  );
}

function LanguageBar({ service }: ServiceProps) {
  const hooks = useService(service);
  const renderLanguages = hooks.wrap.noParams(selectLanguageIndexes, indexes => {
    if (indexes.length === 0) return null;
    if (indexes.length === 1) {
      return <ActiveLanguageBadge service={service} />;
    }

    return (
      <div className='flex flex-wrap items-center gap-1'>
        {indexes.map(index => (
          <LanguageButton key={index} service={service} index={index} />
        ))}
      </div>
    );
  });

  return renderLanguages();
}

function ActiveLanguageBadge({ service }: ServiceProps) {
  const hooks = useService(service);

  return hooks.Wrapper({
    selector: selectActiveLang,
    children: activeLang => <Badge variant='active'>{activeLang}</Badge>,
  });
}

interface LanguageButtonProps extends ServiceProps {
  index: number;
}

function LanguageButton({ service, index }: LanguageButtonProps) {
  const hooks = useService(service);

  return hooks.Wrapper({
    selector: selectLanguageAt(index),
    children: ({ lang, active }) =>
      lang === undefined ? null : (
        <button
          type='button'
          aria-pressed={active}
          onClick={() => service.send({ type: 'SELECT_LANG', payload: { lang } })}
          className={cn(
            'focus-visible:outline-mono-strawberry-light min-h-6 cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
            active
              ? 'border-mono-green/70 bg-mono-green/15 text-mono-green'
              : 'border-mono-line bg-mono-bg text-mono-comment hover:text-mono-fg',
          )}
        >
          {lang}
        </button>
      ),
  });
}

function OutputTabSwitcher({ service, locale }: WorkbenchOutputProps) {
  const hooks = useService(service);
  const outputLabels = translate('output').to(locale);

  return hooks.Wrapper({
    selector: selectOutputTab,
    children: outputTab => (
      <div className='border-mono-line bg-mono-bg flex rounded-sm border p-0.5 font-mono text-xs'>
        <button
          type='button'
          aria-pressed={outputTab === 'live'}
          onClick={() =>
            service.send({ type: 'SET_OUTPUT_TAB', payload: { tab: 'live' } })
          }
          className={cn(
            'focus-visible:outline-mono-strawberry-light inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-xs px-2.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
            outputTab === 'live'
              ? 'bg-mono-strawberry/20 text-mono-strawberry-light font-semibold'
              : 'text-mono-comment hover:text-mono-fg',
          )}
        >
          <Sparkles aria-hidden='true' className='h-3 w-3' />
          <span>{outputLabels.tabLive}</span>
        </button>
        <button
          type='button'
          aria-pressed={outputTab === 'code'}
          onClick={() =>
            service.send({ type: 'SET_OUTPUT_TAB', payload: { tab: 'code' } })
          }
          className={cn(
            'focus-visible:outline-mono-strawberry-light inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-xs px-2.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
            outputTab === 'code'
              ? 'bg-mono-strawberry/20 text-mono-strawberry-light font-semibold'
              : 'text-mono-comment hover:text-mono-fg',
          )}
        >
          <Code2 aria-hidden='true' className='h-3 w-3' />
          <span>{outputLabels.tabCode}</span>
        </button>
      </div>
    ),
  });
}

function OutputBody({ service, locale }: WorkbenchOutputProps) {
  const hooks = useService(service);

  return hooks.Wrapper({
    selector: selectOutputTab,
    children: outputTab =>
      outputTab === 'live' ? (
        <LiveOutput service={service} />
      ) : (
        <CodeOutput service={service} locale={locale} />
      ),
  });
}

function LiveOutput({ service }: ServiceProps) {
  const hooks = useService(service);

  return hooks.Wrapper({
    selector: selectPartIndexes,
    children: indexes => (
      <p className='text-mono-fg font-sans text-base leading-relaxed font-medium break-words whitespace-pre-wrap'>
        {indexes.map(index => (
          <EvaluatedPartItem key={index} service={service} index={index} />
        ))}
      </p>
    ),
  });
}

interface EvaluatedPartItemProps extends ServiceProps {
  index: number;
}

function EvaluatedPartItem({ service, index }: EvaluatedPartItemProps) {
  const hooks = useService(service);

  return hooks.Wrapper({
    selector: selectEvaluatedAt(index),
    children: item =>
      item === undefined ? null : (
        <span>
          <span
            className='underline decoration-2 underline-offset-4'
            style={{ textDecorationColor: getPartUnderlineColor(index) }}
          >
            {item.output}
          </span>
          {item.trailingSpace}
        </span>
      ),
  });
}

function CodeOutput({ service, locale }: WorkbenchOutputProps) {
  const hooks = useService(service);
  const copyLabel = tShared('code.copy').to(locale);
  const copiedLabel = tShared('code.copied').to(locale);

  return hooks.Wrapper({
    selector: selectGeneratedCode,
    children: generatedCode => (
      <CodeBlock
        code={generatedCode}
        lang='ts'
        title='custom.i18n.ts'
        copyLabel={copyLabel}
        copiedLabel={copiedLabel}
      />
    ),
  });
}
