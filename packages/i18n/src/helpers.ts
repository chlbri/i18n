import type { Fn } from './bemedev/globals/types';
import { formatDate, formatList, formatNumber, selectPlural } from './intl';
import { CustomMessage } from './message';
import type { DefineTransition_F, LanguageMessages, ParamOptions } from './types';

/**
 * Creates a message leaf with formatting options for a translation config.
 *
 * @param args - The message string followed by its optional formatting options.
 * @returns A new class {@linkcode CustomMessage} holding the message and its options.
 * @see type {@linkcode DefineTransition_F}
 */
export const defineTranslation: DefineTransition_F = (...args) => {
  return new CustomMessage<any, any>(args[0], args[1] || {});
};

/**
 * Adds extra properties to a function while preserving its call signature.
 *
 * @template Main - Base function type, extending type {@linkcode Fn}.
 * @template Tr - Object type holding the extra properties.
 */
export type FnBasic<Main extends Fn, Tr extends object> = Tr & Main;

/**
 * Attaches extension properties to a function without replacing it.
 *
 * @template Main - Base function type to extend.
 * @template Tr - Shape of the attached properties.
 * @param main - Function to extend.
 * @param extensions - Optional properties to assign to the function.
 * @returns The original function, typed as type {@linkcode FnBasic}.
 */
export const addFn = <Main extends Fn, const Tr extends object = object>(
  main: Main,
  extensions?: Tr,
): FnBasic<Main, Tr> => {
  const out: any = main;

  /* v8 ignore start */
  if (extensions) Object.assign(out, extensions);
  /* v8 ignore stop */

  return out;
};

/**
 * Resolves the arguments to forward to a nested node.
 *
 * When a whole object or array is translated, arguments are keyed relative to
 * the translated key (for example `translate('user', { greeting: { name: 'x' } })`
 * or `translate('user.info', { age: { age: 'x' } })`). A class
 * {@linkcode CustomMessage} leaf therefore receives only its own slice, while a
 * container forwards the whole map so deeper leaves can be resolved. Full
 * dot-paths remain accepted as a fallback.
 *
 * @param translation - The node being translated.
 * @param KEY - Dot-path of that node.
 * @param args - Arguments keyed relative to the root key (or by full path).
 * @param relativeKey - The node path relative to the root key, when nested.
 * @returns The arguments to forward, or an empty object for leaves.
 */
export const innerArgs = (
  translation: any,
  KEY: string,
  args?: any,
  relativeKey?: string,
) => {
  const pick = () => {
    if (args == null) return undefined;
    if (relativeKey != null && relativeKey in args) return args[relativeKey];
    return args[KEY];
  };

  if (translation instanceof CustomMessage) return pick();
  if (typeof translation === 'object' && translation !== null) return args;
  return pick() ?? {};
};

/**
 * Resolves a translation node across an ordered list of locale candidates,
 * falling back recursively for missing properties in objects and missing
 * elements in arrays.
 *
 * Plain strings, class {@linkcode CustomMessage} values, numbers and booleans
 * are leaves: the highest-priority locale that defines the leaf wins and
 * formats it when applicable. Arrays and plain objects merge across all
 * matching candidates so untranslated elements and nested properties fall back
 * to parent or main locales.
 *
 * @param candidates - Ordered `[locale, translations]` pairs from highest to lowest priority.
 * @param key - Dot-path of the node to translate.
 * @param args - Arguments keyed relative to the root key (or by full path).
 * @param isNested - Whether this call is resolving a descendant of a container node.
 * @param rootKey - The key originally requested, used to derive relative arg keys.
 * @returns The translated string, a fully translated object or array, or `undefined`.
 */
export function resolveTranslation(
  candidates: [string, LanguageMessages][],
  key: string,
  args?: any,
  isNested = false,
  rootKey = key,
): any {
  const matches: { locale: string; value: any }[] = [];

  for (const [locale, translations] of candidates) {
    const value = getTranslationByKey(translations, key);
    if (value != null) matches.push({ locale, value });
  }

  if (matches.length === 0) return undefined;

  const first = matches[0];
  const relativeKey =
    isNested && key.startsWith(`${rootKey}.`)
      ? key.slice(rootKey.length + 1)
      : undefined;
  const nodeArgs = isNested ? innerArgs(first.value, key, args, relativeKey) : args;
  const argObj = nodeArgs || {};

  if (typeof first.value === 'string') {
    return performSubstitution(first.locale, first.value, argObj, {});
  }

  if (first.value instanceof CustomMessage) {
    const { translate, args: msgArgs } = first.value;

    return performSubstitution(first.locale, translate, argObj, msgArgs as any);
  }

  if (typeof first.value === 'number' || typeof first.value === 'boolean') {
    return first.value;
  }

  if (Array.isArray(first.value)) {
    let maxLength = 0;
    for (const { value } of matches) {
      if (Array.isArray(value) && value.length > maxLength) {
        maxLength = value.length;
      }
    }

    const result: any[] = [];
    for (let index = 0; index < maxLength; index++) {
      const KEY = `${key}.[${index}]`;
      result.push(resolveTranslation(candidates, KEY, nodeArgs, true, rootKey));
    }

    return result;
  }

  const keys = new Set<string>();
  for (let i = matches.length - 1; i >= 0; i--) {
    const { value } = matches[i];
    if (
      typeof value === 'object' &&
      !Array.isArray(value) &&
      !(value instanceof CustomMessage)
    ) {
      for (const k of Object.keys(value)) keys.add(k);
    }
  }

  const obj: any = {};
  for (const k of keys) {
    const KEY = `${key}.${k}`;
    obj[k] = resolveTranslation(candidates, KEY, nodeArgs, true, rootKey);
  }

  return obj;
}

/**
 * Translates a node of a recursive translation tree.
 *
 * Plain strings, class {@linkcode CustomMessage} values, numbers, booleans,
 * arrays and nested objects are all supported. Only strings, custom messages,
 * numbers and booleans are considered leaves: the function returns a fully
 * translated object or array for the other shapes.
 *
 * @param locale - Locale passed to the `Intl` formatters.
 * @param translations - Recursive bag of messages of type {@linkcode LanguageMessages}.
 * @param key - Dot-path of the node to translate.
 * @param args - Arguments keyed relative to the root key (or by full path).
 * @returns The translated string, a fully translated object or array, or `undefined`.
 */
export function getTranslation(
  locale: string,
  translations: LanguageMessages,
  key: string,
  args?: any,
): any {
  return resolveTranslation([[locale, translations]], key, args);
}

/**
 * Retrieves a translation value from a recursive messages object.
 *
 * Literal keys win over traversal, which keeps flat dot-separated keys working
 * exactly like nested keys. Array elements are addressed with `.[index]`.
 *
 * @param obj - Recursive message bag of type {@linkcode LanguageMessages}.
 * @param key - Dot-path of the node, including `[index]` segments for arrays.
 * @returns The raw node, or `undefined` when a path segment is missing.
 */
const getTranslationByKey = (obj: LanguageMessages, key: string): any => {
  if (obj != null && typeof obj === 'object' && key in obj) {
    return (obj as any)[key];
  }

  const parts = key.split('.');
  let current: any = obj;

  for (const part of parts) {
    if (current == null) return undefined;

    if (Array.isArray(current)) {
      const match = /^\[(\d+)\]$/.exec(part);
      if (!match) return undefined;
      current = current[Number(match[1])];
      continue;
    }

    if (typeof current !== 'object') return undefined;
    if (!(part in current)) return undefined;
    current = current[part];
  }

  return current;
};

/**
 * Pattern matching every `{name}` or `{name:type}` placeholder in a message.
 *
 * The captured token is the raw placeholder content; type suffixes are split
 * later by {@linkcode performSubstitution}.
 */
const PLACEHOLDER = /\{([^{}]+)\}/g;

/**
 * Replaces typed placeholders in a message with locale-aware formatted values.
 *
 * @param locale - Locale passed to the `Intl` formatters.
 * @param str - Message template containing argument placeholders.
 * @param args - Values keyed by placeholder name.
 * @param translationParams - Formatting options of type {@linkcode ParamOptions}.
 * @returns The message with every supplied argument substituted.
 * @see {@linkcode getTranslation}
 */
function performSubstitution(
  locale: string,
  str: string,
  args: Record<string, any>,
  translationParams: ParamOptions,
) {
  return str.replace(PLACEHOLDER, (whole, token: string) => {
    const colon = token.indexOf(':');
    const argKey = colon === -1 ? token : token.slice(0, colon);
    const argType = colon === -1 ? undefined : token.slice(colon + 1);
    if (!Object.prototype.hasOwnProperty.call(args, argKey)) return whole;

    const argValue = args[argKey];

    switch (argType) {
      case 'plural': {
        const pluralMap = translationParams.plural?.[argKey];
        const rule = selectPlural(locale, argValue, pluralMap?.type);
        const replacement = pluralMap![rule] ?? pluralMap!.other;

        const count = formatNumber(locale, argValue, pluralMap?.formatter);
        return replacement.replace('{?}', () => count);
      }
      case 'enum': {
        return translationParams.enum![argKey][argValue];
      }
      case 'number': {
        return formatNumber(locale, argValue, translationParams.number?.[argKey]);
      }
      case 'list': {
        return formatList(locale, argValue, translationParams.list?.[argKey]);
      }
      case 'date': {
        return formatDate(locale, argValue, translationParams.date?.[argKey]);
      }
      default:
        return String(argValue);
    }
  });
}

/**
 * Resolves a translation config from a plain object or a definition callback.
 *
 * @template | {@linkcode LanguageMessages} `R` - Shape of the resolved config.
 * @param func - A plain config or a callback receiving {@linkcode defineTranslation}.
 * @returns The resolved config of type `R`.
 */
export const createConfig = <const R extends LanguageMessages>(
  func: ((define: typeof defineTranslation) => R) | R,
) => {
  const isFunction = typeof func === 'function';
  let config: R;
  if (isFunction) config = func(defineTranslation);
  else config = func;

  return config;
};
