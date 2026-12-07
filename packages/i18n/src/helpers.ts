import type { Fn } from './bemedev/globals/types';
import { CustomMessage } from './message';
import type { DefineTransition_F, LanguageMessages, ParamOptions } from './types';

export const defineTranslation: DefineTransition_F = (...args) => {
  return new CustomMessage<any, any>(args[0], args[1] || {});
};

export type FnBasic<Main extends Fn, Tr extends object> = Tr & Main;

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
 * When a whole object or array is translated, arguments are keyed by the full
 * dot-path of each leaf (for example `{ 'nested.one': { LINE: 'x' } }`). A
 * custom-message leaf therefore receives only its own slice, while a container
 * forwards the whole map so deeper leaves can still be resolved.
 */
export const innerArgs = (translation: any, KEY: string, args?: any) => {
  if (translation instanceof CustomMessage) return args?.[KEY];
  if (typeof translation === 'object' && translation !== null) return args;
  return {};
};

/**
 * Translates a node of a recursive translation tree.
 *
 * Plain strings, {@linkcode CustomMessage} values, arrays and nested objects are
 * all supported. Only strings and custom messages are considered leaves: the
 * function returns a fully translated object or array for the other shapes.
 */
export function getTranslation(
  locale: string,
  translations: LanguageMessages,
  key: string,
  args?: any,
): any {
  const translation = getTranslationByKey(translations, key);
  const argObj = args || {};

  if (typeof translation === 'string') {
    return performSubstitution(locale, translation, argObj, {});
  }

  if (translation instanceof CustomMessage) {
    const { translate, args } = translation;

    return performSubstitution(locale, translate, argObj, args as any);
  }

  if (Array.isArray(translation)) {
    return translation.map((t, index) => {
      const KEY = `${key}.[${index}]`;

      return getTranslation(locale, translations, KEY, innerArgs(t, KEY, args));
    });
  }

  const isObject = typeof translation === 'object' && translation !== null;
  if (isObject) {
    const obj: any = {};

    for (const [k, t] of Object.entries(translation)) {
      const KEY = `${key}.${k}`;
      obj[k] = getTranslation(locale, translations, KEY, innerArgs(t, KEY, args));
    }

    return obj;
  }

  return undefined;
}

/**
 * Retrieves a translation value from a recursive messages object.
 *
 * Literal keys win over traversal, which keeps flat dot-separated keys working
 * exactly like nested keys. Array elements are addressed with `.[index]`.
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

function performSubstitution(
  locale: string,
  str: string,
  args: Record<string, any>,
  translationParams: ParamOptions,
) {
  const entries = Object.entries(args);

  return entries.reduce((result, [argKey, argValue]) => {
    const match = result.match(`{${argKey}:?([^}]*)?}`);
    const [replaceKey, argType] = match!;

    switch (argType) {
      case 'plural': {
        const pluralMap = translationParams.plural?.[argKey];
        const pluralRules = new Intl.PluralRules(locale, { type: pluralMap?.type });

        const replacement = pluralMap![pluralRules.select(argValue)]!;

        const numberFormatter = new Intl.NumberFormat(
          locale,
          translationParams.plural?.[argKey]?.formatter,
        );
        return result.replace(
          replaceKey,
          replacement.replace(`{?}`, numberFormatter.format(argValue)),
        );
      }
      case 'enum': {
        const replacement = translationParams.enum![argKey][argValue];

        return result.replace(replaceKey, replacement);
      }
      case 'number': {
        const numberFormat = new Intl.NumberFormat(
          locale,
          translationParams.number?.[argKey],
        );

        return result.replace(replaceKey, numberFormat.format(argValue));
      }
      case 'list': {
        const formatter = new Intl.ListFormat(
          locale,
          translationParams.list?.[argKey],
        );
        return result.replace(replaceKey, formatter.format(argValue));
      }
      case 'date': {
        const dateFormat = new Intl.DateTimeFormat(
          locale,
          translationParams.date?.[argKey],
        );
        return result.replace(replaceKey, dateFormat.format(argValue));
      }
      default:
        return result.replace(replaceKey, String(argValue));
    }
  }, str);
}

export const createConfig = <const R extends LanguageMessages>(
  func: ((define: typeof defineTranslation) => R) | R,
) => {
  const isFunction = typeof func === 'function';
  let config: R;
  if (isFunction) config = func(defineTranslation);
  else config = func;

  return config;
};
