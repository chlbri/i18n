import { _unknown } from '#bemedev/globals/utils/_unknown';
import { expandFn } from '#bemedev/globals/utils/expandFn';

import { addFn, defineTranslation, resolveTranslation } from './helpers';
import type { Register } from './registry';
import type {
  _Translations,
  DefineTransition_F,
  I18nMeta,
  KeyU,
  LanguageMessages,
  MetaOf,
  RequiredTranslations,
  Translate_F,
  TranslateWithLocale_F,
} from './types';

/**
 * Stateful i18n machine holding translations for one or more locales.
 *
 * Translation values are pre-computed by the CLI when the machine is created
 * through a registered name, so the type checker never expands the recursive
 * translation tree at the call site.
 *
 * @template | {@linkcode LanguageMessages} `R` - Root message configuration.
 * @template Locales - Tuple of locale identifiers available on the instance.
 * @template | {@linkcode _Translations} `Tr` - Shape of a translated tree.
 * @template | {@linkcode I18nMeta} `M` - Pre-computed paths, parameters and values metadata.
 * @template Name - Registered machine name, when one was supplied at creation.
 */
class I18n<
  const R extends LanguageMessages,
  const Locales extends string[],
  Tr = Partial<_Translations<R>>,
  const M extends I18nMeta = MetaOf<R>,
  const Name extends string | undefined = undefined,
> {
  /**
   * Name of the machine when it was registered through the CLI.
   */
  name?: Name;

  /**
   * Root configuration shared by every installed locale.
   *
   * @returns The configuration supplied to class {@linkcode I18n}.
   */
  get config() {
    return this._config;
  }

  /**
   * Translation trees keyed by locale.
   *
   * @returns The trees installed on this instance, typed by `Locales` and `Tr`.
   */
  get translations() {
    return this._translations as Record<Locales[number], Tr>;
  }

  /**
   * Locales with an installed translation tree.
   *
   * @returns The keys of {@linkcode I18n._translations}.
   */
  get locales() {
    return Object.keys(this._translations) as Locales[number][];
  }

  /**
   * Type-only accessor exposing the locale keys of the machine.
   *
   * @deprecated Used only for typing (TypeScript). Do not use this property at runtime.
   * @returns A phantom value of type `Locales[number]`.
   */
  get __key() {
    return _unknown<Locales[number]>();
  }

  /**
   * Type-only accessor exposing the translation shape of the machine.
   *
   * @deprecated Used only for typing (TypeScript). Do not use this property at runtime.
   * @returns A phantom value of type `Tr`.
   */
  get __translation() {
    return _unknown<Tr>();
  }

  /**
   * Creates a machine and seeds the given locales with the root configuration.
   *
   * @param _config - Root messages stored as the fallback configuration.
   * @param initials - Locales seeded with a copy of the root configuration.
   */
  constructor(
    /** Root messages available to every locale of the instance. */
    private _config: R,
    ...initials: Locales
  ) {
    this._initials = initials;
    for (const initial of this._initials) {
      this._translations[initial] = _config as unknown as Tr;
    }
  }

  /** Translation trees keyed by locale identifier. */
  private _translations: Record<string, Tr> = {};

  /** Locales supplied when the instance was created. */
  private _initials: Locales;

  /**
   * Installs a translation tree for a locale key.
   *
   * @template K - Locale key to install.
   * @template V - Value to install, optionally built with {@linkcode defineTranslation}.
   * @param key - Locale key under which the value is stored.
   * @param func - A translation value or a callback receiving {@linkcode defineTranslation}.
   * @returns Nothing; the value is stored in {@linkcode I18n._translations}.
   */
  private _addTranslation = <K extends string, const V extends Tr>(
    key: K,
    func: ((define: typeof defineTranslation) => V) | V,
  ) => {
    const isFunction = typeof func === 'function';
    if (isFunction) this._translations[key] = (func as any)(defineTranslation);
    else this._translations[key] = func;
  };

  /**
   * Copies the machine and installs one translation under a new locale key.
   *
   * @template K - Locale key added to the returned instance.
   * @template Tr2 - Translation shape of the returned machine.
   * @param key - Locale key to add.
   * @param func - A translation value or a callback receiving {@linkcode defineTranslation}.
   * @returns A new class {@linkcode I18n} holding the copied trees and the new entry.
   */
  private _withTranslation = <const K extends string, Tr2>(
    key: K,
    func: ((define: typeof defineTranslation) => Tr2) | Tr2,
  ): I18n<R, [...Locales, K], Tr2, M, Name> => {
    const out = new I18n<R, [...Locales, K], Tr2, M, Name>(
      this._config,
      ...(this._initials as any),
    );

    out._translations = { ...(this._translations as any) };
    out.name = this.name;

    out._addTranslation(key, func);

    return out;
  };

  /**
   * Returns a new machine with an additional translation installed.
   *
   * The returned function exposes a `strict` add-on that requires the config
   * to cover every translation key (no partial fallback).
   *
   * @template K - Locale key added to the returned instance.
   * @template V - Value for the new locale, or the result of its builder.
   * @param key - Locale key to add.
   * @param func - A translation value or a callback receiving {@linkcode defineTranslation}.
   * @returns A new class {@linkcode I18n} holding the copied trees and the new entry.
   * @see {@linkcode I18n.provideTranslation.strict}
   */
  provideTranslation = expandFn(
    <const K extends string, V extends Tr>(
      key: K,
      func: ((define: typeof defineTranslation) => V) | V,
    ): I18n<R, [...Locales, K], Tr, M, Name> =>
      this._withTranslation<K, Tr>(key, func),
    {
      /**
       * Returns a new machine with a complete translation installed.
       *
       * Unlike the regular call, the config must cover every key of the root
       * configuration: no partial tree, no fallback. The returned machine keeps
       * the fully required translation shape, so later additions are checked
       * against every key as well.
       *
       * @template K - Locale key added to the returned instance.
       * @param key - Locale key to add.
       * @param func - A complete translation value or a callback receiving {@linkcode defineTranslation}.
       * @returns A new class {@linkcode I18n} typed with {@linkcode RequiredTranslations}.
       */
      strict: <const K extends string>(
        key: K,
        func:
          | ((define: typeof defineTranslation) => RequiredTranslations<R>)
          | RequiredTranslations<R>,
      ): I18n<R, [...Locales, K], RequiredTranslations<R>, M, Name> =>
        this._withTranslation<K, RequiredTranslations<R>>(key, func),
    },
  );

  /**
   * Expands a locale into its hyphen-separated fallback chain.
   *
   * @param locale - Locale to expand, for example `en-US`.
   * @returns The locale followed by its parent locales, or an empty array when absent.
   */
  private _getOrderedLocaleAndParentLocales = (locale?: string) => {
    const locales: string[] = [];
    if (typeof locale !== 'string') return locales;
    let parentLocale = locale;
    while (parentLocale !== '') {
      locales.push(parentLocale);
      parentLocale = parentLocale.replace(/-?[^-]+$/, '');
    }
    return locales;
  };

  /**
   * Translates a message for an explicit locale, walking the locale fallback chain.
   *
   * Candidates are resolved recursively through {@linkcode resolveTranslation},
   * starting with the requested locale and its parents, then the installed
   * locales, so untranslated nested object properties and array elements fall
   * back to parent or main translations.
   *
   * @param locale - Locale to resolve the message for.
   * @param values - A plain path string or an object with `key` and `args`.
   * @returns The translated value, or an empty string when no translation matched.
   */
  translateWithLocale: TranslateWithLocale_F<M, Locales[number]> = ((
    locale: Locales[number],
    values: any,
  ) => {
    const orderedLocales = new Set([
      ...this._getOrderedLocaleAndParentLocales(locale),
      ...Object.keys(this._translations).flatMap(
        this._getOrderedLocaleAndParentLocales,
      ),
    ]);

    const _values: any =
      typeof values === 'string' ? { key: values, args: {} } : values;

    const candidates: [string, LanguageMessages][] = [];
    for (const loc of orderedLocales) {
      const translationFile = this._translations[loc];
      if (translationFile != null) {
        candidates.push([loc, translationFile as any]);
      }
    }

    return resolveTranslation(candidates, _values.key, _values.args) ?? '';
  }) as TranslateWithLocale_F<M, Locales[number]>;

  /**
   * Creates a callable translator whose result can be localized later.
   *
   * The returned callable and its `to` method both delegate to
   * {@linkcode I18n.translateWithLocale} for the selected locale.
   *
   * @param key - Path of the message to translate.
   * @param args - Arguments for the message placeholders.
   * @returns A callable translator with a `to` method for choosing a locale.
   */
  translate: Translate_F<M, Locales[number]> = ((key: any, args: any) => {
    const _args = { key, args } as any;

    const to = (locale: Locales[number]) => this.translateWithLocale(locale, _args);

    return addFn(to, { to });
  }) as Translate_F<M, Locales[number]>;
}

// #region types
export { type I18n };

/**
 * Extracts the `config` property from a class {@linkcode I18n}-shaped type.
 *
 * @template | {@linkcode KeyU} `T` - Object type exposing a `config` key.
 * @see {@linkcode I18n.config}
 */
export type ConfigFrom<T extends KeyU<'config'>> = T['config'];

/**
 * Extracts the `locales` property from a class {@linkcode I18n}-shaped type.
 *
 * @template | {@linkcode KeyU} `T` - Object type exposing a `locales` key.
 * @see {@linkcode I18n.locales}
 */
export type KeysFrom<T extends KeyU<'locales'>> = T['locales'];

/**
 * Extracts the type-only `__key` property from a class {@linkcode I18n}-shaped type.
 *
 * @template | {@linkcode KeyU} `T` - Object type exposing a `__key` key.
 * @see {@linkcode I18n.__key}
 */
export type KeyFrom<T extends KeyU<'__key'>> = T['__key'];

/**
 * Extracts the `translations` property from a class {@linkcode I18n}-shaped type.
 *
 * @template | {@linkcode KeyU} `T` - Object type exposing a `translations` key.
 * @see {@linkcode I18n.translations}
 */
export type TranslationsFrom<T extends KeyU<'translations'>> = T['translations'];

/**
 * Extracts the type-only `__translation` property from a class {@linkcode I18n}-shaped type.
 *
 * @template | {@linkcode KeyU} `T` - Object type exposing a `__translation` key.
 * @see {@linkcode I18n.__translation}
 */
export type TranslationFrom<T extends KeyU<'__translation'>> = T['__translation'];

/**
 * A named i18n machine resolved from the CLI generated registry.
 *
 * The `translate` and `translateWithLocale` signatures come from the
 * pre-computed registry entry, so TypeScript never has to infer the recursive
 * translation tree at the call site.
 *
 * @template Name - Registered machine name.
 * @template | {@linkcode LanguageMessages} `R` - Root message configuration.
 * @template Keys - Locale tuple used by the machine.
 * @see class {@linkcode I18n}
 */
export type NamedI18n<
  Name extends keyof Register & string,
  R extends LanguageMessages,
  Keys extends string[],
> = I18n<R, Keys, Register[Name]['translation'], Register[Name], Name> & {
  readonly name: Name;
};
// #endregion

/**
 * Creates a registered i18n machine whose typing comes from the CLI registry.
 *
 * The config is intentionally checked as a plain type {@linkcode LanguageMessages}
 * instead of being inferred: large machines are pre-computed by the CLI, so
 * TypeScript must not materialise their whole literal type at the call site.
 *
 * @template | {@linkcode Register} `Name` - Key of the CLI generated registry entry.
 * @template K - Tuple of fallback locales.
 * @param name - Registered name of the machine.
 * @param func - Translation config or a callback receiving type {@linkcode DefineTransition_F}.
 * @param fallbacks - Locale identifiers used as fallbacks.
 * @returns A type {@linkcode NamedI18n} resolved from the registry entry.
 */
export function create<
  const Name extends keyof Register & string,
  const K extends [string, ...string[]],
>(
  name: Name,
  func: ((define: DefineTransition_F) => LanguageMessages) | LanguageMessages,
  ...fallbacks: K
): NamedI18n<Name, LanguageMessages, K>;

/**
 * Creates an i18n machine with its translation tree inferred from the config.
 *
 * @template | {@linkcode LanguageMessages} `R` - Root message configuration to infer.
 * @template K - Tuple of fallback locales.
 * @param func - Translation config or a callback receiving type {@linkcode DefineTransition_F}.
 * @param fallbacks - Locale identifiers used as fallbacks.
 * @returns An instance of class {@linkcode I18n} typed from `R`.
 */
export function create<
  const R extends LanguageMessages,
  const K extends [string, ...string[]],
>(func: ((define: DefineTransition_F) => R) | R, ...fallbacks: K): I18n<R, K>;

export function create(arg1: any, ...rest: any[]) {
  const isNamed = typeof arg1 === 'string';
  const name = isNamed ? (arg1 as string) : undefined;
  const func = (isNamed ? rest[0] : arg1) as any;
  const fallbacks = (isNamed ? rest.slice(1) : rest) as any;

  const isFunction = typeof func === 'function';
  const config = isFunction ? func(defineTranslation) : func;

  const out = new (I18n as any)(config, ...fallbacks);
  if (name !== undefined) out.name = name;

  return out;
}
