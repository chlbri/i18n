import { create } from './class';
import { defineTranslation } from './helpers';
import {
  infer18,
  type LanguageMessages,
  type RequiredTranslations,
  type Simple18,
  type Translate_F2,
} from './types';

/**
 * Builds a callable translator for a fixed locale from a translation config.
 *
 * @template | {@linkcode LanguageMessages} `R` - Shape of the translation config.
 * @param config - Message configuration used to create the machine.
 * @param locale - Locale to which the returned translator is bound.
 * @returns A callable translator of type {@linkcode Translate_F2}, with `config` attached.
 */
const _translation = <const R extends LanguageMessages>(
  config: R,
  locale: string,
) => {
  const _class = create(config, locale);

  const out = (...args: any[]) => (_class as any).translate(...args).to(locale);
  out.config = config;

  return out as Translate_F2<R>;
};

/**
 * Creates a translation object from a function or object.
 * Utility helper to create type-safe translations that match a root config.
 *
 * @template | {@linkcode LanguageMessages} `R` - Shape of the resolved translation config.
 * @param func - A function that receives {@linkcode defineTranslation} or a plain translation object.
 * @param locale - Locale to bind the translator to; defaults to `en-US`.
 * @returns A callable translator whose `config` is the resolved translation object.
 */
export const translation = <const R extends LanguageMessages>(
  func: ((define: typeof defineTranslation) => R) | R,
  locale = 'en-US',
) => {
  const isFunction = typeof func === 'function';
  const config = isFunction ? func(defineTranslation) : func;

  return _translation(config, locale);
};

/**
 * Creates a translator that requires every key of the root config to be present.
 *
 * @template | {@linkcode LanguageMessages} `R` - Root config whose keys must be covered.
 * @param func - A complete set of messages of type {@linkcode RequiredTranslations}, or a callback receiving {@linkcode defineTranslation}.
 * @param locale - Locale to bind the translator to; defaults to `en-US`.
 * @returns A translator with every key of `R` resolved.
 */
translation.derived = <const R extends LanguageMessages>(
  func:
    | ((define: typeof defineTranslation) => RequiredTranslations<R>)
    | RequiredTranslations<R>,
  locale = 'en-US',
) => {
  return translation(func, locale);
};

/**
 * Creates a translator from the config of an existing i18n machine.
 *
 * @template | {@linkcode Simple18} `T` - Machine-shaped type exposing a `config` property.
 * @param func - An inferred set of messages of type {@linkcode infer18}, or a callback receiving {@linkcode defineTranslation}.
 * @param locale - Locale to bind the translator to; defaults to `en-US`.
 * @returns A translator typed from the machine's config.
 */
translation.fromMachine = <const T extends Simple18>(
  func: ((define: typeof defineTranslation) => infer18<T>) | infer18<T>,
  locale = 'en-US',
) => translation(func, locale);
