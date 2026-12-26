import { useService } from '@bemedev/app-reactjs';
import { AlertTriangle, Code2, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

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
import type { TextInputService } from './textInput.service';
import { PART_ACCENTS } from './theme';

const DEMO_LOCALE_SET = new Set<string>(['en', 'en-US', 'fr-FR', 'fr-CA', 'es-ES']);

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
  const hooks = useService(service);
  const parts = hooks.state({ selector: s => s.context.parts });
  const languages = hooks.state({ selector: s => s.context.languages });
  const activeLang = hooks.state({ selector: s => s.context.activeLang });
  const translations = hooks.state({ selector: s => s.context.translations });

  const [outputTab, setOutputTab] = useState<'live' | 'code'>('live');

  useEffect(() => {
    if (DEMO_LOCALE_SET.has(activeLang)) {
      onSyncDemoLocale(activeLang as DemoLocale);
    }
  }, [activeLang, onSyncDemoLocale]);

  const keyIssues = useMemo(() => validatePartKeys(parts), [parts]);
  const evaluated = useMemo(
    () => evaluatePartsWithI18n(parts, languages, activeLang, translations),
    [parts, languages, activeLang, translations],
  );
  const generatedCode = useMemo(
    () => generateMachineSnippet(parts, languages, activeLang, translations),
    [parts, languages, activeLang, translations],
  );

  const hasText = joinPartsText(parts).trim().length > 0;
  const copyLabel = tShared('code.copy').to(locale);
  const copiedLabel = tShared('code.copied').to(locale);
  const outputLabels = translate('output').to(locale);

  return (
    <div className='space-y-6'>
      {/* Main Épuré Custom TextInput controlled by @bemedev/app */}
      <PartitionedTextInput
        service={service}
        keyIssues={keyIssues}
        evaluated={evaluated}
        locale={locale}
      />

      {/* Minimal Live @bemedev/i18n Result — appears cleanly once the user writes text */}
      {hasText ? (
        <div className='border-mono-line bg-mono-panel/75 space-y-4 rounded-md border-2 p-5 shadow-[5px_5px_0_#191a15]'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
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
                onClick={() => setOutputTab('live')}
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
                onClick={() => setOutputTab('code')}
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

          {outputTab === 'live' ? (
            <div className='space-y-4'>
              {/* Stitched formatted sentence */}
              <p className='text-mono-fg font-sans text-base leading-relaxed font-medium break-words whitespace-pre-wrap'>
                {evaluated.map((item, idx) => {
                  const accent = PART_ACCENTS[idx % PART_ACCENTS.length];
                  return (
                    <span key={item.partId}>
                      <span
                        className={cn(
                          'underline decoration-2 underline-offset-4',
                          accent.underline,
                        )}
                      >
                        {item.output}
                      </span>
                      {item.trailingSpace}
                    </span>
                  );
                })}
              </p>

              {/* Compact key → output rows when multiple parts or options exist */}
              {evaluated.length > 1 ||
              evaluated.some(e => e.placeholders.length > 0 || e.keyIssue) ? (
                <div className='border-mono-line/60 grid grid-cols-1 gap-2 border-t pt-3.5 sm:grid-cols-2'>
                  {evaluated.map((item, idx) => {
                    const accent = PART_ACCENTS[idx % PART_ACCENTS.length];
                    return (
                      <div
                        key={item.partId}
                        className='border-mono-line/70 bg-mono-bg/70 flex flex-col gap-1 rounded-sm border px-3 py-2'
                      >
                        <div className='flex items-center justify-between gap-2'>
                          <code
                            className={cn(
                              'rounded-xs border px-1.5 py-0.5 font-mono text-[11px] font-bold',
                              accent.tag,
                            )}
                          >
                            {item.key || `part_${idx + 1}`}
                          </code>
                          {item.keyIssue ? (
                            <span className='text-mono-strawberry-light inline-flex items-center gap-1 font-mono text-[10px]'>
                              <AlertTriangle
                                aria-hidden='true'
                                className='h-3 w-3'
                              />
                              {outputLabels.invalidKeyBadge}
                            </span>
                          ) : null}
                        </div>
                        <p className='text-mono-dim font-sans text-sm break-words whitespace-pre-wrap'>
                          {item.error
                            ? `${outputLabels.runtimeError}: ${item.error}`
                            : item.output}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : (
            <CodeBlock
              code={generatedCode}
              lang='ts'
              title='custom.i18n.ts'
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
