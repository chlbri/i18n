import { useService } from '@bemedev/app-reactjs';
import { decomposeSV } from '@bemedev/app/utils';
import { cn } from 'cn';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Globe,
  Languages,
  MousePointerClick,
  Redo2,
  Scissors,
  Undo2,
  X,
} from 'lucide-react';
import { Fragment, useEffect, useId, useRef } from 'react';

import { translate } from '#/i18n/playground.i18n';
import type { Locale } from '#/ui/locale';

import {
  TYPED_PARAM_KINDS,
  joinPartsText,
  parsePlaceholders,
  tokenizeForSlicing,
} from './engine';
import { HowItWorksVideo } from './HowItWorksVideo';
import { ParamOptionsMenu } from './ParamOptionsEditor';
import type { MachineNotice } from './textInput.machine';
import type { TextInputService } from './textInput.service';
import { HEIGHT_CLASS, KIND_STYLES, PART_ACCENTS } from './theme';
import { TranslatePanel } from './TranslatePanel';
import type { EvaluatedPart, KeyValidationIssue, ParamKind } from './types';

export const BASE_LANGUAGE_CHOICES = [
  'en',
  'en-US',
  'fr-FR',
  'fr-CA',
  'es-ES',
  'de-DE',
  'ja-JP',
  'pt-BR',
  'ar-EG',
] as const;

export interface PartitionedTextInputProps {
  service: TextInputService;
  keyIssues: Record<string, KeyValidationIssue>;
  evaluated: readonly EvaluatedPart[];
  locale: Locale;
}

type TextInputState = TextInputService['state'];

const stateReferenceEquals = (previous: TextInputState, next: TextInputState) =>
  previous === next;

const selectEditorMode = (state: TextInputState) => {
  const paths = decomposeSV(state.value);
  return {
    isEdit: paths.includes('edit'),
    isSlice: paths.includes('slice'),
    isSelect: paths.includes('select'),
    isPlacing: paths.includes('select.placing'),
    isTranslate: paths.includes('translate'),
  };
};

const selectEditorState = (state: TextInputState) => {
  const { context } = state;
  return {
    parts: context.parts,
    selectedPartId: context.selectedPartId,
    pendingKind: context.pendingKind,
    openMenuParam: context.openMenuParam,
    languages: context.languages,
    baseLangOpen: context.baseLangDropdownOpen,
    historyIndex: context.historyIndex,
    historyLength: context.history.length,
    lastNotice: context.lastNotice,
  };
};

function formatKeyIssue(issue: KeyValidationIssue, locale: Locale): string {
  switch (issue.code) {
    case 'empty':
      return translate('validation.empty').to(locale);
    case 'array':
      return translate('validation.array').to(locale);
    case 'numeric':
      return translate('validation.numeric').to(locale);
    case 'format':
      return translate('validation.format').to(locale);
    case 'duplicate':
      return translate('validation.duplicate', { key: issue.conflictWith ?? '' }).to(
        locale,
      );
    case 'conflict':
      return translate('validation.conflict', { key: issue.conflictWith ?? '' }).to(
        locale,
      );
  }
}

function formatNotice(notice: MachineNotice | undefined, locale: Locale): string {
  if (!notice) return '';
  switch (notice.kind) {
    case 'sliced':
      return translate('editor.announcements.sliced', { key: notice.key ?? '' }).to(
        locale,
      );
    case 'merged':
      return translate('editor.announcements.merged', { key: notice.key ?? '' }).to(
        locale,
      );
    case 'placed':
      return translate('editor.announcements.placed', {
        param: notice.param ?? '',
        kind: notice.optionKind
          ? translate('kinds').to(locale)[notice.optionKind]
          : '',
        key: notice.key ?? '',
      }).to(locale);
    case 'langAdded':
      return translate('editor.announcements.langAdded', {
        lang: notice.lang ?? '',
      }).to(locale);
  }
}

export function PartitionedTextInput({
  service,
  keyIssues,
  evaluated,
  locale,
}: PartitionedTextInputProps) {
  const baseId = useId();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const baseLangMenuRef = useRef<HTMLDivElement>(null);

  const hooks = useService(service);
  const { isEdit, isSlice, isSelect, isPlacing, isTranslate } = hooks.state({
    selector: selectEditorMode,
    stateEquals: stateReferenceEquals,
  });
  const {
    parts,
    selectedPartId,
    pendingKind,
    openMenuParam,
    languages,
    baseLangOpen,
    historyIndex,
    historyLength,
    lastNotice,
  } = hooks.state({
    selector: selectEditorState,
    stateEquals: stateReferenceEquals,
  });

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < historyLength - 1;

  // Close custom base-language dropdown on Escape or outside click
  useEffect(() => {
    if (!baseLangOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') service.send('CLOSE_BASE_LANG_DROPDOWN');
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        baseLangMenuRef.current &&
        target &&
        !baseLangMenuRef.current.contains(target)
      ) {
        service.send('CLOSE_BASE_LANG_DROPDOWN');
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [baseLangOpen, service]);

  // Escape cancels armed option placement through the state machine
  useEffect(() => {
    if (!isPlacing) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') service.send('CANCEL_PLACE');
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isPlacing, service]);

  // Roving tabindex fallback for role="toolbar" when native focusgroup is unsupported
  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar) return;
    if (
      typeof HTMLElement !== 'undefined' &&
      'focusGroup' in HTMLElement.prototype
    ) {
      return;
    }

    const getItems = () =>
      Array.from(
        bar.querySelectorAll<HTMLButtonElement | HTMLSelectElement>(
          'button, select',
        ),
      );

    const items = getItems();
    items.forEach((el, idx) => {
      el.tabIndex = idx === 0 ? 0 : -1;
    });

    const handleFocusIn = (event: FocusEvent) => {
      const currentItems = getItems();
      const target = event.target as HTMLButtonElement | HTMLSelectElement | null;
      if (!target || !currentItems.includes(target)) return;
      currentItems.forEach(el => {
        el.tabIndex = el === target ? 0 : -1;
      });
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const currentItems = getItems();
      const activeIdx = currentItems.findIndex(el => el === document.activeElement);
      if (activeIdx === -1 || currentItems.length === 0) return;

      const rtl = getComputedStyle(bar).direction === 'rtl';
      let nextIdx: number | null = null;
      if (event.key === 'ArrowRight') {
        nextIdx =
          (activeIdx + (rtl ? -1 : 1) + currentItems.length) % currentItems.length;
      } else if (event.key === 'ArrowLeft') {
        nextIdx =
          (activeIdx + (rtl ? 1 : -1) + currentItems.length) % currentItems.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = currentItems.length - 1;
      }

      if (nextIdx !== null) {
        event.preventDefault();
        currentItems.forEach((el, idx) => {
          el.tabIndex = idx === nextIdx ? 0 : -1;
        });
        currentItems[nextIdx]?.focus();
      }
    };

    bar.addEventListener('focusin', handleFocusIn);
    bar.addEventListener('keydown', handleKeyDown);
    return () => {
      bar.removeEventListener('focusin', handleFocusIn);
      bar.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const baseLang = languages[0] ?? 'en';
  const fullText = joinPartsText(parts);
  const hasText = fullText.trim().length > 0;
  const selectedPart = parts.find(p => p.id === selectedPartId) ?? null;

  const textareaId = `${baseId}-source-text`;
  const baseLangListboxId = `${baseId}-base-lang-listbox`;
  const selectedKeyId = `${baseId}-selected-key`;
  const selectedKeyErrId = `${baseId}-selected-key-err`;
  const baseLangChoices: readonly string[] = (
    BASE_LANGUAGE_CHOICES as readonly string[]
  ).includes(baseLang)
    ? BASE_LANGUAGE_CHOICES
    : [...BASE_LANGUAGE_CHOICES, baseLang];
  const pendingStyle = pendingKind ? KIND_STYLES[pendingKind] : null;
  const kindsLabels = translate('kinds').to(locale);
  const announcement = formatNotice(lastNotice, locale);

  const selectedPlaceholders: Array<{ name: string; kind: ParamKind }> = [];
  if (selectedPart) {
    const seen = new Set<string>();
    for (const ph of parsePlaceholders(selectedPart.text)) {
      if (ph.kind === 'invalid' || seen.has(ph.name)) continue;
      seen.add(ph.name);
      selectedPlaceholders.push({ name: ph.name, kind: ph.kind });
    }
  }

  const selectedKeyIssue = selectedPart ? keyIssues[selectedPart.id] : undefined;
  const activeMenuParamValid =
    selectedPart &&
    openMenuParam &&
    selectedPlaceholders.some(p => p.name === openMenuParam)
      ? openMenuParam
      : null;

  return (
    <div
      onKeyDown={event => {
        if (!(event.metaKey || event.ctrlKey)) return;
        const key = event.key.toLowerCase();
        if (key === 'z' && !event.shiftKey) {
          event.preventDefault();
          service.send('UNDO');
        } else if ((key === 'z' && event.shiftKey) || key === 'y') {
          event.preventDefault();
          service.send('REDO');
        }
      }}
      className={cn(
        'border-mono-line bg-mono-bg relative flex min-w-0 flex-col rounded-md border-2 shadow-[6px_6px_0_#191a15]',
        HEIGHT_CLASS,
      )}
    >
      {/* Screen-reader live region outside toolbar */}
      <p role='status' className='sr-only'>
        {announcement}
      </p>

      {/* Épuré Top Toolbar: Starting Language + Slice / Select / Translate */}
      <div
        ref={toolbarRef}
        role='toolbar'
        aria-label={translate('toolbar.ariaLabel').to(locale)}
        {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
        className='border-mono-line bg-mono-panel/90 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-t-sm border-b px-4 py-2.5'
      >
        <div className='flex flex-wrap items-center gap-2'>
          {/* Custom starting-language dropdown (machine-driven) */}
          <div ref={baseLangMenuRef} className='relative'>
            <button
              type='button'
              aria-label={translate('toolbar.baseLangAria').to(locale)}
              aria-haspopup='listbox'
              aria-expanded={baseLangOpen}
              aria-controls={baseLangListboxId}
              onClick={() => service.send('TOGGLE_BASE_LANG_DROPDOWN')}
              className={cn(
                'border-mono-line bg-mono-bg text-mono-fg hover:border-mono-orange-light/60 focus-visible:outline-mono-orange-light inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-xs font-semibold transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-10',
                baseLangOpen && 'border-mono-orange-light',
              )}
            >
              <Globe
                aria-hidden='true'
                className={cn(
                  'h-3.5 w-3.5 shrink-0',
                  baseLangOpen ? 'text-mono-orange-light' : 'text-mono-comment',
                )}
              />
              <span>{baseLang}</span>
              <ChevronDown
                aria-hidden='true'
                className={cn(
                  'text-mono-comment h-3.5 w-3.5 shrink-0 transition-transform duration-150',
                  baseLangOpen && 'text-mono-orange-light rotate-180',
                )}
              />
            </button>

            {baseLangOpen ? (
              <div
                id={baseLangListboxId}
                role='listbox'
                aria-label={translate('toolbar.baseLangAria').to(locale)}
                className='border-mono-orange-light/60 bg-mono-panel absolute top-full left-0 z-30 mt-1.5 max-h-60 w-36 overflow-y-auto overscroll-contain rounded-sm border-2 p-1 shadow-[5px_5px_0_#191a15]'
              >
                {baseLangChoices.map(code => {
                  const selected = code === baseLang;
                  return (
                    <button
                      key={code}
                      type='button'
                      role='option'
                      aria-selected={selected}
                      onClick={() =>
                        service.send({
                          type: 'SET_BASE_LANG',
                          payload: { lang: code },
                        })
                      }
                      className={cn(
                        'focus-visible:outline-mono-orange-light flex w-full cursor-pointer items-center justify-between gap-2 rounded-xs px-2 py-1.5 text-left font-mono text-xs transition-colors outline-none focus-visible:outline-2',
                        selected
                          ? 'bg-mono-orange/20 text-mono-fg font-bold'
                          : 'text-mono-dim hover:bg-mono-raise hover:text-mono-fg',
                      )}
                    >
                      <span>{code}</span>
                      {selected ? (
                        <Check
                          aria-hidden='true'
                          className='text-mono-orange-light h-3.5 w-3.5 shrink-0'
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <span
            role='separator'
            aria-orientation='vertical'
            className='border-mono-line h-5 border-l'
          />

          {/* Slice toggle */}
          <button
            type='button'
            aria-pressed={isSlice}
            onClick={() => service.send('TOGGLE_SLICE')}
            className={cn(
              'focus-visible:outline-mono-strawberry-light inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-10',
              isSlice
                ? 'border-mono-strawberry-light bg-mono-strawberry/20 text-mono-fg shadow-[2px_2px_0_#191a15]'
                : 'border-mono-line bg-mono-bg text-mono-dim hover:border-mono-strawberry-light/60 hover:text-mono-fg',
            )}
          >
            <Scissors aria-hidden='true' className='h-3.5 w-3.5' />
            <span>{translate('toolbar.slice').to(locale)}</span>
          </button>

          {/* Select toggle */}
          <button
            type='button'
            aria-pressed={isSelect}
            onClick={() => service.send('TOGGLE_SELECT')}
            className={cn(
              'focus-visible:outline-mono-strawberry-light inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-10',
              isSelect
                ? 'border-mono-green bg-mono-green/18 text-mono-fg shadow-[2px_2px_0_#191a15]'
                : 'border-mono-line bg-mono-bg text-mono-dim hover:border-mono-green/60 hover:text-mono-fg',
            )}
          >
            <MousePointerClick aria-hidden='true' className='h-3.5 w-3.5' />
            <span>{translate('toolbar.select').to(locale)}</span>
          </button>

          {/* Translate toggle */}
          <button
            type='button'
            aria-pressed={isTranslate}
            onClick={() => service.send('TOGGLE_TRANSLATE')}
            className={cn(
              'focus-visible:outline-mono-strawberry-light inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:min-h-10',
              isTranslate
                ? 'border-mono-cyan bg-mono-cyan/18 text-mono-fg shadow-[2px_2px_0_#191a15]'
                : 'border-mono-line bg-mono-bg text-mono-dim hover:border-mono-cyan/60 hover:text-mono-fg',
            )}
          >
            <Languages aria-hidden='true' className='h-3.5 w-3.5' />
            <span>{translate('toolbar.translate').to(locale)}</span>
          </button>
        </div>

        <div className='flex items-center gap-2'>
          <HowItWorksVideo locale={locale} />
          {/* Machine-owned History Rewind / Forward */}
          <div className='flex items-center gap-1'>
            <button
              type='button'
              aria-label={translate('toolbar.undo').to(locale)}
              title={translate('toolbar.undo').to(locale)}
              aria-disabled={!canUndo}
              onClick={() => {
                if (canUndo) service.send('UNDO');
              }}
              className={cn(
                'border-mono-line bg-mono-bg focus-visible:outline-mono-strawberry-light inline-flex size-8 items-center justify-center rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:size-10',
                canUndo
                  ? 'text-mono-dim hover:border-mono-strawberry-light/60 hover:text-mono-fg cursor-pointer'
                  : 'text-mono-comment/40 cursor-not-allowed',
              )}
            >
              <Undo2 aria-hidden='true' className='h-3.5 w-3.5' />
            </button>

            <button
              type='button'
              aria-label={translate('toolbar.redo').to(locale)}
              title={translate('toolbar.redo').to(locale)}
              aria-disabled={!canRedo}
              onClick={() => {
                if (canRedo) service.send('REDO');
              }}
              className={cn(
                'border-mono-line bg-mono-bg focus-visible:outline-mono-strawberry-light inline-flex size-8 items-center justify-center rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:size-10',
                canRedo
                  ? 'text-mono-dim hover:border-mono-strawberry-light/60 hover:text-mono-fg cursor-pointer'
                  : 'text-mono-comment/40 cursor-not-allowed',
              )}
            >
              <Redo2 aria-hidden='true' className='h-3.5 w-3.5' />
            </button>
          </div>

          <span className='text-mono-comment font-mono text-xs'>
            {isEdit
              ? translate('toolbar.modeEdit').to(locale)
              : isSlice
                ? translate('toolbar.modeSlice', { count: parts.length }).to(locale)
                : isSelect
                  ? translate('toolbar.modeSelect', { count: parts.length }).to(
                      locale,
                    )
                  : translate('toolbar.modeTranslate', {
                      count: languages.length,
                    }).to(locale)}
          </span>
        </div>
      </div>

      {/* Unified fixed-height body matching Select mode across all tools */}
      <div className='min-h-0 flex-1'>
        {/* State: edit */}
        {isEdit ? (
          <div className='h-full'>
            <label htmlFor={textareaId} className='sr-only'>
              {translate('editor.textLabel').to(locale)}
            </label>
            <textarea
              id={textareaId}
              value={fullText}
              placeholder={translate('editor.placeholder').to(locale)}
              onChange={e =>
                service.send({
                  type: 'EDIT_TEXT',
                  payload: { text: e.target.value },
                })
              }
              className='text-mono-fg placeholder:text-mono-comment/55 focus-visible:outline-mono-strawberry-light/60 block h-full w-full resize-none overflow-x-hidden overflow-y-auto bg-transparent px-5 py-4 font-sans text-xs leading-relaxed outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-6 md:text-sm'
            />
          </div>
        ) : null}

        {/* State: slice */}
        {isSlice ? (
          <div className='flex h-full flex-col'>
            {!hasText ? (
              <div className='text-mono-comment flex flex-1 items-center justify-center px-6 text-center font-mono text-sm'>
                {translate('editor.emptySliceHint').to(locale)}
              </div>
            ) : (
              <>
                <div className='border-mono-line/50 text-mono-comment flex h-8 shrink-0 items-center border-b px-5 font-mono text-[11px]'>
                  <span className='truncate'>
                    {translate('editor.sliceHint').to(locale)}
                  </span>
                </div>

                <div className='cursor-slice flex-1 overflow-x-hidden overflow-y-auto px-5 py-4 font-sans text-sm leading-8 wrap-break-word select-none sm:px-6'>
                  {parts.map((part, partIndex) => {
                    const accent = PART_ACCENTS[partIndex % PART_ACCENTS.length];
                    const tokens = tokenizeForSlicing(part.text);

                    return (
                      <Fragment key={part.id}>
                        {partIndex > 0 ? (
                          <>
                            <span className='group/cut mx-1 inline-flex items-center align-middle'>
                              <button
                                type='button'
                                aria-label={translate('editor.unsliceAria', {
                                  key: part.key || `part_${partIndex + 1}`,
                                }).to(locale)}
                                onClick={() =>
                                  service.send({
                                    type: 'UNSLICE',
                                    payload: { partId: part.id },
                                  })
                                }
                                className='border-mono-strawberry-light/55 bg-mono-strawberry/15 text-mono-strawberry-light hover:bg-mono-strawberry/30 focus-visible:outline-mono-strawberry-light inline-flex h-5 cursor-pointer items-center gap-0.5 rounded-xs border px-1 font-mono text-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1'
                              >
                                <span
                                  aria-hidden='true'
                                  className='bg-mono-strawberry-light inline-block h-2.5 w-0.5 rounded-full'
                                />
                                <X
                                  aria-hidden='true'
                                  className='h-2.5 w-2.5 opacity-70 group-hover/cut:opacity-100'
                                />
                              </button>
                            </span>
                            {parts[partIndex - 1].trailingSpace.includes('\n') ? (
                              <br />
                            ) : null}
                          </>
                        ) : null}

                        <span className='inline'>
                          <span
                            className={cn(
                              'mr-1 inline-flex items-center rounded-xs border px-1 py-0.5 align-baseline font-mono text-[10px] leading-none font-bold opacity-80',
                              accent.tag,
                            )}
                          >
                            {part.key || `part_${partIndex + 1}`}
                          </span>

                          {tokens.map((tok, tokIdx) => {
                            if (tok.type === 'space') {
                              if (tok.value.includes('\n')) {
                                return tok.sliceable ? (
                                  <Fragment key={tokIdx}>
                                    <button
                                      type='button'
                                      aria-label={translate(
                                        'editor.sliceSpaceAria',
                                        { key: part.key },
                                      ).to(locale)}
                                      onClick={() =>
                                        service.send({
                                          type: 'SLICE_SPACE',
                                          payload: {
                                            partId: part.id,
                                            start: tok.start,
                                            end: tok.end,
                                          },
                                        })
                                      }
                                      className='cursor-slice group/sp hover:bg-mono-strawberry/20 focus-visible:outline-mono-strawberry-light inline-flex h-5 w-3 items-center justify-center rounded-xs align-middle transition-colors focus-visible:outline-2'
                                    >
                                      <span className='bg-mono-strawberry-light h-3.5 w-0.5 rounded-full opacity-0 transition-opacity group-hover/sp:opacity-100' />
                                    </button>
                                    <br />
                                  </Fragment>
                                ) : (
                                  <br key={tokIdx} />
                                );
                              }

                              if (!tok.sliceable) {
                                return (
                                  <span key={tokIdx} className='whitespace-pre-wrap'>
                                    {tok.value}
                                  </span>
                                );
                              }

                              return (
                                <button
                                  key={tokIdx}
                                  type='button'
                                  aria-label={translate('editor.sliceSpaceAria', {
                                    key: part.key,
                                  }).to(locale)}
                                  onClick={() =>
                                    service.send({
                                      type: 'SLICE_SPACE',
                                      payload: {
                                        partId: part.id,
                                        start: tok.start,
                                        end: tok.end,
                                      },
                                    })
                                  }
                                  className='cursor-slice group/sp hover:bg-mono-strawberry/22 focus-visible:outline-mono-strawberry-light relative inline-flex h-6 w-2.5 items-center justify-center rounded-xs align-baseline transition-colors focus-visible:outline-2'
                                >
                                  <span
                                    aria-hidden='true'
                                    className='bg-mono-strawberry-light pointer-events-none absolute inset-y-0.5 left-1/2 w-0.5 -translate-x-1/2 rounded-full opacity-0 transition-opacity group-hover/sp:opacity-100'
                                  />
                                </button>
                              );
                            }

                            if (tok.type === 'placeholder') {
                              const style =
                                KIND_STYLES[
                                  tok.kind === 'invalid' ? 'plain' : tok.kind
                                ];
                              return (
                                <span
                                  key={tokIdx}
                                  className={cn(
                                    'mx-0.5 inline-flex items-center rounded-xs border px-1.5 py-0.5 align-baseline font-mono text-xs font-semibold',
                                    tok.kind === 'invalid'
                                      ? 'border-mono-strawberry-light bg-mono-strawberry/20 text-mono-strawberry-light'
                                      : style.inlineToken,
                                  )}
                                >
                                  {tok.value}
                                </span>
                              );
                            }

                            return (
                              <span key={tokIdx} className='text-mono-fg'>
                                {tok.value}
                              </span>
                            );
                          })}
                        </span>
                      </Fragment>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        ) : null}

        {/* State: select (browsing | placing) */}
        {isSelect ? (
          <div className='flex h-full flex-col'>
            <div className='flex min-h-0 flex-1 flex-col'>
              {!hasText ? (
                <div className='text-mono-comment flex flex-1 items-center justify-center px-6 text-center font-mono text-sm'>
                  {translate('editor.emptySelectHint').to(locale)}
                </div>
              ) : (
                <>
                  <div className='border-mono-line/50 flex h-8 shrink-0 items-center justify-between gap-2 border-b px-5 font-mono text-[11px]'>
                    <span
                      className={cn(
                        'truncate',
                        isPlacing && pendingKind
                          ? 'text-mono-strawberry-soft font-semibold'
                          : 'text-mono-comment',
                      )}
                    >
                      {isPlacing && pendingKind && selectedPart
                        ? translate('editor.placeHint', {
                            key: selectedPart.key || 'part',
                            kind: kindsLabels[pendingKind],
                          }).to(locale)
                        : translate('editor.selectHint').to(locale)}
                    </span>

                    {isPlacing ? (
                      <button
                        type='button'
                        onClick={() => service.send('CANCEL_PLACE')}
                        className='text-mono-comment hover:text-mono-fg focus-visible:outline-mono-strawberry-light shrink-0 cursor-pointer rounded-xs px-1.5 py-0.5 text-[11px] underline underline-offset-4 focus-visible:outline-2'
                      >
                        {translate('editor.cancelPlace').to(locale)}
                      </button>
                    ) : null}
                  </div>

                  <div
                    className={cn(
                      'flex-1 overflow-x-hidden overflow-y-auto px-5 py-4 font-sans text-sm leading-8 wrap-break-word select-none sm:px-6',
                      isPlacing ? 'cursor-crosshair' : 'cursor-default',
                    )}
                  >
                    {parts.map((part, partIndex) => {
                      const accent = PART_ACCENTS[partIndex % PART_ACCENTS.length];
                      const isSelected = part.id === selectedPart?.id;
                      const isPlacingHere =
                        isSelected && isPlacing && pendingKind !== undefined;
                      const tokens = tokenizeForSlicing(part.text);

                      const renderInsertSlot = (offset: number, slotKey: string) => {
                        if (!isPlacingHere || !pendingKind || !pendingStyle) {
                          return null;
                        }
                        return (
                          <button
                            key={slotKey}
                            type='button'
                            aria-label={translate('editor.insertHereAria', {
                              kind: kindsLabels[pendingKind],
                            }).to(locale)}
                            onClick={e => {
                              e.stopPropagation();
                              service.send({
                                type: 'PLACE_OPTION',
                                payload: {
                                  partId: part.id,
                                  start: offset,
                                  end: offset,
                                  kind: pendingKind,
                                },
                              });
                            }}
                            className='group/slot focus-visible:outline-mono-strawberry-light inline-flex h-5 w-2 cursor-crosshair items-center justify-center align-middle focus-visible:outline-2'
                          >
                            <span
                              className={cn(
                                'h-4 w-0.5 rounded-full opacity-40 transition-opacity group-hover/slot:w-1 group-hover/slot:opacity-100',
                                pendingStyle.slotBar,
                              )}
                            />
                          </button>
                        );
                      };

                      return (
                        <Fragment key={part.id}>
                          {partIndex > 0 ? (
                            <>
                              <span
                                aria-hidden='true'
                                className='text-mono-comment/40 mx-1 font-mono text-xs'
                              >
                                ·
                              </span>
                              {parts[partIndex - 1].trailingSpace.includes('\n') ? (
                                <br />
                              ) : null}
                            </>
                          ) : null}

                          <span
                            onClick={() => {
                              if (!isSelected) {
                                service.send({
                                  type: 'SELECT_PART',
                                  payload: { partId: part.id },
                                });
                              }
                            }}
                            className={cn(
                              'inline cursor-pointer rounded-sm px-1 py-0.5 transition-colors',
                              isSelected
                                ? accent.selectedSurface
                                : accent.hoverSurface,
                            )}
                          >
                            <span
                              className={cn(
                                'mr-1 inline-flex items-center rounded-xs border px-1 py-0.5 align-baseline font-mono text-[10px] leading-none font-bold',
                                accent.tag,
                                isSelected ? 'opacity-100' : 'opacity-70',
                              )}
                            >
                              {part.key || `part_${partIndex + 1}`}
                            </span>

                            {renderInsertSlot(0, `${part.id}-start`)}

                            {tokens.map((tok, tokIdx) => {
                              if (tok.type === 'space') {
                                if (tok.value.includes('\n')) {
                                  return (
                                    <Fragment key={tokIdx}>
                                      {renderInsertSlot(
                                        tok.start,
                                        `${part.id}-nl-${tokIdx}`,
                                      )}
                                      <br />
                                    </Fragment>
                                  );
                                }

                                if (isPlacingHere && pendingKind) {
                                  return renderInsertSlot(
                                    tok.end,
                                    `${part.id}-sp-${tokIdx}`,
                                  );
                                }

                                return (
                                  <span key={tokIdx} className='whitespace-pre-wrap'>
                                    {tok.value}
                                  </span>
                                );
                              }

                              if (tok.type === 'placeholder') {
                                const style =
                                  KIND_STYLES[
                                    tok.kind === 'invalid' ? 'plain' : tok.kind
                                  ];
                                return (
                                  <button
                                    key={tokIdx}
                                    type='button'
                                    data-param-trigger='true'
                                    onClick={e => {
                                      e.stopPropagation();
                                      if (!isSelected) {
                                        service.send({
                                          type: 'SELECT_PART',
                                          payload: { partId: part.id },
                                        });
                                      }
                                      if (tok.kind !== 'invalid') {
                                        service.send({
                                          type: 'TOGGLE_MENU_PARAM',
                                          payload: { paramName: tok.name },
                                        });
                                      }
                                    }}
                                    className={cn(
                                      'focus-visible:outline-mono-strawberry-light mx-0.5 inline-flex cursor-pointer items-center rounded-xs border px-1.5 py-0.5 align-baseline font-mono text-xs font-semibold transition-colors focus-visible:outline-2',
                                      tok.kind === 'invalid'
                                        ? 'border-mono-strawberry-light bg-mono-strawberry/20 text-mono-strawberry-light'
                                        : style.inlineToken,
                                    )}
                                  >
                                    {tok.value}
                                  </button>
                                );
                              }

                              if (isPlacingHere && pendingKind && pendingStyle) {
                                return (
                                  <button
                                    key={tokIdx}
                                    type='button'
                                    aria-label={translate('editor.replaceWordAria', {
                                      word: tok.value,
                                      kind: kindsLabels[pendingKind],
                                    }).to(locale)}
                                    onClick={e => {
                                      e.stopPropagation();
                                      service.send({
                                        type: 'PLACE_OPTION',
                                        payload: {
                                          partId: part.id,
                                          start: tok.start,
                                          end: tok.end,
                                          kind: pendingKind,
                                        },
                                      });
                                    }}
                                    className={cn(
                                      'text-mono-fg focus-visible:outline-mono-strawberry-light inline cursor-crosshair rounded-xs transition-colors focus-visible:outline-2',
                                      pendingStyle.wordHover,
                                    )}
                                  >
                                    {tok.value}
                                  </button>
                                );
                              }

                              return (
                                <span key={tokIdx} className='text-mono-fg'>
                                  {tok.value}
                                </span>
                              );
                            })}

                            {renderInsertSlot(part.text.length, `${part.id}-end`)}
                          </span>
                        </Fragment>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Compact Bottom Parts + Options Bar (ONLY in Select state) */}
            {hasText ? (
              <div className='border-mono-line bg-mono-panel/85 relative shrink-0 space-y-2 rounded-b-sm border-t px-4 py-2.5'>
                {selectedPart && activeMenuParamValid ? (
                  <ParamOptionsMenu
                    part={selectedPart}
                    paramName={activeMenuParamValid}
                    onClose={() => service.send('CLOSE_MENU')}
                    onSelectParam={nextName => {
                      if (nextName) {
                        service.send({
                          type: 'TOGGLE_MENU_PARAM',
                          payload: { paramName: nextName },
                        });
                      } else {
                        service.send('CLOSE_MENU');
                      }
                    }}
                    onChangePart={nextPart =>
                      service.send({
                        type: 'UPDATE_PART',
                        payload: { part: nextPart },
                      })
                    }
                    locale={locale}
                  />
                ) : null}

                {/* Row 1: Parts list */}
                <div className='flex flex-wrap items-center gap-1.5'>
                  {parts.map((part, idx) => {
                    const accent = PART_ACCENTS[idx % PART_ACCENTS.length];
                    const active = part.id === selectedPart?.id;
                    return (
                      <button
                        key={part.id}
                        type='button'
                        aria-pressed={active}
                        onClick={() =>
                          service.send({
                            type: 'SELECT_PART',
                            payload: { partId: part.id },
                          })
                        }
                        className={cn(
                          'focus-visible:outline-mono-strawberry-light min-h-6 cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[11px] font-bold transition-colors focus-visible:outline-2',
                          active
                            ? accent.tag
                            : 'border-mono-line bg-mono-bg text-mono-dim hover:text-mono-fg',
                        )}
                      >
                        {part.key || `part_${idx + 1}`}
                      </button>
                    );
                  })}
                </div>

                {/* Row 2: Selected part key + placed pills + 5 ParseOptionType triggers */}
                {selectedPart ? (
                  <div className='border-mono-line/60 flex flex-wrap items-center justify-between gap-2 border-t pt-2'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <label
                        htmlFor={selectedKeyId}
                        className='text-mono-comment font-mono text-[10px] font-semibold uppercase'
                      >
                        {translate('editor.keyLabel').to(locale)}
                      </label>
                      <input
                        id={selectedKeyId}
                        type='text'
                        value={selectedPart.key}
                        placeholder={translate('editor.keyPlaceholder').to(locale)}
                        autoCorrect='off'
                        autoCapitalize='none'
                        spellCheck={false}
                        aria-invalid={Boolean(selectedKeyIssue)}
                        aria-describedby={
                          selectedKeyIssue ? selectedKeyErrId : undefined
                        }
                        onChange={e =>
                          service.send({
                            type: 'RENAME_PART_KEY',
                            payload: {
                              partId: selectedPart.id,
                              key: e.target.value,
                            },
                          })
                        }
                        className={cn(
                          'border-mono-line bg-mono-bg text-mono-fg focus-visible:border-mono-strawberry-light focus-visible:outline-mono-strawberry-light w-28 rounded-xs border px-2 py-0.5 font-mono text-xs font-bold outline-none focus-visible:outline-2',
                          selectedKeyIssue &&
                            'border-mono-strawberry-light text-mono-strawberry-light',
                        )}
                      />

                      {selectedPlaceholders.length > 0 ? (
                        <div className='flex flex-wrap items-center gap-1'>
                          {selectedPlaceholders.map(ph => {
                            const style = KIND_STYLES[ph.kind];
                            const Icon = style.icon;
                            const isOpen = activeMenuParamValid === ph.name;
                            return (
                              <button
                                key={ph.name}
                                type='button'
                                data-param-trigger='true'
                                aria-expanded={isOpen}
                                onClick={() =>
                                  service.send({
                                    type: 'TOGGLE_MENU_PARAM',
                                    payload: { paramName: ph.name },
                                  })
                                }
                                className={cn(
                                  'focus-visible:outline-mono-strawberry-light inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-xs border px-1.5 py-0.5 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-2',
                                  isOpen ? style.pillActive : style.pill,
                                )}
                              >
                                <Icon aria-hidden='true' className='h-3 w-3' />
                                <span>{ph.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>

                    <div className='flex flex-wrap items-center gap-1'>
                      <span className='text-mono-comment mr-0.5 font-mono text-[10px]'>
                        + {translate('options.title').to(locale)}:
                      </span>
                      {TYPED_PARAM_KINDS.map(kind => {
                        const style = KIND_STYLES[kind];
                        const Icon = style.icon;
                        const armed = isPlacing && pendingKind === kind;
                        return (
                          <button
                            key={kind}
                            type='button'
                            aria-pressed={armed}
                            onClick={() =>
                              service.send({ type: 'ARM_OPTION', payload: { kind } })
                            }
                            className={cn(
                              'focus-visible:outline-mono-strawberry-light inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-xs border px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-2',
                              armed ? style.pillActive : style.pill,
                            )}
                          >
                            <Icon aria-hidden='true' className='h-3 w-3' />
                            <span>{kindsLabels[kind]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {selectedKeyIssue ? (
                  <p
                    id={selectedKeyErrId}
                    className='text-mono-strawberry-light flex items-center gap-1 font-mono text-[11px]'
                  >
                    <AlertCircle aria-hidden='true' className='h-3 w-3 shrink-0' />
                    <span>{formatKeyIssue(selectedKeyIssue, locale)}</span>
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* State: translate */}
        {isTranslate ? (
          <div className='h-full'>
            <TranslatePanel
              service={service}
              hasText={hasText}
              evaluated={evaluated}
              locale={locale}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
