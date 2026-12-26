import type { ListFormatOptions, PluralRule, PluralRuleType } from '@bemedev/i18n';

/**
 * The five typed option kinds in `@bemedev/i18n`'s `ParseOptionType`.
 */
export type TypedParamKind = 'number' | 'plural' | 'date' | 'list' | 'enum';

/**
 * Parameter placeholder kinds: untyped string interpolation or a typed
 * `ParseOptionType` formatter.
 */
export type ParamKind = 'plain' | TypedParamKind;

export type EditorMode = 'edit' | 'slice' | 'select' | 'translate';

export type NumberStyle = 'decimal' | 'currency' | 'percent' | 'unit';
export type NumberNotation = 'standard' | 'scientific' | 'engineering' | 'compact';
export type CurrencyDisplay = 'symbol' | 'narrowSymbol' | 'code' | 'name';

export type NumberOptionConfig = {
  style: NumberStyle;
  currency: string;
  currencyDisplay: CurrencyDisplay;
  unit: string;
  notation: NumberNotation;
  minimumFractionDigits: string;
  maximumFractionDigits: string;
  useGrouping: boolean;
};

export type PluralOptionConfig = {
  type: PluralRuleType;
  forms: Record<PluralRule, string>;
  useFormatter: boolean;
  formatterNotation: NumberNotation;
  formatterUseGrouping: boolean;
};

export type DateStyleOption = '' | 'full' | 'long' | 'medium' | 'short';
export type DatePartMode = 'preset' | 'parts';

export type DateOptionConfig = {
  mode: DatePartMode;
  dateStyle: DateStyleOption;
  timeStyle: DateStyleOption;
  weekday: '' | 'long' | 'short' | 'narrow';
  year: '' | 'numeric' | '2-digit';
  month: '' | 'long' | 'short' | 'narrow' | 'numeric' | '2-digit';
  day: '' | 'numeric' | '2-digit';
  hour: '' | 'numeric' | '2-digit';
  minute: '' | 'numeric' | '2-digit';
  hour12: 'auto' | 'true' | 'false';
};

export type ListOptionConfig = {
  type: NonNullable<ListFormatOptions['type']>;
  style: NonNullable<ListFormatOptions['style']>;
  localeMatcher: NonNullable<ListFormatOptions['localeMatcher']>;
};

export type EnumEntry = { id: string; key: string; value: string };

export type EnumOptionConfig = { entries: EnumEntry[] };

export type ParamSpec = {
  name: string;
  kind: ParamKind;
  number: NumberOptionConfig;
  plural: PluralOptionConfig;
  date: DateOptionConfig;
  list: ListOptionConfig;
  enum: EnumOptionConfig;
  samples: {
    plain: string;
    number: number;
    plural: number;
    date: string;
    list: string;
    enum: string;
  };
};

export type TextPart = {
  id: string;
  /** Flat or dotted string key; defaults to `part_1`, `part_2`, ... */
  key: string;
  /** Template text of this slice (excluding the whitespace cut after it). */
  text: string;
  /** Exact whitespace between this slice and the next slice (preserved across edit/slice/merge). */
  trailingSpace: string;
  params: Record<string, ParamSpec>;
};

/**
 * Per-language overrides keyed by `[locale][partId] = translatedTemplate`.
 */
export type LocaleTranslationsMap = Record<string, Record<string, string>>;

export type KeyValidationCode =
  | 'empty'
  | 'array'
  | 'numeric'
  | 'format'
  | 'duplicate'
  | 'conflict';

export interface KeyValidationIssue {
  code: KeyValidationCode;
  conflictWith?: string;
}

export interface ParsedPlaceholder {
  raw: string;
  name: string;
  rawType?: string;
  kind: ParamKind | 'invalid';
  start: number;
  end: number;
}

export type SliceToken =
  | { type: 'word'; value: string; start: number; end: number }
  | {
      type: 'space';
      value: string;
      start: number;
      end: number;
      /** True only when slicing here yields non-empty text on both sides. */
      sliceable: boolean;
    }
  | {
      type: 'placeholder';
      value: string;
      name: string;
      kind: ParamKind | 'invalid';
      start: number;
      end: number;
    };

export interface EvaluatedPart {
  partId: string;
  key: string;
  trailingSpace: string;
  keyIssue?: KeyValidationIssue;
  output: string;
  isFallback: boolean;
  error?: string;
  placeholders: ParsedPlaceholder[];
  optionsObject: Record<string, unknown>;
}
