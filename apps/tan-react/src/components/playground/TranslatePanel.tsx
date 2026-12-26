import { AlertCircle, Plus } from 'lucide-react';
import { useId, useState, type KeyboardEvent } from 'react';

import { translate } from '#/i18n/playground.i18n';
import { cn } from '#/lib/cn';
import type { Locale } from '#/ui/locale';

import { isValidLocaleTag, parsePlaceholders } from './engine';
import { KIND_STYLES, PART_ACCENTS } from './theme';
import type { EvaluatedPart, LocaleTranslationsMap, TextPart } from './types';

export interface TranslatePanelProps {
  parts: readonly TextPart[];
  hasText: boolean;
  languages: readonly string[];
  activeLang: string;
  translations: LocaleTranslationsMap;
  evaluated: readonly EvaluatedPart[];
  onSelectLang: (lang: string) => void;
  onAddLang: (lang: string) => void;
  onChangeTranslation: (lang: string, partId: string, value: string) => void;
  locale: Locale;
}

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
  parts,
  hasText,
  languages,
  activeLang,
  translations,
  evaluated,
  onSelectLang,
  onAddLang,
  onChangeTranslation,
  locale,
}: TranslatePanelProps) {
  const baseId = useId();
  const [adding, setAdding] = useState(false);
  const [langDraft, setLangDraft] = useState('');
  const [langError, setLangError] = useState<'invalid' | 'duplicate' | null>(null);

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
    onAddLang(cleaned);
    setLangDraft('');
    setLangError(null);
    setAdding(false);
  };

  const handleAddKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      commitAddLang(langDraft);
    } else if (event.key === 'Escape') {
      setAdding(false);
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

  const addInputId = `${baseId}-add-lang`;
  const addErrId = `${baseId}-add-lang-err`;

  return (
    <div className='divide-mono-line/70 divide-y'>
      {/* Add-only language strip (languages can be added, never deleted) */}
      <div className='bg-mono-panel/45 relative space-y-2 px-5 py-3'>
        <div className='flex flex-wrap items-center gap-1.5'>
          {languages.map((lang, idx) => {
            const active = lang === activeLang;
            return (
              <button
                key={lang}
                type='button'
                aria-pressed={active}
                onClick={() => onSelectLang(lang)}
                className={cn(
                  'focus-visible:outline-mono-strawberry-light inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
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
            aria-expanded={adding}
            onClick={() => {
              setAdding(prev => !prev);
              setLangError(null);
            }}
            className='border-mono-line bg-mono-bg text-mono-comment hover:border-mono-strawberry-light hover:text-mono-fg focus-visible:outline-mono-strawberry-light inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-sm border border-dashed px-2.5 py-1 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2'
          >
            <Plus aria-hidden='true' className='h-3.5 w-3.5' />
            <span>{translate('translate.addLang').to(locale)}</span>
          </button>
        </div>

        {adding ? (
          <div className='border-mono-cyan/55 bg-mono-panel absolute top-full left-5 z-20 mt-1.5 w-[min(24rem,calc(100%-2.5rem))] space-y-2 rounded-sm border-2 p-2.5 shadow-[5px_5px_0_#191a15]'>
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
                className='border-mono-line bg-mono-panel text-mono-fg placeholder:text-mono-comment/50 focus-visible:border-mono-cyan focus-visible:outline-mono-cyan w-36 rounded-sm border px-2.5 py-1 font-mono text-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-1'
              />
              <button
                type='button'
                onClick={() => commitAddLang(langDraft)}
                className='border-mono-cyan/70 bg-mono-cyan/18 text-mono-cyan hover:bg-mono-cyan/28 focus-visible:outline-mono-strawberry-light min-h-7 cursor-pointer rounded-sm border px-3 py-1 font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1'
              >
                {translate('translate.addLangSubmit').to(locale)}
              </button>

              {availableSuggestions.length > 0 ? (
                <div className='flex flex-wrap items-center gap-1'>
                  {availableSuggestions.map(code => (
                    <button
                      key={code}
                      type='button'
                      onClick={() => commitAddLang(code)}
                      className='border-mono-line bg-mono-panel text-mono-dim hover:border-mono-cyan/60 hover:text-mono-fg focus-visible:outline-mono-strawberry-light min-h-6 cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1'
                    >
                      + {code}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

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

        {isBase ? (
          <p className='text-mono-comment font-mono text-xs'>
            {translate('translate.readOnlyBaseHint').to(locale)}
          </p>
        ) : null}
      </div>

      {/* Per-part translation rows */}
      <div className='divide-mono-line/50 divide-y'>
        {parts.map((part, idx) => {
          const accent = PART_ACCENTS[idx % PART_ACCENTS.length];
          const evalItem = evaluated.find(e => e.partId === part.id);
          const currentValue = translations[activeLang]?.[part.id] ?? '';
          const fieldId = `${baseId}-tr-${activeLang}-${part.id}`;
          const basePlaceholders = parsePlaceholders(part.text).filter(
            ph => ph.kind !== 'invalid',
          );

          return (
            <div key={part.id} className='space-y-2 px-5 py-4'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div className='flex items-center gap-2'>
                  <span
                    className={cn(
                      'inline-flex items-center rounded-xs border px-1.5 py-0.5 font-mono text-[11px] font-bold',
                      accent.tag,
                    )}
                  >
                    {part.key || `part_${idx + 1}`}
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
                      const style =
                        KIND_STYLES[ph.kind === 'invalid' ? 'plain' : ph.kind];
                      return (
                        <button
                          key={`${ph.name}-${phIdx}`}
                          type='button'
                          onClick={() => {
                            const sep =
                              currentValue.length > 0 && !/\s$/.test(currentValue)
                                ? ' '
                                : '';
                            onChangeTranslation(
                              activeLang,
                              part.id,
                              `${currentValue}${sep}${ph.raw}`,
                            );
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
              <p className='text-mono-dim font-sans text-sm leading-relaxed break-words whitespace-pre-wrap'>
                {part.text}
              </p>

              {/* Translation input for added languages */}
              {!isBase ? (
                <div>
                  <label htmlFor={fieldId} className='sr-only'>
                    {translate('translate.partInputAria', {
                      key: part.key || `part_${idx + 1}`,
                      lang: activeLang,
                    }).to(locale)}
                  </label>
                  <textarea
                    id={fieldId}
                    rows={1}
                    value={currentValue}
                    placeholder={translate('translate.partInputPlaceholder', {
                      key: part.key || `part_${idx + 1}`,
                      lang: activeLang,
                    }).to(locale)}
                    onChange={e =>
                      onChangeTranslation(activeLang, part.id, e.target.value)
                    }
                    className='border-mono-line bg-mono-panel/70 text-mono-fg placeholder:text-mono-comment/50 focus-visible:border-mono-cyan focus-visible:outline-mono-cyan block field-sizing-content min-h-10 w-full resize-none rounded-sm border px-3 py-2 font-sans text-sm leading-relaxed transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-1'
                  />
                </div>
              ) : null}

              {/* Live @bemedev/i18n formatted output for this part */}
              {evalItem && evalItem.output !== part.text ? (
                <p className='text-mono-green font-mono text-xs'>
                  → {evalItem.output}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
