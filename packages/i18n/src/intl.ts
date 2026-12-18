import type { ListFormatOptions, PluralRule, PluralRuleType } from './types';

/**
 * Reads the `Intl` namespace lazily at call time.
 *
 * React Native (Hermes) may not provide `Intl` at all, and polyfills are
 * typically installed at the application entry point, potentially after this
 * module was imported. Looking the global up on every call keeps those cases
 * working.
 *
 * @returns The global `Intl` namespace, or `undefined` when absent.
 */
const getIntl = () => (typeof Intl === 'undefined' ? undefined : Intl);

/**
 * Formats a number, falling back to `String` when `Intl.NumberFormat` is not
 * available or rejects the locale/options.
 *
 * @param locale - Locale used by the formatter.
 * @param value - Number to format.
 * @param options - Optional type {@linkcode Intl.NumberFormatOptions}.
 * @returns The formatted number, or its plain string representation.
 */
export const formatNumber = (
  locale: string,
  value: number,
  options?: Intl.NumberFormatOptions,
): string => {
  const NumberFormat = getIntl()?.NumberFormat;
  if (typeof NumberFormat !== 'function') return String(value);

  try {
    return new NumberFormat(locale, options).format(value);
  } catch {
    return String(value);
  }
};

/**
 * Selects the CLDR plural rule for a value.
 *
 * Falls back to the English-like `one`/`other` distinction when
 * `Intl.PluralRules` is unavailable or throws.
 *
 * @param locale - Locale used by the rules.
 * @param value - Value whose plural category is selected.
 * @param type - Rule type, `cardinal` by default.
 * @returns The selected type {@linkcode PluralRule}.
 */
export const selectPlural = (
  locale: string,
  value: number,
  type?: PluralRuleType,
): PluralRule => {
  const PluralRules = getIntl()?.PluralRules;
  if (typeof PluralRules === 'function') {
    try {
      return new PluralRules(locale, { type }).select(value);
    } catch {
      /* fall through to the minimal rule below */
    }
  }

  return value === 1 ? 'one' : 'other';
};

/**
 * Formats a date, falling back to `String` when `Intl.DateTimeFormat` is not
 * available or rejects the locale/options.
 *
 * @param locale - Locale used by the formatter.
 * @param value - Date or timestamp to format.
 * @param options - Optional type {@linkcode Intl.DateTimeFormatOptions}.
 * @returns The formatted date, or its plain string representation.
 */
export const formatDate = (
  locale: string,
  value: Date | number,
  options?: Intl.DateTimeFormatOptions,
): string => {
  const DateTimeFormat = getIntl()?.DateTimeFormat;
  if (typeof DateTimeFormat !== 'function') return String(value);

  try {
    return new DateTimeFormat(locale, options).format(value);
  } catch {
    return String(value);
  }
};

/**
 * Formats a list, falling back to a minimal conjunction/disjunction join when
 * `Intl.ListFormat` is not available.
 *
 * Hermes does not implement `Intl.ListFormat`, so this fallback is the normal
 * path on React Native rather than an edge case.
 *
 * @param locale - Locale used by the formatter.
 * @param values - Values to join.
 * @param options - Optional type {@linkcode ListFormatOptions}.
 * @returns The formatted list, or a manual join of the values.
 */
export const formatList = (
  locale: string,
  values: string[],
  options?: ListFormatOptions,
): string => {
  const intl = getIntl() as
    | {
        ListFormat?: new (
          locale: string,
          options?: ListFormatOptions,
        ) => { format(v: string[]): string };
      }
    | undefined;
  const ListFormat = intl?.ListFormat;

  if (typeof ListFormat === 'function') {
    try {
      return new ListFormat(locale, options).format(values);
    } catch {
      /* fall through to the minimal join below */
    }
  }

  if (values.length <= 1) return values.join('');

  const head = values.slice(0, -1).join(', ');
  const last = values[values.length - 1];
  const type = options?.type;

  if (type === 'disjunction') return `${head} or ${last}`;
  if (type === 'unit') return `${head}, ${last}`;
  return `${head} and ${last}`;
};
