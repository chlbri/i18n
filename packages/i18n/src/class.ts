import { _unknown } from './bemedev/globals/utils/_unknown';
import { addFn, defineTranslation, getTranslation } from './helpers';
import type { Register } from './registry';
import type {
  _Translations,
  DefineTransition_F,
  I18nMeta,
  KeyU,
  LanguageMessages,
  MetaOf,
  Translate_F,
  TranslateWithLocale_F,
} from './types';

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

  get config() {
    return this._config;
  }

  get translations() {
    return this.#translations as Record<Locales[number], Tr>;
  }

  get locales() {
    return Object.keys(this.#translations) as Locales[number][];
  }

  /**
   * @deprecated Used only for typing (TypeScript). Do not use this property at runtime.
   */
  get __key() {
    return _unknown<Locales[number]>();
  }

  /**
   * @deprecated Used only for typing (TypeScript). Do not use this property at runtime.
   */
  get __translation() {
    return _unknown<Tr>();
  }

  constructor(
    private _config: R,
    ...initials: Locales
  ) {
    this.#initials = initials;
    for (const initial of this.#initials) {
      this.#translations[initial] = _config as unknown as Tr;
    }
  }

  #translations: Record<string, Tr> = {};

  #initials: Locales;

  #addTranslation = <K extends string, const V extends Tr>(
    key: K,
    func: ((define: typeof defineTranslation) => V) | V,
  ) => {
    const isFunction = typeof func === 'function';
    if (isFunction) this.#translations[key] = (func as any)(defineTranslation);
    else this.#translations[key] = func;
  };

  provideTranslation = <const K extends string, V extends Tr>(
    key: K,
    func: ((define: typeof defineTranslation) => V) | V,
  ): I18n<R, [...Locales, K], Tr, M, Name> => {
    const out = new I18n<R, [...Locales, K], Tr, M, Name>(
      this._config,
      ...(this.#initials as any),
    );

    out.#translations = { ...this.#translations };
    out.name = this.name;

    out.#addTranslation(key, func);

    return out;
  };

  #getOrderedLocaleAndParentLocales = (locale?: string) => {
    const locales: string[] = [];
    if (typeof locale !== 'string') return locales;
    let parentLocale = locale;
    while (parentLocale !== '') {
      locales.push(parentLocale);
      parentLocale = parentLocale.replace(/-?[^-]+$/, '');
    }
    return locales;
  };

  translateWithLocale: TranslateWithLocale_F<M, Locales[number]> = ((
    locale: Locales[number],
    values: any,
  ) => {
    const orderedLocales = new Set([
      ...this.#getOrderedLocaleAndParentLocales(locale),
      ...Object.keys(this.#translations).flatMap(
        this.#getOrderedLocaleAndParentLocales,
      ),
    ]);

    let out1 = '';

    for (const locale of orderedLocales) {
      const translationFile = this.#translations[locale];
      if (translationFile == null) continue;
      const __values: any = values;
      const _values: any =
        typeof __values === 'string' ? { key: __values, args: {} } : __values;

      const translation = getTranslation(
        locale,
        translationFile as any,
        _values.key,
        _values.args,
      );
      if (translation) {
        out1 = translation;
        break;
      }
    }

    return out1;
  }) as TranslateWithLocale_F<M, Locales[number]>;

  translate: Translate_F<M, Locales[number]> = ((key: any, args: any) => {
    const _args = { key, args } as any;

    const to = (locale: Locales[number]) => this.translateWithLocale(locale, _args);

    return addFn(to, { to });
  }) as Translate_F<M, Locales[number]>;
}

// #region types
export { type I18n };

export type ConfigFrom<T extends KeyU<'config'>> = T['config'];

export type KeysFrom<T extends KeyU<'locales'>> = T['locales'];

export type KeyFrom<T extends KeyU<'__key'>> = T['__key'];

export type TranslationsFrom<T extends KeyU<'translations'>> = T['translations'];

export type TranslationFrom<T extends KeyU<'__translation'>> = T['__translation'];

/**
 * A named i18n machine resolved from the CLI generated registry.
 *
 * The `translate` and `translateWithLocale` signatures come from the
 * pre-computed registry entry, so TypeScript never has to infer the recursive
 * translation tree at the call site.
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
 * Creates an i18n machine.
 *
 * When the first argument is the machine name, the returned instance is typed
 * from the CLI generated registry entry. The config is intentionally checked as
 * a plain {@linkcode LanguageMessages} instead of being inferred: large machines
 * are pre-computed by the CLI, so TypeScript must not materialise their whole
 * literal type at the call site.
 */
export function create<
  const Name extends keyof Register & string,
  const K extends [string, ...string[]],
>(
  name: Name,
  func: ((define: DefineTransition_F) => LanguageMessages) | LanguageMessages,
  ...fallbacks: K
): NamedI18n<Name, LanguageMessages, K>;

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
