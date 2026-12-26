import { useService } from '@bemedev/app-reactjs';
import { decomposeSV } from '@bemedev/app/utils';
import { AlertCircle, Check, ChevronDown, Plus } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { translate } from '#/i18n/playground.i18n';
import { cn } from '#/lib/cn';
import type { Locale } from '#/ui/locale';

import { isValidLocaleTag, parsePlaceholders } from './engine';
import type { TextInputService } from './textInput.service';
import { KIND_STYLES, PART_ACCENTS } from './theme';
import type { EvaluatedPart } from './types';

export interface TranslatePanelProps {
  service: TextInputService;
  hasText: boolean;
  evaluated: readonly EvaluatedPart[];
  locale: Locale;
}

type TextInputState = TextInputService['state'];

const stateReferenceEquals = (previous: TextInputState, next: TextInputState) =>
  previous === next;

const selectTranslateMode = (state: TextInputState) => {
  const paths = decomposeSV(state.value);
  return {
    isPickingKey: paths.includes('translate.pickingKey'),
    isAddingLang: paths.includes('translate.addingLang'),
  };
};

const selectTranslateState = (state: TextInputState) => {
  const { context } = state;
  return {
    parts: context.parts,
    translatePartId: context.translatePartId,
    languages: context.languages,
    activeLang: context.activeLang,
    translations: context.translations,
  };
};

const SUGGESTED_LOCALES = [
  'fr-FR',
  'es-ES',
  'de-DE',
  'ja-JP',
  'en-US',
  'fr-CA',
  'pt-BR',
  'ar-EG',
] as const;

export function TranslatePanel({
  service,
  hasText,
  evaluated,
  locale,
}: TranslatePanelProps) {
  const baseId = useId();
  const overlayRootRef = useRef<HTMLDivElement>(null);

  const hooks = useService(service);
  const { isPickingKey, isAddingLang } = hooks.state({
    selector: selectTranslateMode,
    stateEquals: stateReferenceEquals,
  });
  const { parts, translatePartId, languages, activeLang, translations } =
    hooks.state({
      selector: selectTranslateState,
      stateEquals: stateReferenceEquals,
    });

  const [langDraft, setLangDraft] = useState('');
  const [langError, setLangError] = useState<'invalid' | 'duplicate' | null>(null);

  // Close machine-owned overlays on Escape or outside click
  useEffect(() => {
    if (!isPickingKey && !isAddingLang) return;

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        service.send('CLOSE_TRANSLATE_OVERLAYS');
        setLangDraft('');
        setLangError(null);
      }
    };

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        overlayRootRef.current &&
        target &&
        !overlayRootRef.current.contains(target)
      ) {
        service.send('CLOSE_TRANSLATE_OVERLAYS');
        setLangError(null);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [isAddingLang, isPickingKey, service]);

  const baseLang = languages[0] ?? 'en';
  const isBase = activeLang === baseLang;
  const availableSuggestions = SUGGESTED_LOCALES.filter(
    code => !languages.some(l => l.toLowerCase() === code.toLowerCase()),
  );

  const commitAddLang = (raw: string) => {
    const cleaned = raw.trim();
    if (!isValidLocaleTag(cleaned)) {
      setLangError('invalid');
      return;
    }
    if (languages.some(l => l.toLowerCase() === cleaned.toLowerCase())) {
      setLangError('duplicate');
      return;
    }
    service.send({ type: 'ADD_LANG', payload: { lang: cleaned } });
    setLangDraft('');
    setLangError(null);
  };

  const handleAddKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      commitAddLang(langDraft);
    } else if (event.key === 'Escape') {
      service.send('CLOSE_TRANSLATE_OVERLAYS');
      setLangDraft('');
      setLangError(null);
    }
  };

  if (!hasText) {
    return (
      <div className='text-mono-comment flex h-full items-center justify-center px-6 text-center font-mono text-sm'>
        {translate('translate.emptyHint').to(locale)}
      </div>
    );
  }

  const activePartIndex = Math.max(
    0,
    parts.findIndex(p => p.id === translatePartId),
  );
  const activePart = parts[activePartIndex] ?? parts[0];
  if (!activePart) return null;

  const accent = PART_ACCENTS[activePartIndex % PART_ACCENTS.length];
  const evalItem = evaluated.find(e => e.partId === activePart.id);
  const currentValue = translations[activeLang]?.[activePart.id] ?? '';
  const basePlaceholders = parsePlaceholders(activePart.text).filter(
    ph => ph.kind !== 'invalid',
  );

  const addInputId = `${baseId}-add-lang`;
  const addErrId = `${baseId}-add-lang-err`;
  const listboxId = `${baseId}-key-listbox`;
  const fieldId = `${baseId}-tr-${activeLang}-${activePart.id}`;

  return (
    <div className='flex h-full flex-col'>
      {/* Top strip: custom key dropdown (machine-owned) + add-only languages */}
      <div
        ref={overlayRootRef}
        className='border-mono-line/70 bg-mono-panel/45 relative flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5'
      >
        {/* Custom Key Dropdown — selects ONE key at a time */}
        <div className='relative'>
          <button
            type='button'
            aria-label={translate('translate.selectKeyAria').to(locale)}
            aria-haspopup='listbox'
            aria-expanded={isPickingKey}
            aria-controls={listboxId}
            onClick={() => service.send('TOGGLE_KEY_DROPDOWN')}
            className={cn(
              'border-mono-line bg-mono-bg text-mono-fg hover:border-mono-strawberry-light/60 focus-visible:outline-mono-strawberry-light inline-flex min-h-7 cursor-pointer items-center gap-2 rounded-sm border px-2.5 py-1 font-mono text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
              isPickingKey && 'border-mono-strawberry-light',
            )}
          >
            <span
              className={cn(
                'inline-flex items-center rounded-xs border px-1.5 py-0.5 text-[10px] leading-none font-bold',
                accent.tag,
              )}
            >
              {activePart.key || `part_${activePartIndex + 1}`}
            </span>
            <span className='text-mono-comment text-[10px] font-normal'>
              {activePartIndex + 1}/{parts.length}
            </span>
            <ChevronDown
              aria-hidden='true'
              className={cn(
                'text-mono-comment h-3.5 w-3.5 transition-transform duration-150',
                isPickingKey && 'text-mono-strawberry-light rotate-180',
              )}
            />
          </button>

          {isPickingKey ? (
            <div
              id={listboxId}
              role='listbox'
              aria-label={translate('translate.selectKeyAria').to(locale)}
              className='border-mono-strawberry-light/60 bg-mono-panel absolute top-full left-0 z-30 mt-1.5 max-h-52 w-64 overflow-y-auto overscroll-contain rounded-sm border-2 p-1 shadow-[5px_5px_0_#191a15]'
            >
              {parts.map((part, idx) => {
                const partAccent = PART_ACCENTS[idx % PART_ACCENTS.length];
                const selected = part.id === activePart.id;
                const hasCustomTr =
                  !isBase && Boolean(translations[activeLang]?.[part.id]?.trim());
                return (
                  <button
                    key={part.id}
                    type='button'
                    role='option'
                    aria-selected={selected}
                    onClick={() =>
                      service.send({
                        type: 'SELECT_TRANSLATE_PART',
                        payload: { partId: part.id },
                      })
                    }
                    className={cn(
                      'focus-visible:outline-mono-strawberry-light flex w-full cursor-pointer items-center justify-between gap-2 rounded-xs px-2 py-1.5 text-left font-mono text-xs transition-colors outline-none focus-visible:outline-2',
                      selected
                        ? 'bg-mono-strawberry/18 text-mono-fg font-semibold'
                        : 'text-mono-dim hover:bg-mono-raise hover:text-mono-fg',
                    )}
                  >
                    <span className='flex min-w-0 items-center gap-2'>
                      <span
                        className={cn(
                          'shrink-0 rounded-xs border px-1.5 py-0.5 text-[10px] leading-none font-bold',
                          partAccent.tag,
                        )}
                      >
                        {part.key || `part_${idx + 1}`}
                      </span>
                      <span className='text-mono-comment truncate text-[11px]'>
                        {part.text}
                      </span>
                    </span>
                    <span className='flex shrink-0 items-center gap-1'>
                      {hasCustomTr ? (
                        <span
                          aria-hidden='true'
                          className='bg-mono-green h-1.5 w-1.5 rounded-full'
                        />
                      ) : null}
                      {selected ? (
                        <Check
                          aria-hidden='true'
                          className='text-mono-strawberry-light h-3.5 w-3.5'
                        />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Add-only language pills */}
        <div className='flex flex-wrap items-center gap-1.5'>
          {languages.map((lang, idx) => {
            const active = lang === activeLang;
            return (
              <button
                key={lang}
                type='button'
                aria-pressed={active}
                onClick={() =>
                  service.send({ type: 'SELECT_LANG', payload: { lang } })
                }
                className={cn(
                  'focus-visible:outline-mono-strawberry-light inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-sm border px-2 py-0.5 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
                  active
                    ? 'border-mono-cyan bg-mono-cyan/18 text-mono-fg shadow-[2px_2px_0_#191a15]'
                    : 'border-mono-line bg-mono-bg text-mono-dim hover:border-mono-cyan/50 hover:text-mono-fg',
                )}
              >
                <span>{lang}</span>
                {idx === 0 ? (
                  <span className='text-mono-comment text-[10px] font-normal'>
                    {translate('translate.baseBadge').to(locale)}
                  </span>
                ) : null}
              </button>
            );
          })}

          <button
            type='button'
            aria-expanded={isAddingLang}
            onClick={() => {
              service.send('TOGGLE_ADD_LANG');
              setLangError(null);
            }}
            className='border-mono-line bg-mono-bg text-mono-comment hover:border-mono-strawberry-light hover:text-mono-fg focus-visible:outline-mono-strawberry-light inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-sm border border-dashed px-2 py-0.5 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1'
          >
            <Plus aria-hidden='true' className='h-3.5 w-3.5' />
            <span>{translate('translate.addLang').to(locale)}</span>
          </button>
        </div>

        {/* Floating Add Language popover (machine-owned) */}
        {isAddingLang ? (
          <div className='border-mono-cyan/55 bg-mono-panel absolute top-full right-5 z-30 mt-1.5 w-[min(22rem,calc(100%-2.5rem))] space-y-2 rounded-sm border-2 p-2.5 shadow-[5px_5px_0_#191a15]'>
            <div className='flex flex-wrap items-center gap-1.5'>
              <label htmlFor={addInputId} className='sr-only'>
                {translate('translate.addLangAria').to(locale)}
              </label>
              <input
                id={addInputId}
                type='text'
                value={langDraft}
                autoCorrect='off'
                autoCapitalize='none'
                spellCheck={false}
                placeholder={translate('translate.addLangPlaceholder').to(locale)}
                aria-invalid={langError !== null}
                aria-describedby={langError ? addErrId : undefined}
                onChange={e => {
                  setLangDraft(e.target.value);
                  if (langError) setLangError(null);
                }}
                onKeyDown={handleAddKeyDown}
                className='border-mono-line bg-mono-bg text-mono-fg placeholder:text-mono-comment/50 focus-visible:border-mono-cyan focus-visible:outline-mono-cyan w-32 rounded-sm border px-2.5 py-1 font-mono text-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-1'
              />
              <button
                type='button'
                onClick={() => commitAddLang(langDraft)}
                className='border-mono-cyan/70 bg-mono-cyan/18 text-mono-cyan hover:bg-mono-cyan/28 focus-visible:outline-mono-strawberry-light min-h-7 cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1'
              >
                {translate('translate.addLangSubmit').to(locale)}
              </button>
            </div>

            {availableSuggestions.length > 0 ? (
              <div className='flex flex-wrap items-center gap-1'>
                {availableSuggestions.map(code => (
                  <button
                    key={code}
                    type='button'
                    onClick={() => commitAddLang(code)}
                    className='border-mono-line bg-mono-bg text-mono-dim hover:border-mono-cyan/60 hover:text-mono-fg focus-visible:outline-mono-strawberry-light min-h-6 cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1'
                  >
                    + {code}
                  </button>
                ))}
              </div>
            ) : null}

            {langError ? (
              <p
                id={addErrId}
                className='text-mono-strawberry-light flex items-center gap-1.5 font-mono text-xs'
              >
                <AlertCircle aria-hidden='true' className='h-3.5 w-3.5 shrink-0' />
                <span>
                  {langError === 'duplicate'
                    ? translate('translate.duplicateLang').to(locale)
                    : translate('translate.invalidLang').to(locale)}
                </span>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Single selected key translation body */}
      <div className='flex-1 space-y-3 overflow-x-hidden overflow-y-auto px-5 py-4'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <div className='flex items-center gap-2'>
            <span className='text-mono-comment font-mono text-[11px]'>
              {baseLang}:
            </span>
            {evalItem?.isFallback ? (
              <span className='border-mono-line bg-mono-panel text-mono-comment rounded-xs border px-1.5 py-0.5 font-mono text-[10px]'>
                {translate('translate.fallbackTag').to(locale)}
              </span>
            ) : null}
          </div>

          {!isBase && basePlaceholders.length > 0 ? (
            <div className='flex flex-wrap items-center gap-1'>
              <span className='text-mono-comment font-mono text-[10px]'>
                {translate('translate.insertTokenHint').to(locale)}
              </span>
              {basePlaceholders.map((ph, phIdx) => {
                const style = KIND_STYLES[ph.kind === 'invalid' ? 'plain' : ph.kind];
                return (
                  <button
                    key={`${ph.name}-${phIdx}`}
                    type='button'
                    onClick={() => {
                      const sep =
                        currentValue.length > 0 && !/\s$/.test(currentValue)
                          ? ' '
                          : '';
                      service.send({
                        type: 'SET_TRANSLATION',
                        payload: {
                          lang: activeLang,
                          partId: activePart.id,
                          value: `${currentValue}${sep}${ph.raw}`,
                        },
                      });
                    }}
                    className={cn(
                      'focus-visible:outline-mono-strawberry-light cursor-pointer rounded-xs border px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
                      style.inlineToken,
                    )}
                  >
                    {ph.raw}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Base text — strictly read-only */}
        <p className='border-mono-line/60 bg-mono-panel/40 text-mono-dim rounded-sm border px-3 py-2 font-sans text-sm leading-relaxed wrap-break-word whitespace-pre-wrap'>
          {activePart.text}
        </p>

        {isBase ? (
          <p className='text-mono-comment font-mono text-xs'>
            {translate('translate.readOnlyBaseHint').to(locale)}
          </p>
        ) : (
          <div>
            <label htmlFor={fieldId} className='sr-only'>
              {translate('translate.partInputAria', {
                key: activePart.key || `part_${activePartIndex + 1}`,
                lang: activeLang,
              }).to(locale)}
            </label>
            <textarea
              id={fieldId}
              rows={2}
              value={currentValue}
              placeholder={translate('translate.partInputPlaceholder', {
                key: activePart.key || `part_${activePartIndex + 1}`,
                lang: activeLang,
              }).to(locale)}
              onChange={e =>
                service.send({
                  type: 'SET_TRANSLATION',
                  payload: {
                    lang: activeLang,
                    partId: activePart.id,
                    value: e.target.value,
                  },
                })
              }
              className='border-mono-line bg-mono-panel/70 text-mono-fg placeholder:text-mono-comment/50 focus-visible:border-mono-cyan focus-visible:outline-mono-cyan block w-full resize-none rounded-sm border px-3 py-2 font-sans text-sm leading-relaxed transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-1'
            />
          </div>
        )}
      </div>
    </div>
  );
}
