import { AlertCircle, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { translate } from '#/i18n/playground.i18n';
import { cn } from '#/lib/cn';
import type { Locale } from '#/ui/locale';

import {
  PLURAL_RULES,
  TYPED_PARAM_KINDS,
  buildPartOptions,
  changeParamKindInPart,
  createDefaultParamSpec,
  makeId,
  removeParamFromPart,
  renameParamInPart,
} from './engine';
import { KIND_STYLES } from './theme';
import type {
  CurrencyDisplay,
  DateOptionConfig,
  DateStyleOption,
  ListOptionConfig,
  NumberNotation,
  NumberStyle,
  ParamSpec,
  TextPart,
} from './types';

export interface ParamOptionsMenuProps {
  part: TextPart;
  paramName: string;
  onClose: () => void;
  onSelectParam: (nextName: string | null) => void;
  onChangePart: (nextPart: TextPart) => void;
  locale: Locale;
}

const INPUT_CLASS =
  'border-mono-line bg-mono-bg text-mono-fg focus-visible:border-mono-strawberry-light focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-mono-strawberry-light w-full rounded-xs border px-2 py-1 font-mono text-[11px] transition-colors outline-none';

const SELECT_CLASS =
  'border-mono-line bg-mono-bg text-mono-fg focus-visible:border-mono-strawberry-light focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-mono-strawberry-light w-full cursor-pointer rounded-xs border px-1.5 py-1 font-mono text-[11px] transition-colors outline-none';

const NUMBER_STYLES: readonly NumberStyle[] = [
  'decimal',
  'currency',
  'percent',
  'unit',
];

const NUMBER_NOTATIONS: readonly NumberNotation[] = [
  'standard',
  'compact',
  'scientific',
  'engineering',
];

const CURRENCY_DISPLAYS: readonly CurrencyDisplay[] = [
  'symbol',
  'narrowSymbol',
  'code',
  'name',
];

const COMMON_UNITS = [
  'kilometer',
  'meter',
  'kilogram',
  'celsius',
  'byte',
  'megabyte',
  'hour',
  'minute',
  'percent',
] as const;

const DATE_STYLES: readonly DateStyleOption[] = [
  '',
  'full',
  'long',
  'medium',
  'short',
];

const LIST_TYPES: ReadonlyArray<ListOptionConfig['type']> = [
  'conjunction',
  'disjunction',
  'unit',
];

const LIST_STYLES: ReadonlyArray<ListOptionConfig['style']> = [
  'long',
  'short',
  'narrow',
];

const LIST_MATCHERS: ReadonlyArray<ListOptionConfig['localeMatcher']> = [
  'best fit',
  'lookup',
];

/**
 * Compact floating (`position: absolute`) `ParseOptionType` inspector menu.
 * Opens above the bottom Select bar without shifting or resizing the layout.
 */
export function ParamOptionsMenu({
  part,
  paramName,
  onClose,
  onSelectParam,
  onChangePart,
  locale,
}: ParamOptionsMenuProps) {
  const baseId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const activeSpec: ParamSpec =
    part.params[paramName] ?? createDefaultParamSpec(paramName, 'number');

  const [nameDraft, setNameDraft] = useState(paramName);
  const [nameInvalid, setNameInvalid] = useState(false);

  useEffect(() => {
    setNameDraft(paramName);
    setNameInvalid(false);
  }, [paramName, part.id]);

  // Close on Escape or outside pointer-down
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        panelRef.current &&
        target &&
        !panelRef.current.contains(target) &&
        !target.closest('[data-param-trigger="true"]')
      ) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [onClose]);

  const kindsLabels = translate('kinds').to(locale);
  const numberLabels = translate('options.number').to(locale);
  const pluralLabels = translate('options.plural').to(locale);
  const dateLabels = translate('options.date').to(locale);
  const listLabels = translate('options.list').to(locale);

  const updateSpec = (updater: (spec: ParamSpec) => ParamSpec) => {
    const nextSpec = updater(activeSpec);
    onChangePart({
      ...part,
      params: { ...part.params, [activeSpec.name]: nextSpec },
    });
  };

  const commitRename = () => {
    const trimmed = nameDraft.trim();
    if (trimmed === activeSpec.name) {
      setNameInvalid(false);
      return;
    }
    const renamed = renameParamInPart(part, activeSpec.name, trimmed);
    if (!renamed) {
      setNameInvalid(true);
      return;
    }
    setNameInvalid(false);
    onChangePart(renamed);
    onSelectParam(trimmed);
  };

  const handleRenameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      commitRename();
    } else if (event.key === 'Escape') {
      setNameDraft(activeSpec.name);
      setNameInvalid(false);
    }
  };

  const fullOptions = buildPartOptions(part);
  const activeOptionSlice =
    activeSpec.kind !== 'plain'
      ? {
          [activeSpec.kind]: {
            [activeSpec.name]:
              (
                fullOptions[activeSpec.kind] as Record<string, unknown> | undefined
              )?.[activeSpec.name] ?? {},
          },
        }
      : null;

  const pluralMissingToken =
    activeSpec.kind === 'plural' && !activeSpec.plural.forms.other.includes('{?}');

  const renameInputId = `${baseId}-param-name`;
  const renameErrId = `${baseId}-param-name-err`;
  const sampleInputId = `${baseId}-sample`;
  const kindStyle = KIND_STYLES[activeSpec.kind];

  return (
    <div
      ref={panelRef}
      role='dialog'
      aria-label={`${translate('options.title').to(locale)}: ${activeSpec.name}`}
      className='border-mono-strawberry-light/60 bg-mono-panel absolute right-3 bottom-full z-30 mb-2 w-[min(23rem,calc(100%-1.5rem))] overflow-hidden rounded-md border-2 shadow-[6px_6px_0_#191a15]'
    >
      {/* Compact menu header */}
      <div className='border-mono-line bg-mono-bg/90 flex items-center justify-between gap-2 border-b px-3 py-2'>
        <span
          className={cn(
            'inline-flex items-center rounded-xs border px-1.5 py-0.5 font-mono text-[11px] font-bold',
            kindStyle.inlineToken,
          )}
        >
          {activeSpec.kind === 'plain'
            ? `{${activeSpec.name}}`
            : `{${activeSpec.name}:${activeSpec.kind}}`}
        </span>

        <div className='flex items-center gap-1'>
          <button
            type='button'
            onClick={() => {
              const next = removeParamFromPart(part, activeSpec.name);
              onChangePart(next);
              onSelectParam(null);
              onClose();
            }}
            aria-label={translate('options.removeParamAria', {
              param: activeSpec.name,
            }).to(locale)}
            className='border-mono-line bg-mono-panel text-mono-comment hover:border-mono-strawberry-light hover:text-mono-strawberry-light focus-visible:outline-mono-strawberry-light inline-flex size-6 cursor-pointer items-center justify-center rounded-xs border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1'
          >
            <Trash2 aria-hidden='true' className='h-3 w-3' />
          </button>

          <button
            type='button'
            onClick={onClose}
            aria-label={translate('editor.closeOptionsAria').to(locale)}
            className='border-mono-line bg-mono-panel text-mono-comment hover:border-mono-fg/60 hover:text-mono-fg focus-visible:outline-mono-strawberry-light inline-flex size-6 cursor-pointer items-center justify-center rounded-xs border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1'
          >
            <X aria-hidden='true' className='h-3.5 w-3.5' />
          </button>
        </div>
      </div>

      {/* Scrollable compact body */}
      <div className='max-h-80 space-y-2.5 overflow-y-auto overscroll-contain p-3'>
        {/* Name + Live test value */}
        <div className='grid grid-cols-2 gap-2'>
          <div className='space-y-1'>
            <label
              htmlFor={renameInputId}
              className='text-mono-comment block font-mono text-[10px]'
            >
              {translate('options.paramName').to(locale)}
            </label>
            <input
              id={renameInputId}
              type='text'
              value={nameDraft}
              autoCorrect='off'
              autoCapitalize='none'
              spellCheck={false}
              aria-invalid={nameInvalid}
              aria-describedby={nameInvalid ? renameErrId : undefined}
              onChange={e => {
                setNameDraft(e.target.value);
                if (nameInvalid) setNameInvalid(false);
              }}
              onBlur={commitRename}
              onKeyDown={handleRenameKeyDown}
              className={cn(
                INPUT_CLASS,
                nameInvalid && 'border-mono-strawberry-light',
              )}
            />
          </div>

          <div className='space-y-1'>
            <label
              htmlFor={sampleInputId}
              className='text-mono-comment block font-mono text-[10px]'
            >
              {translate('options.sampleValue').to(locale)}
            </label>
            {activeSpec.kind === 'plain' ? (
              <input
                id={sampleInputId}
                type='text'
                value={activeSpec.samples.plain}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    samples: { ...s.samples, plain: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            ) : activeSpec.kind === 'number' ? (
              <input
                id={sampleInputId}
                type='number'
                step='any'
                value={activeSpec.samples.number}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    samples: {
                      ...s.samples,
                      number: Number.isFinite(Number(e.target.value))
                        ? Number(e.target.value)
                        : 0,
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            ) : activeSpec.kind === 'plural' ? (
              <div className='flex items-center gap-1'>
                <input
                  id={sampleInputId}
                  type='number'
                  min={0}
                  value={activeSpec.samples.plural}
                  onChange={e =>
                    updateSpec(s => ({
                      ...s,
                      samples: {
                        ...s.samples,
                        plural: Math.max(0, Number(e.target.value) || 0),
                      },
                    }))
                  }
                  className={INPUT_CLASS}
                />
                {[0, 1, 5].map(preset => (
                  <button
                    key={preset}
                    type='button'
                    onClick={() =>
                      updateSpec(s => ({
                        ...s,
                        samples: { ...s.samples, plural: preset },
                      }))
                    }
                    className={cn(
                      'border-mono-line bg-mono-bg hover:border-mono-green focus-visible:outline-mono-strawberry-light size-6 shrink-0 cursor-pointer rounded-xs border font-mono text-[10px] transition-colors focus-visible:outline-2',
                      activeSpec.samples.plural === preset
                        ? 'border-mono-green bg-mono-green/20 text-mono-green font-bold'
                        : 'text-mono-comment',
                    )}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            ) : activeSpec.kind === 'date' ? (
              <input
                id={sampleInputId}
                type='date'
                value={activeSpec.samples.date}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    samples: { ...s.samples, date: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            ) : activeSpec.kind === 'list' ? (
              <input
                id={sampleInputId}
                type='text'
                value={activeSpec.samples.list}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    samples: { ...s.samples, list: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            ) : (
              <select
                id={sampleInputId}
                value={activeSpec.samples.enum}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    samples: { ...s.samples, enum: e.target.value },
                  }))
                }
                className={SELECT_CLASS}
              >
                {activeSpec.enum.entries
                  .filter(entry => entry.key.trim().length > 0)
                  .map(entry => (
                    <option
                      key={entry.id}
                      value={entry.key.trim()}
                      className='bg-mono-panel'
                    >
                      {entry.key.trim()}
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>

        {nameInvalid ? (
          <p
            id={renameErrId}
            className='text-mono-strawberry-light flex items-center gap-1 font-mono text-[10px]'
          >
            <AlertCircle aria-hidden='true' className='h-3 w-3 shrink-0' />
            <span>{translate('validation.invalidParamName').to(locale)}</span>
          </p>
        ) : null}

        {/* Type switcher */}
        <div className='flex flex-wrap items-center gap-1'>
          {TYPED_PARAM_KINDS.map(kind => {
            const style = KIND_STYLES[kind];
            const active = activeSpec.kind === kind;
            return (
              <button
                key={kind}
                type='button'
                aria-pressed={active}
                onClick={() =>
                  onChangePart(changeParamKindInPart(part, activeSpec.name, kind))
                }
                className={cn(
                  'focus-visible:outline-mono-strawberry-light min-h-6 cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-2',
                  active ? style.pillActive : style.pill,
                )}
              >
                {kindsLabels[kind]}
              </button>
            );
          })}
        </div>

        {/* ParseOptionType specific compact fields */}
        {activeSpec.kind === 'number' ? (
          <div className='border-mono-line/70 bg-mono-bg/60 grid grid-cols-2 gap-2 rounded-sm border p-2.5'>
            <div className='space-y-0.5'>
              <label
                htmlFor={`${baseId}-num-style`}
                className='text-mono-comment block font-mono text-[10px]'
              >
                {numberLabels.style}
              </label>
              <select
                id={`${baseId}-num-style`}
                value={activeSpec.number.style}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    number: { ...s.number, style: e.target.value as NumberStyle },
                  }))
                }
                className={SELECT_CLASS}
              >
                {NUMBER_STYLES.map(st => (
                  <option key={st} value={st} className='bg-mono-panel'>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {activeSpec.number.style === 'currency' ? (
              <>
                <div className='space-y-0.5'>
                  <label
                    htmlFor={`${baseId}-num-currency`}
                    className='text-mono-comment block font-mono text-[10px]'
                  >
                    {numberLabels.currency}
                  </label>
                  <input
                    id={`${baseId}-num-currency`}
                    type='text'
                    maxLength={3}
                    autoCorrect='off'
                    autoCapitalize='characters'
                    spellCheck={false}
                    value={activeSpec.number.currency}
                    onChange={e =>
                      updateSpec(s => ({
                        ...s,
                        number: {
                          ...s.number,
                          currency: e.target.value.toUpperCase(),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className='space-y-0.5'>
                  <label
                    htmlFor={`${baseId}-num-curr-disp`}
                    className='text-mono-comment block font-mono text-[10px]'
                  >
                    {numberLabels.currencyDisplay}
                  </label>
                  <select
                    id={`${baseId}-num-curr-disp`}
                    value={activeSpec.number.currencyDisplay}
                    onChange={e =>
                      updateSpec(s => ({
                        ...s,
                        number: {
                          ...s.number,
                          currencyDisplay: e.target.value as CurrencyDisplay,
                        },
                      }))
                    }
                    className={SELECT_CLASS}
                  >
                    {CURRENCY_DISPLAYS.map(d => (
                      <option key={d} value={d} className='bg-mono-panel'>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : null}

            {activeSpec.number.style === 'unit' ? (
              <div className='space-y-0.5'>
                <label
                  htmlFor={`${baseId}-num-unit`}
                  className='text-mono-comment block font-mono text-[10px]'
                >
                  {numberLabels.unit}
                </label>
                <select
                  id={`${baseId}-num-unit`}
                  value={activeSpec.number.unit}
                  onChange={e =>
                    updateSpec(s => ({
                      ...s,
                      number: { ...s.number, unit: e.target.value },
                    }))
                  }
                  className={SELECT_CLASS}
                >
                  {COMMON_UNITS.map(u => (
                    <option key={u} value={u} className='bg-mono-panel'>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className='space-y-0.5'>
              <label
                htmlFor={`${baseId}-num-notation`}
                className='text-mono-comment block font-mono text-[10px]'
              >
                {numberLabels.notation}
              </label>
              <select
                id={`${baseId}-num-notation`}
                value={activeSpec.number.notation}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    number: {
                      ...s.number,
                      notation: e.target.value as NumberNotation,
                    },
                  }))
                }
                className={SELECT_CLASS}
              >
                {NUMBER_NOTATIONS.map(n => (
                  <option key={n} value={n} className='bg-mono-panel'>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className='space-y-0.5'>
              <label
                htmlFor={`${baseId}-num-minfrac`}
                className='text-mono-comment block font-mono text-[10px]'
              >
                {numberLabels.minFraction}
              </label>
              <input
                id={`${baseId}-num-minfrac`}
                type='number'
                min={0}
                max={20}
                placeholder={numberLabels.autoPlaceholder}
                value={activeSpec.number.minimumFractionDigits}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    number: { ...s.number, minimumFractionDigits: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className='space-y-0.5'>
              <label
                htmlFor={`${baseId}-num-maxfrac`}
                className='text-mono-comment block font-mono text-[10px]'
              >
                {numberLabels.maxFraction}
              </label>
              <input
                id={`${baseId}-num-maxfrac`}
                type='number'
                min={0}
                max={20}
                placeholder={numberLabels.autoPlaceholder}
                value={activeSpec.number.maximumFractionDigits}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    number: { ...s.number, maximumFractionDigits: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className='col-span-2 flex items-center gap-2 pt-0.5'>
              <input
                id={`${baseId}-num-grouping`}
                type='checkbox'
                checked={activeSpec.number.useGrouping}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    number: { ...s.number, useGrouping: e.target.checked },
                  }))
                }
                className='accent-mono-cyan h-3.5 w-3.5 cursor-pointer'
              />
              <label
                htmlFor={`${baseId}-num-grouping`}
                className='text-mono-dim cursor-pointer font-mono text-[11px]'
              >
                {numberLabels.useGrouping}
              </label>
            </div>
          </div>
        ) : null}

        {activeSpec.kind === 'plural' ? (
          <div className='border-mono-line/70 bg-mono-bg/60 space-y-2 rounded-sm border p-2.5'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <div className='flex items-center gap-1'>
                {(['cardinal', 'ordinal'] as const).map(ruleType => (
                  <button
                    key={ruleType}
                    type='button'
                    aria-pressed={activeSpec.plural.type === ruleType}
                    onClick={() =>
                      updateSpec(s => ({
                        ...s,
                        plural: { ...s.plural, type: ruleType },
                      }))
                    }
                    className={cn(
                      'focus-visible:outline-mono-strawberry-light min-h-6 cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-2',
                      activeSpec.plural.type === ruleType
                        ? 'border-mono-green bg-mono-green/20 text-mono-green'
                        : 'border-mono-line bg-mono-bg text-mono-comment hover:text-mono-fg',
                    )}
                  >
                    {pluralLabels[ruleType]}
                  </button>
                ))}
              </div>

              <div className='flex items-center gap-1.5'>
                <input
                  id={`${baseId}-plural-fmt`}
                  type='checkbox'
                  checked={activeSpec.plural.useFormatter}
                  onChange={e =>
                    updateSpec(s => ({
                      ...s,
                      plural: { ...s.plural, useFormatter: e.target.checked },
                    }))
                  }
                  className='accent-mono-green h-3.5 w-3.5 cursor-pointer'
                />
                <label
                  htmlFor={`${baseId}-plural-fmt`}
                  className='text-mono-dim cursor-pointer font-mono text-[10px]'
                >
                  {pluralLabels.useFormatter}
                </label>
              </div>
            </div>

            <div className='grid grid-cols-2 gap-1.5'>
              {PLURAL_RULES.map(rule => {
                const isOther = rule === 'other';
                const fieldId = `${baseId}-plural-${rule}`;
                return (
                  <div key={rule} className='space-y-0.5'>
                    <label
                      htmlFor={fieldId}
                      className={cn(
                        'block font-mono text-[10px]',
                        isOther
                          ? 'text-mono-green font-semibold'
                          : 'text-mono-comment',
                      )}
                    >
                      {isOther ? pluralLabels.otherRequired : rule}
                    </label>
                    <input
                      id={fieldId}
                      type='text'
                      value={activeSpec.plural.forms[rule]}
                      placeholder={
                        isOther ? '{?} items' : pluralLabels.optionalPlaceholder
                      }
                      aria-invalid={isOther && pluralMissingToken}
                      onChange={e =>
                        updateSpec(s => ({
                          ...s,
                          plural: {
                            ...s.plural,
                            forms: { ...s.plural.forms, [rule]: e.target.value },
                          },
                        }))
                      }
                      className={cn(
                        INPUT_CLASS,
                        isOther && pluralMissingToken && 'border-mono-yellow',
                      )}
                    />
                  </div>
                );
              })}
            </div>

            {pluralMissingToken ? (
              <p className='text-mono-yellow flex items-center gap-1 font-mono text-[10px]'>
                <AlertCircle aria-hidden='true' className='h-3 w-3 shrink-0' />
                <span>
                  {translate('validation.pluralOtherMissing', { token: '{?}' }).to(
                    locale,
                  )}
                </span>
              </p>
            ) : null}

            {activeSpec.plural.useFormatter ? (
              <div className='border-mono-line/70 grid grid-cols-2 gap-2 border-t pt-2'>
                <div className='space-y-0.5'>
                  <label
                    htmlFor={`${baseId}-plural-notation`}
                    className='text-mono-comment block font-mono text-[10px]'
                  >
                    {pluralLabels.formatterNotation}
                  </label>
                  <select
                    id={`${baseId}-plural-notation`}
                    value={activeSpec.plural.formatterNotation}
                    onChange={e =>
                      updateSpec(s => ({
                        ...s,
                        plural: {
                          ...s.plural,
                          formatterNotation: e.target.value as NumberNotation,
                        },
                      }))
                    }
                    className={SELECT_CLASS}
                  >
                    {NUMBER_NOTATIONS.map(n => (
                      <option key={n} value={n} className='bg-mono-panel'>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div className='flex items-end pb-1'>
                  <div className='flex items-center gap-1.5'>
                    <input
                      id={`${baseId}-plural-grp`}
                      type='checkbox'
                      checked={activeSpec.plural.formatterUseGrouping}
                      onChange={e =>
                        updateSpec(s => ({
                          ...s,
                          plural: {
                            ...s.plural,
                            formatterUseGrouping: e.target.checked,
                          },
                        }))
                      }
                      className='accent-mono-green h-3.5 w-3.5 cursor-pointer'
                    />
                    <label
                      htmlFor={`${baseId}-plural-grp`}
                      className='text-mono-dim cursor-pointer font-mono text-[10px]'
                    >
                      {pluralLabels.formatterGrouping}
                    </label>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {activeSpec.kind === 'date' ? (
          <div className='border-mono-line/70 bg-mono-bg/60 space-y-2 rounded-sm border p-2.5'>
            <div className='flex items-center gap-1'>
              {(['preset', 'parts'] as const).map(mode => (
                <button
                  key={mode}
                  type='button'
                  aria-pressed={activeSpec.date.mode === mode}
                  onClick={() =>
                    updateSpec(s => ({ ...s, date: { ...s.date, mode } }))
                  }
                  className={cn(
                    'focus-visible:outline-mono-strawberry-light min-h-6 cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-2',
                    activeSpec.date.mode === mode
                      ? 'border-mono-yellow bg-mono-yellow/20 text-mono-yellow'
                      : 'border-mono-line bg-mono-bg text-mono-comment hover:text-mono-fg',
                  )}
                >
                  {mode === 'preset' ? dateLabels.presetMode : dateLabels.partsMode}
                </button>
              ))}
            </div>

            {activeSpec.date.mode === 'preset' ? (
              <div className='grid grid-cols-2 gap-2'>
                <div className='space-y-0.5'>
                  <label
                    htmlFor={`${baseId}-date-style`}
                    className='text-mono-comment block font-mono text-[10px]'
                  >
                    {dateLabels.dateStyle}
                  </label>
                  <select
                    id={`${baseId}-date-style`}
                    value={activeSpec.date.dateStyle}
                    onChange={e =>
                      updateSpec(s => ({
                        ...s,
                        date: {
                          ...s.date,
                          dateStyle: e.target.value as DateStyleOption,
                        },
                      }))
                    }
                    className={SELECT_CLASS}
                  >
                    {DATE_STYLES.map(st => (
                      <option
                        key={st || 'none'}
                        value={st}
                        className='bg-mono-panel'
                      >
                        {st || dateLabels.none}
                      </option>
                    ))}
                  </select>
                </div>

                <div className='space-y-0.5'>
                  <label
                    htmlFor={`${baseId}-date-time`}
                    className='text-mono-comment block font-mono text-[10px]'
                  >
                    {dateLabels.timeStyle}
                  </label>
                  <select
                    id={`${baseId}-date-time`}
                    value={activeSpec.date.timeStyle}
                    onChange={e =>
                      updateSpec(s => ({
                        ...s,
                        date: {
                          ...s.date,
                          timeStyle: e.target.value as DateStyleOption,
                        },
                      }))
                    }
                    className={SELECT_CLASS}
                  >
                    {DATE_STYLES.map(st => (
                      <option
                        key={st || 'none'}
                        value={st}
                        className='bg-mono-panel'
                      >
                        {st || dateLabels.none}
                      </option>
                    ))}
                  </select>
                </div>

                <div className='col-span-2 space-y-0.5'>
                  <label
                    htmlFor={`${baseId}-date-h12`}
                    className='text-mono-comment block font-mono text-[10px]'
                  >
                    {dateLabels.hour12}
                  </label>
                  <select
                    id={`${baseId}-date-h12`}
                    value={activeSpec.date.hour12}
                    onChange={e =>
                      updateSpec(s => ({
                        ...s,
                        date: {
                          ...s.date,
                          hour12: e.target.value as DateOptionConfig['hour12'],
                        },
                      }))
                    }
                    className={SELECT_CLASS}
                  >
                    <option value='auto' className='bg-mono-panel'>
                      {dateLabels.auto}
                    </option>
                    <option value='true' className='bg-mono-panel'>
                      {dateLabels.yes}
                    </option>
                    <option value='false' className='bg-mono-panel'>
                      {dateLabels.no}
                    </option>
                  </select>
                </div>
              </div>
            ) : (
              <div className='grid grid-cols-2 gap-1.5'>
                {(
                  [
                    {
                      field: 'weekday',
                      label: dateLabels.weekday,
                      values: ['', 'long', 'short', 'narrow'],
                    },
                    {
                      field: 'year',
                      label: dateLabels.year,
                      values: ['', 'numeric', '2-digit'],
                    },
                    {
                      field: 'month',
                      label: dateLabels.month,
                      values: ['', 'long', 'short', 'narrow', 'numeric', '2-digit'],
                    },
                    {
                      field: 'day',
                      label: dateLabels.day,
                      values: ['', 'numeric', '2-digit'],
                    },
                    {
                      field: 'hour',
                      label: dateLabels.hour,
                      values: ['', 'numeric', '2-digit'],
                    },
                    {
                      field: 'minute',
                      label: dateLabels.minute,
                      values: ['', 'numeric', '2-digit'],
                    },
                  ] as const
                ).map(({ field, label, values }) => (
                  <div key={field} className='space-y-0.5'>
                    <label
                      htmlFor={`${baseId}-date-${field}`}
                      className='text-mono-comment block font-mono text-[10px]'
                    >
                      {label}
                    </label>
                    <select
                      id={`${baseId}-date-${field}`}
                      value={activeSpec.date[field]}
                      onChange={e =>
                        updateSpec(s => ({
                          ...s,
                          date: { ...s.date, [field]: e.target.value },
                        }))
                      }
                      className={SELECT_CLASS}
                    >
                      {values.map(val => (
                        <option
                          key={val || 'none'}
                          value={val}
                          className='bg-mono-panel'
                        >
                          {val || dateLabels.none}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {activeSpec.kind === 'list' ? (
          <div className='border-mono-line/70 bg-mono-bg/60 grid grid-cols-2 gap-2 rounded-sm border p-2.5'>
            <div className='space-y-0.5'>
              <label
                htmlFor={`${baseId}-list-type`}
                className='text-mono-comment block font-mono text-[10px]'
              >
                {listLabels.type}
              </label>
              <select
                id={`${baseId}-list-type`}
                value={activeSpec.list.type}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    list: {
                      ...s.list,
                      type: e.target.value as ListOptionConfig['type'],
                    },
                  }))
                }
                className={SELECT_CLASS}
              >
                {LIST_TYPES.map(t => (
                  <option key={t} value={t} className='bg-mono-panel'>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className='space-y-0.5'>
              <label
                htmlFor={`${baseId}-list-style`}
                className='text-mono-comment block font-mono text-[10px]'
              >
                {listLabels.style}
              </label>
              <select
                id={`${baseId}-list-style`}
                value={activeSpec.list.style}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    list: {
                      ...s.list,
                      style: e.target.value as ListOptionConfig['style'],
                    },
                  }))
                }
                className={SELECT_CLASS}
              >
                {LIST_STYLES.map(st => (
                  <option key={st} value={st} className='bg-mono-panel'>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className='col-span-2 space-y-0.5'>
              <label
                htmlFor={`${baseId}-list-matcher`}
                className='text-mono-comment block font-mono text-[10px]'
              >
                {listLabels.localeMatcher}
              </label>
              <select
                id={`${baseId}-list-matcher`}
                value={activeSpec.list.localeMatcher}
                onChange={e =>
                  updateSpec(s => ({
                    ...s,
                    list: {
                      ...s.list,
                      localeMatcher: e.target
                        .value as ListOptionConfig['localeMatcher'],
                    },
                  }))
                }
                className={SELECT_CLASS}
              >
                {LIST_MATCHERS.map(m => (
                  <option key={m} value={m} className='bg-mono-panel'>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : null}

        {activeSpec.kind === 'enum' ? (
          <div className='border-mono-line/70 bg-mono-bg/60 space-y-2 rounded-sm border p-2.5'>
            <div className='flex items-center justify-between gap-2'>
              <span className='text-mono-comment font-mono text-[10px]'>
                {translate('options.enum.entriesLabel').to(locale)}
              </span>
              <button
                type='button'
                onClick={() =>
                  updateSpec(s => ({
                    ...s,
                    enum: {
                      entries: [
                        ...s.enum.entries,
                        {
                          id: makeId('enum'),
                          key: `variant_${s.enum.entries.length + 1}`,
                          value: `Variant ${s.enum.entries.length + 1}`,
                        },
                      ],
                    },
                  }))
                }
                className='border-mono-purple/50 bg-mono-purple/12 text-mono-purple hover:bg-mono-purple/22 focus-visible:outline-mono-strawberry-light inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-xs border px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors focus-visible:outline-2'
              >
                <Plus aria-hidden='true' className='h-3 w-3' />
                <span>{translate('options.enum.addVariant').to(locale)}</span>
              </button>
            </div>

            <div className='space-y-1.5'>
              {activeSpec.enum.entries.map(entry => (
                <div
                  key={entry.id}
                  className='grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] items-center gap-1.5'
                >
                  <input
                    type='text'
                    aria-label={translate('options.enum.keyAria').to(locale)}
                    autoCorrect='off'
                    autoCapitalize='none'
                    spellCheck={false}
                    placeholder={translate('options.enum.keyPlaceholder').to(locale)}
                    value={entry.key}
                    onChange={e => {
                      const nextKey = e.target.value;
                      updateSpec(s => ({
                        ...s,
                        enum: {
                          entries: s.enum.entries.map(item =>
                            item.id === entry.id ? { ...item, key: nextKey } : item,
                          ),
                        },
                        samples:
                          s.samples.enum === entry.key
                            ? { ...s.samples, enum: nextKey }
                            : s.samples,
                      }));
                    }}
                    className={INPUT_CLASS}
                  />
                  <input
                    type='text'
                    aria-label={translate('options.enum.valueAria').to(locale)}
                    placeholder={translate('options.enum.valuePlaceholder').to(
                      locale,
                    )}
                    value={entry.value}
                    onChange={e =>
                      updateSpec(s => ({
                        ...s,
                        enum: {
                          entries: s.enum.entries.map(item =>
                            item.id === entry.id
                              ? { ...item, value: e.target.value }
                              : item,
                          ),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                  <button
                    type='button'
                    aria-disabled={activeSpec.enum.entries.length <= 1}
                    aria-label={translate('options.enum.removeVariantAria', {
                      key: entry.key || 'variant',
                    }).to(locale)}
                    onClick={() => {
                      if (activeSpec.enum.entries.length <= 1) return;
                      updateSpec(s => {
                        const remaining = s.enum.entries.filter(
                          item => item.id !== entry.id,
                        );
                        return {
                          ...s,
                          enum: { entries: remaining },
                          samples:
                            s.samples.enum === entry.key
                              ? {
                                  ...s.samples,
                                  enum: remaining[0]?.key.trim() ?? '',
                                }
                              : s.samples,
                        };
                      });
                    }}
                    className={cn(
                      'border-mono-line bg-mono-bg text-mono-comment focus-visible:outline-mono-strawberry-light inline-flex size-6 items-center justify-center rounded-xs border transition-colors focus-visible:outline-2',
                      activeSpec.enum.entries.length <= 1
                        ? 'cursor-not-allowed opacity-40'
                        : 'hover:border-mono-strawberry-light hover:text-mono-strawberry-light cursor-pointer',
                    )}
                  >
                    <X aria-hidden='true' className='h-3 w-3' />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeOptionSlice ? (
          <pre className='border-mono-line/60 bg-mono-ink/70 text-mono-dim overflow-x-auto rounded-xs border px-2.5 py-1.5 font-mono text-[10px] leading-relaxed'>
            <code>{JSON.stringify(activeOptionSlice, null, 2)}</code>
          </pre>
        ) : null}
      </div>
    </div>
  );
}
