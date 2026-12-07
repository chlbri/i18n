import type { Keys, SoA } from './bemedev/globals/types';
import type { CustomMessage } from './message';

type StateValeMap = { [key: string]: StateValue };

export type StateValue = string | StateValeMap;

export type Plural<S extends Keys> = {
  [K in S]: Partial<Record<Exclude<Intl.LDMLPluralRule, 'other'>, string>> & {
    other: `{?}${string}`; // {?} is a special placeholder for plural rules
    formatter?: Intl.NumberFormatOptions;
    type?: Intl.PluralRuleType;
  };
};

export type DateArgs<S extends Keys> = {
  [K in S]?: Intl.DateTimeFormatOptions;
};

export type ParamOptions = {
  date?: Record<string, Intl.DateTimeFormatOptions>;
  number?: Record<string, Intl.NumberFormatOptions>;
  plural?: Record<
    string,
    Partial<Record<Exclude<Intl.LDMLPluralRule, 'other'>, string>> & {
      other: string;
      formatter?: Intl.NumberFormatOptions;
      type?: Intl.PluralRuleType;
    }
  >;
  enum?: Record<string, Record<string, string>>;
  list?: Record<string, Intl.ListFormatOptions>;
};

type ParseOptionType<
  ParamType extends string,
  ParamName extends string,
> = ParamType extends 'number'
  ? { number?: { [K in ParamName]?: Intl.NumberFormatOptions } }
  : ParamType extends 'plural'
    ? { plural: Plural<ParamName> }
    : ParamType extends 'date'
      ? { date?: DateArgs<ParamName> }
      : ParamType extends 'list'
        ? { list?: { [K in ParamName]?: Intl.ListFormatOptions } }
        : ParamType extends 'enum'
          ? { enum: { [K in ParamName]: Record<string, string> } }
          : never;

export type ExtractParamOptions<S extends string> =
  S extends `${string}{${infer Param}}${infer Rest}`
    ? Param extends `${infer Name}:${infer Type}` // If the string contains a parameter
      ? ParseOptionType<Type, Name> & ExtractParamOptions<Rest> // If the string contains a parameter with a type
      : ExtractParamOptions<Rest> // If the string has no parameter type
    : unknown; // If the string has no parameters

export type ExtractParamString<S extends string> =
  S extends `${string}{${infer Param}}${infer Rest}`
    ? `${string}{${Param}}${ExtractParamString<Rest>}`
    : string;

export type DefineTransition_F = <
  S extends string,
  O extends ExtractParamOptions<S>,
  S1 extends ExtractParamOptions<S> = ExtractParamOptions<S>,
>(
  ...[string, options]: unknown extends S1
    ? [S, options?: O]
    : object extends S1
      ? [S, options?: O]
      : [S, options: O]
) => CustomMessage<S, O>;

type __Translations<R> =
  R extends CustomMessage<infer S, infer A>
    ? CustomMessage<ExtractParamString<S>, A>
    : R extends readonly [infer A, ...infer Rest]
      ? [__Translations<A>, ...__Translations<Rest>]
      : R extends readonly (infer A)[]
        ? __Translations<A>[]
        : R extends object
          ? {
              -readonly [K in keyof R]?: __Translations<R[K]>;
            }
          : string;

export type _Translations<R extends LanguageMessages> = Extract<
  __Translations<R>,
  LanguageMessages
>;

type _RequiredTranslations<R> =
  R extends CustomMessage<infer S, infer A>
    ? CustomMessage<ExtractParamString<S>, A>
    : R extends readonly [infer A, ...infer Rest]
      ? [_RequiredTranslations<A>, ..._RequiredTranslations<Rest>]
      : R extends readonly (infer A)[]
        ? _RequiredTranslations<A>[]
        : R extends object
          ? {
              -readonly [K in keyof R]: _RequiredTranslations<R[K]>;
            }
          : string;

export type RequiredTranslations<R extends LanguageMessages> = Extract<
  _RequiredTranslations<R>,
  LanguageMessages
>;

export type _I18nMessage = string | CustomMessage;

/**
 * Recursive translation message.
 *
 * A message can be a plain string, a {@linkcode CustomMessage}, an array of
 * messages, or a nested object of messages. Nested objects are what the CLI
 * pre-computes so that TypeScript does not have to walk them at every use site.
 */
export type I18nMessage = SoA<_I18nMessage | LanguageMessages>;

/**
 * Recursive bag of translations.
 *
 * Declared as an `interface` on purpose: interfaces are resolved lazily, which
 * stops TypeScript from eagerly expanding the `LanguageMessages -> I18nMessage
 * -> LanguageMessages` cycle when the type checker instantiates utilities such
 * as {@linkcode MetaOf}. A type alias here makes those utilities blow up with
 * `TS2589: Type instantiation is excessively deep and possibly infinite`.
 */
export interface LanguageMessages {
  [key: string]: I18nMessage;
}

type EnumMap = Record<string, Record<string, string>>;

type ParseArgType<
  ParamType extends string,
  ParamName extends string,
  Enums extends EnumMap,
> = ParamType extends 'plural' | 'number'
  ? number
  : ParamType extends 'date'
    ? Date
    : ParamType extends 'list'
      ? string[]
      : ParamType extends 'enum'
        ? ParamName extends keyof Enums
          ? keyof Enums[ParamName]
          : never
        : never;

type ExtractParamArgs<
  S extends string,
  Enums extends EnumMap,
> = S extends `${string}{${infer Param}}${infer Rest}`
  ? Param extends `${infer Name}:${infer Type}` // If the string contains a parameter
    ? { [K in Name]: ParseArgType<Type, Name, Enums> } & ExtractParamArgs<
        Rest,
        Enums
      > // If the string contains a parameter with a type
    : { [K in Param]: string } & ExtractParamArgs<Rest, Enums> // If the string has no parameter type
  : unknown; // If the string has no parameters

type _ParamsOfValue<V> =
  V extends CustomMessage<infer S, infer A>
    ? ExtractParamArgs<
        S,
        A extends { enum: infer E } ? (keyof E extends never ? EnumMap : E) : EnumMap
      >
    : V extends string
      ? ExtractParamArgs<V, EnumMap>
      : unknown;

/**
 * Resolves the value at a dot-path inside a recursive translation tree.
 *
 * Literal keys always win over traversal so that flat dot-separated keys keep
 * working exactly as they did before nested objects were supported.
 */
type _ValueAtPath<T, P extends string> = P extends keyof T
  ? T[P]
  : P extends `${infer N extends number}`
    ? N extends keyof T
      ? T[N]
      : _SplitValueAtPath<T, P>
    : _SplitValueAtPath<T, P>;

type _SplitValueAtPath<T, P extends string> = P extends `${infer Head}.${infer Rest}`
  ? Head extends keyof T
    ? _ValueAtPath<T[Head], Rest>
    : Head extends `${infer N extends number}`
      ? N extends keyof T
        ? _ValueAtPath<T[N], Rest>
        : never
      : never
  : P extends `[${infer I}]`
    ? T extends readonly unknown[]
      ? I extends `${infer N extends number}`
        ? T[N]
        : never
      : never
    : never;

type _ParamsAt<T, P extends string> =
  _ValueAtPath<T, P> extends infer V
    ? [V] extends [never]
      ? never
      : _ParamsOfValue<V>
    : never;

export type _Params<
  Translations extends LanguageMessages,
  S extends string,
> = _ParamsAt<Translations, S>;

export type CheckParams<Translations extends LanguageMessages, S extends string> =
  _ValueAtPath<Translations, S> extends infer V
    ? [V] extends [never]
      ? never
      : V extends CustomMessage<any, infer A>
        ? unknown extends A
          ? never
          : A
        : never
    : never;

/**
 * Fuel tuple for {@linkcode _PathEntries}.
 *
 * Index `D` holds `D - 1`, so `_Depth[0]` is `never` and every step strictly
 * decreases the remaining depth. Using an explicit `D extends 0` guard keeps
 * the recursion finite even when `D` is a generic `number`.
 */
type _Depth = [never, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

type _NextDepth<D extends number> = D extends 0 ? never : _Depth[D];

type _Join<K extends string, P extends string> = K extends ''
  ? P
  : P extends ''
    ? K
    : `${K}.${P}`;

type _KeyString<K extends PropertyKey> = K extends string
  ? K
  : K extends number
    ? `${K}`
    : never;

/**
 * Every addressable node in a translation tree, represented as `[path, value]`.
 *
 * The root entry (`''`) is filtered out by the public helpers. Container nodes
 * are kept so that a whole nested object or array can be translated at once.
 *
 * Recursion is bounded. Deeply nested configurations should be handled by the
 * CLI, which pre-computes the same information without the type checker paying
 * for it.
 */
type _PathEntries<
  T,
  Prefix extends string = '',
  D extends number = 15,
> = D extends never
  ? never
  : | [Prefix, T]
    | (T extends CustomMessage<any, any>
        ? never
        : T extends readonly unknown[]
          ? number extends T['length']
            ? never
            : {
                [I in Extract<keyof T, `${number}`>]: _PathEntries<
                  T[I],
                  _Join<Prefix, `[${I}]`>,
                  _NextDepth<D>
                >;
              }[Extract<keyof T, `${number}`>]
          : T extends object
            ? string extends keyof T
              ? never
              : {
                  [K in Extract<keyof T, string | number>]: _PathEntries<
                    T[K],
                    _Join<Prefix, _KeyString<K>>,
                    _NextDepth<D>
                  >;
                }[Extract<keyof T, string | number>]
            : never);

/**
 * Narrows {@linkcode _PathEntries} to its tuple members.
 *
 * The `U extends ...` clause distributes over the union, which keeps `E[0]` and
 * `E[1]` indexable in downstream mapped types instead of producing
 * `TS2536: Type '0' cannot be used to index type 'E'`.
 */
type _PathEntryList<T> =
  _PathEntries<T> extends infer U
    ? U extends readonly [string, unknown]
      ? U
      : never
    : never;

export type PathsOf<T extends LanguageMessages> = Exclude<_PathEntryList<T>[0], ''>;

export type ParamsOf<T extends LanguageMessages> = {
  [
    E in _PathEntryList<T> as E[0] extends ''
      ? never
      : keyof _ParamsOfValue<E[1]> extends never
        ? never
        : E[0]
  ]: _ParamsOfValue<E[1]>;
};

export type TranslatedValue<V> =
  V extends CustomMessage<any, any>
    ? string
    : V extends readonly unknown[]
      ? Array<TranslatedValue<V[number]>>
      : V extends object
        ? { -readonly [K in keyof V]: TranslatedValue<V[K]> }
        : V extends string
          ? string
          : unknown;

export type ValuesOf<T extends LanguageMessages> = {
  [E in _PathEntryList<T> as E[0] extends '' ? never : E[0]]: TranslatedValue<E[1]>;
};

/**
 * Pre-computed typing metadata shared by the inference engine and the CLI
 * generated registry.
 */
export type I18nMeta = {
  paths: PropertyKey;
  params: Record<PropertyKey, unknown>;
  values: Record<PropertyKey, unknown>;
};

export type MetaOf<T extends LanguageMessages> = {
  paths: PathsOf<T>;
  params: ParamsOf<T>;
  values: ValuesOf<T>;
};

export type PathsWithParams<T extends LanguageMessages> =
  PathsOf<T> extends infer D extends string
    ? D extends string
      ? keyof _ParamsAt<T, D> extends never
        ? never
        : D
      : never
    : never;

export type PathsWithNoParams<T extends LanguageMessages> =
  PathsOf<T> extends infer D extends string
    ? D extends string
      ? keyof _ParamsAt<T, D> extends never
        ? D
        : never
      : never
    : never;

export type Paths<
  T extends LanguageMessages,
  Pp extends string = PathsWithParams<T>,
  Pn extends string = Exclude<PathsOf<T>, Pp>,
> = { key: Pp; args: _ParamsAt<T, Pp> } | { key: Pn; args?: never } | Pn;

export type ArrayKey = `${string}[${number}]${string}`;

/**
 * Parameter paths nested under a container path.
 *
 * Translating a whole object or array takes one argument object keyed by the
 * full path of each leaf, so container keys need to know about their
 * descendants (e.g. `'user'` -> `'user.greeting'`).
 */
type _NestedParams<M extends I18nMeta, S extends string> = Extract<
  keyof M['params'],
  `${S}.${string}`
>;

/** Argument object of a container path. */
type _ContainerArgs<M extends I18nMeta, S extends string> = {
  [K in _NestedParams<M, S>]: M['params'][K];
};

/**
 * Detects a broad path type (`any`, `string`, or the whole path union).
 *
 * Broad keys appear through `Parameters<...>` or `key as any`. Short-circuiting
 * them avoids distributing the container lookups over every path in a large
 * configuration.
 */
type _Broad<M extends I18nMeta, S extends string> = string extends S
  ? true
  : [M['paths'] & string] extends [S]
    ? true
    : false;

/** Rest tuple accepted by a translation call for the given path. */
type _ArgsTuple<M extends I18nMeta, S extends string> =
  _Broad<M, S> extends true
    ? any[]
    : [S] extends [keyof M['params']]
      ? [M['params'][S]]
      : [_NestedParams<M, S>] extends [never]
        ? []
        : [_ContainerArgs<M, S>];

/** Value accepted by `translateWithLocale` for the given path. */
type _WithLocaleValue<M extends I18nMeta, S extends string> =
  _Broad<M, S> extends true
    ? { key: S; args?: any } | S
    : | {
          key: S;
          args: [S] extends [keyof M['params']]
            ? M['params'][S]
            : _ContainerArgs<M, S>;
        }
      | ([S] extends [keyof M['params']]
          ? never
          : [_NestedParams<M, S>] extends [never]
            ? S
            : never);

export type Translate_F<M extends I18nMeta, Keys extends string> = <
  const S extends M['paths'] & string,
>(
  key: S,
  ...args: _ArgsTuple<M, S>
) => {
  (locale?: Keys): S extends keyof M['values'] ? M['values'][S] : string;
  to: (locale?: Keys) => S extends keyof M['values'] ? M['values'][S] : string;
};

export type TranslateWithLocale_F<M extends I18nMeta, Keys extends string> = <
  const S extends M['paths'] & string,
>(
  locale: Keys,
  values: _WithLocaleValue<M, S>,
) => S extends keyof M['values'] ? M['values'][S] : string;

export type Translate_F2<
  R extends LanguageMessages,
  M extends I18nMeta = MetaOf<R>,
> = {
  <const S extends M['paths'] & string>(
    key: S,
    ...args: _ArgsTuple<M, S>
  ): S extends keyof M['values'] ? M['values'][S] : string;
  config: R;
};

export type KeyU<S extends Keys> = Record<S, unknown>;

export type Keys18n =
  | 'locales'
  | 'config'
  | 'translations'
  | '__translation'
  | '__key'
  | 'provideTranslation'
  | 'translateWithLocale'
  | 'translate';

export type Simple18 = Record<Keys18n, any>;

export type infer18<T extends Simple18> = RequiredTranslations<T['config']>;
