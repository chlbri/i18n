import { useService } from '@bemedev/app-reactjs';
import { deepEqual } from '@bemedev/app/utils';
import { cn } from 'cn';
import { Code2, Sparkles } from 'lucide-react';
import { memo, useEffect, useRef } from 'react';

import type { DemoLocale } from '#/i18n/demo.i18n';
import { translate } from '#/i18n/playground.i18n';
import { translate as tShared } from '#/i18n/shared.i18n';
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
import type { OutputTab } from './textInput.machine';
import type { TextInputService } from './textInput.service';
import { getPartUnderlineColor, HEIGHT_CLASS } from './theme';
import type { EvaluatedPart } from './types';

const DEMO_LOCALE_SET = new Set<string>(['en', 'en-US', 'fr-FR', 'fr-CA', 'es-ES']);

type TextInputState = TextInputService['state'];

// The interpreter clones the whole state on every read, so reference equality
// on raw states is always false. Selection equality is handled by `useState`.
const stateReferenceEquals = (previous: TextInputState, next: TextInputState) =>
  previous === next;

const selectWorkbenchState = (state: TextInputState) => {
  const { parts, languages, activeLang, translations, outputTab } = state.context;
  return { parts, languages, activeLang, translations, outputTab };
};

function useStructuralMemo<T>(compute: () => T, deps: readonly unknown[]): T {
  const ref = useRef<{ deps: readonly unknown[]; value: T } | null>(null);
  const previous = ref.current;

  if (
    previous &&
    previous.deps.length === deps.length &&
    deps.every((dep, index) => deepEqual(dep, previous.deps[index]))
  ) {
    return previous.value;
  }

  const value = compute();
  ref.current = { deps, value };
  return value;
}

export interface PlaygroundWorkbenchProps {
  service: TextInputService;
  locale: Locale;
  onSyncDemoLocale: (demoLocale: DemoLocale) => void;
}

export const PlaygroundWorkbench = memo(function PlaygroundWorkbench({
  service,
  locale,
  onSyncDemoLocale,
}: PlaygroundWorkbenchProps) {
  const hooks = useService(service);
  const current = hooks.state({
    selector: selectWorkbenchState,
    stateEquals: stateReferenceEquals,
  });

  const languages = useStructuralMemo(() => current.languages, [current.languages]);
  const keyIssues = useStructuralMemo(
    () => validatePartKeys(current.parts),
    [current.parts],
  );
  const hasText = useStructuralMemo(
    () => joinPartsText(current.parts).trim().length > 0,
    [current.parts],
  );
  const evaluated = useStructuralMemo(
    () =>
      evaluatePartsWithI18n(
        current.parts,
        current.languages,
        current.activeLang,
        current.translations,
      ),
    [current.parts, current.languages, current.activeLang, current.translations],
  );
  const generatedCode = useStructuralMemo(
    () =>
      current.outputTab === 'code'
        ? generateMachineSnippet(
            current.parts,
            current.languages,
            current.activeLang,
            current.translations,
          )
        : undefined,
    [
      current.outputTab,
      current.parts,
      current.languages,
      current.activeLang,
      current.translations,
    ],
  );

  return (
    <>
      <DemoLocaleEffect
        activeLang={current.activeLang}
        onSyncDemoLocale={onSyncDemoLocale}
      />

      <div
        className={cn(
          'grid grid-cols-1 gap-y-6',
          hasText && 'lg:grid-cols-[65fr_35fr] lg:gap-x-3',
        )}
      >
        <MemoPartitionedTextInput
          service={service}
          keyIssues={keyIssues}
          evaluated={evaluated}
          locale={locale}
        />

        {hasText ? (
          <div
            className={cn(
              'border-mono-line bg-mono-panel/75 flex min-w-0 flex-col gap-4 rounded-md border-2 p-5 shadow-[5px_5px_0_#191a15]',
              HEIGHT_CLASS,
            )}
          >
            <MemoOutputHeader
              activeLang={current.activeLang}
              outputTab={current.outputTab}
              {...{ service, locale, languages }}
            />
            <div className='min-h-0 flex-1 overflow-hidden'>
              <MemoOutputBody
                outputTab={current.outputTab}
                {...{ locale, evaluated, generatedCode }}
              />
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
});

interface ServiceProps {
  service: TextInputService;
}

const MemoPartitionedTextInput = memo(PartitionedTextInput);

interface DemoLocaleEffectProps {
  activeLang: string;
  onSyncDemoLocale: (demoLocale: DemoLocale) => void;
}

const DemoLocaleEffect = memo(function DemoLocaleEffect({
  activeLang,
  onSyncDemoLocale,
}: DemoLocaleEffectProps) {
  useEffect(() => {
    if (DEMO_LOCALE_SET.has(activeLang)) {
      onSyncDemoLocale(activeLang as DemoLocale);
    }
  }, [activeLang, onSyncDemoLocale]);

  return null;
});

interface OutputHeaderProps extends ServiceProps {
  locale: Locale;
  languages: readonly string[];
  activeLang: string;
  outputTab: OutputTab;
}

const MemoOutputHeader = memo(function OutputHeader({
  service,
  locale,
  languages,
  activeLang,
  outputTab,
}: OutputHeaderProps) {
  const outputLabels = translate('output').to(locale);

  return (
    <div className='flex shrink-0 flex-wrap items-center justify-between gap-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <h2 className='text-mono-fg font-mono text-xs font-bold tracking-wider uppercase'>
          {outputLabels.title}
        </h2>
        {languages.length > 1 ? (
          <div className='flex flex-wrap items-center gap-1'>
            {languages.map(lang => (
              <button
                key={lang}
                type='button'
                aria-pressed={activeLang === lang}
                onClick={() =>
                  service.send({ type: 'SELECT_LANG', payload: { lang } })
                }
                className={cn(
                  'focus-visible:outline-mono-strawberry-light min-h-6 cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
                  activeLang === lang
                    ? 'border-mono-green/70 bg-mono-green/15 text-mono-green'
                    : 'border-mono-line bg-mono-bg text-mono-comment hover:text-mono-fg',
                )}
              >
                {lang}
              </button>
            ))}
          </div>
        ) : (
          <Badge variant='active'>{activeLang}</Badge>
        )}
      </div>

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
    </div>
  );
});

interface OutputBodyProps {
  locale: Locale;
  outputTab: OutputTab;
  evaluated: EvaluatedPart[];
  generatedCode: string | undefined;
}

const MemoOutputBody = memo(function OutputBody({
  locale,
  outputTab,
  evaluated,
  generatedCode,
}: OutputBodyProps) {
  if (outputTab === 'code') {
    if (generatedCode === undefined) return null;
    return <MemoCodeOutput locale={locale} generatedCode={generatedCode} />;
  }

  return (
    <div className='h-full overflow-x-hidden overflow-y-auto overscroll-contain'>
      <p className='text-mono-fg font-sans text-xs leading-relaxed font-medium wrap-break-word whitespace-pre-wrap lg:text-sm'>
        {evaluated.map((item, index) => (
          <MemoEvaluatedPartItem
            key={item.partId}
            index={index}
            output={item.output}
            trailingSpace={item.trailingSpace}
          />
        ))}
      </p>
    </div>
  );
});

interface EvaluatedPartItemProps {
  index: number;
  output: string;
  trailingSpace: string;
}

const MemoEvaluatedPartItem = memo(function EvaluatedPartItem({
  index,
  output,
  trailingSpace,
}: EvaluatedPartItemProps) {
  return (
    <span>
      <span
        className='underline decoration-2 underline-offset-4'
        style={{ textDecorationColor: getPartUnderlineColor(index) }}
      >
        {output}
      </span>
      {trailingSpace}
    </span>
  );
});

interface CodeOutputProps {
  locale: Locale;
  generatedCode: string;
}

const MemoCodeOutput = memo(function CodeOutput({
  locale,
  generatedCode,
}: CodeOutputProps) {
  const copyLabel = tShared('code.copy').to(locale);
  const copiedLabel = tShared('code.copied').to(locale);

  return (
    <CodeBlock
      code={generatedCode}
      lang='ts'
      title='custom.i18n.ts'
      copyLabel={copyLabel}
      copiedLabel={copiedLabel}
      wrap
      className='flex h-full w-full flex-col'
      bodyClassName='min-h-0 flex-1 overflow-x-hidden overflow-y-auto'
    />
  );
});
