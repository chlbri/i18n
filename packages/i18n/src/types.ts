import type { Keys, SoA } from './bemedev/globals/types';
import type { CustomMessage } from './message';

/**
 * Recursive index signature behind type {@linkcode StateValue}.
 *
 * Keeping the self-reference in this helper lets the public alias stay a simple
 * union and permits arbitrary string keys, including keys that look like paths.
 */
type StateValeMap = { [key: string]: StateValue };

/**
 * A terminal translation value or a nested map of such values.
 *
 * Nested maps model hierarchical message trees; no key shape is imposed here so
 * literal dotted keys and real nesting can coexist during migration.
 */
export type StateValue = string | StateValeMap;

/**
 * CLDR plural categories selected by `Intl.PluralRules`.
 *
 * Stored locally so declarations do not depend on the ES2021 `Intl` lib.
 *
 * @see class {@linkcode Intl.PluralRules}
 */
export type PluralRule = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';

/**
 * Kind of plural rule used by `Intl.PluralRules`.
 */
export type PluralRuleType = 'cardinal' | 'ordinal';

/**
 * Structural mirror of `Intl.ListFormatOptions`.
 *
 * Declared locally so declarations do not require the ES2021 `Intl` lib.
 */
export interface ListFormatOptions {
  /** Algorithm used to match locales. */
  localeMatcher?: 'best fit' | 'lookup';
  /** List type, `conjunction` by default. */
  type?: 'conjunction' | 'disjunction' | 'unit';
  /** List length style, `long` by default. */
  style?: 'long' | 'short' | 'narrow';
}

/**
 * Plural forms for a set of message keys.
 *
 * The `other` form is mandatory because `Intl.PluralRules` always falls back to
 * it, and it embeds the `{?}` marker replaced with the formatted count at
 * runtime. Other CLDR rules stay optional since most locales only distinguish a
 * subset of them.
 *
 * @template | {@linkcode Keys} `S` - Keys of the messages that define plural forms.
 */
export type Plural<S extends Keys> = {
  [K in S]: Partial<Record<Exclude<PluralRule, 'other'>, string>> & {
    other: `{?}${string}`; // {?} is a special placeholder for plural rules
    formatter?: Intl.NumberFormatOptions;
    type?: PluralRuleType;
  };
};

/**
 * Per-key overrides for date formatting.
 *
 * A missing entry falls back to the default `Intl.DateTimeFormat` for the
 * active locale; making entries optional lets a config format only the date
 * parameters it actually uses.
 *
 * @template | {@linkcode Keys} `S` - Keys of the messages that accept date parameters.
 */
export type DateArgs<S extends Keys> = {
  [K in S]?: Intl.DateTimeFormatOptions;
};

/**
 * Compile-time description of the formatting options consumed at runtime.
 *
 * Buckets are keyed by parameter name so the substitution logic can pick the
 * right `Intl` formatter without re-parsing the message. Unlike type
 * {@linkcode Plural}, the fallback form here is a plain string because the `{?}`
 * marker is expanded before options are looked up.
 */
export type ParamOptions = {
  date?: Record<string, Intl.DateTimeFormatOptions>;
  number?: Record<string, Intl.NumberFormatOptions>;
  plural?: Record<
    string,
    Partial<Record<Exclude<PluralRule, 'other'>, string>> & {
      other: string;
      formatter?: Intl.NumberFormatOptions;
      type?: PluralRuleType;
    }
  >;
  enum?: Record<string, Record<string, string>>;
  list?: Record<string, ListFormatOptions>;
};

/**
 * Selects the compile-time options shape for a single `{name:type}` marker.
 *
 * Each recognized type maps to a fragment of type {@linkcode ParamOptions};
 * an unrecognized suffix becomes `never` so a typo fails at the call site
 * instead of silently disabling formatting.
 *
 * @template ParamType - Type suffix declared after the colon in the marker.
 * @template ParamName - Name declared inside the braces of the marker.
 * @see type {@linkcode ExtractParamOptions}
 */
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
        ? { list?: { [K in ParamName]?: ListFormatOptions } }
        : ParamType extends 'enum'
          ? { enum: { [K in ParamName]: Record<string, string> } }
          : never;

/**
 * Accumulates the option fragments required by all markers in a template.
 *
 * Fragments are intersected, so a message using two typed parameters demands
 * both option buckets. A template with no markers yields `unknown`, which is
 * deliberately distinct from an empty object in type {@linkcode DefineTransition_F}.
 *
 * @template S - Template literal type scanned for `{name:type}` markers.
 */
export type ExtractParamOptions<S extends string> =
  S extends `${string}{${infer Param}}${infer Rest}`
    ? Param extends `${infer Name}:${infer Type}` // If the string contains a parameter
      ? ParseOptionType<Type, Name> & ExtractParamOptions<Rest> // If the string contains a parameter with a type
      : ExtractParamOptions<Rest> // If the string has no parameter type
    : unknown; // If the string has no parameters

/**
 * Rewrites typed markers into plain `{name}` placeholders.
 *
 * This lets class {@linkcode CustomMessage} store display text that matches what
 * a consumer writes while the formatting metadata stays in its second type
 * argument.
 *
 * @template S - Original template literal type containing typed markers.
 */
export type ExtractParamString<S extends string> =
  S extends `${string}{${infer Param}}${infer Rest}`
    ? `${string}{${Param}}${ExtractParamString<Rest>}`
    : string;

/**
 * Callback that builds a typed message from a template and optional options.
 *
 * Injected into config callbacks as `defineTranslation`; the resulting class
 * {@linkcode CustomMessage} preserves the literal template so paths and parameter
 * names can be recovered later. The rest tuple makes options mandatory only
 * when the template requires them, for example an enum whose values cannot be
 * guessed from the template text.
 *
 * @template S - Literal template string supplied by the caller.
 * @template O - Option fragment inferred from `S` via type {@linkcode ExtractParamOptions}.
 * @template S1 - Fallback copy of the derived options used to decide whether `options` is optional.
 * @param string - Template text, including any `{name:type}` markers.
 * @param options - Formatting options required by the template.
 * @returns A class {@linkcode CustomMessage} carrying the template and its options.
 */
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

/**
 * Recursive first pass that converts typed config messages into locale messages.
 *
 * Class {@linkcode CustomMessage} instances lose their `:type` suffixes but
 * keep their option payload, and `readonly` is stripped from containers so
 * mapped types can rewrite them freely. Keys remain required at this stage.
 *
 * @template R - Configuration tree being rewritten.
 * @see type {@linkcode _Translations}
 */
type __Translations<R> =
  R extends CustomMessage<infer S, infer A>
    ? CustomMessage<ExtractParamString<S>, A>
    : R extends readonly []
      ? []
      : R extends readonly [infer A, ...infer Rest]
        ? [__Translations<A>?, ...__Translations<Rest>]
        : R extends readonly (infer A)[]
          ? (__Translations<A> | undefined)[]
          : R extends object
            ? {
                -readonly [K in keyof R]?: __Translations<R[K]>;
              }
            : R extends number
              ? number
              : R extends boolean
                ? boolean
                : R extends string
                  ? ExtractParamString<R>
                  : string;

/**
 * Partial locale shape derived from a config tree.
 *
 * Wraps type {@linkcode __Translations} so a secondary locale may omit object
 * properties or array elements at any depth while still being checked against
 * the root config.
 *
 * @template | {@linkcode LanguageMessages} `R` - Root configuration tree.
 */
export type _Translations<R extends LanguageMessages> =
  __Translations<R> extends infer T extends object ? T : never;

/**
 * Recursive counterpart of type {@linkcode __Translations} that keeps all keys.
 *
 * Containers become mutable and custom messages keep their parameter payload;
 * the result is used where every entry must be present rather than patched.
 *
 * @template R - Configuration tree whose keys all become mandatory.
 */
type _RequiredTranslations<R> =
  R extends CustomMessage<infer S, infer A>
    ? CustomMessage<ExtractParamString<S>, A>
    : R extends readonly []
      ? []
      : R extends readonly [infer A, ...infer Rest]
        ? [_RequiredTranslations<A>, ..._RequiredTranslations<Rest>]
        : R extends readonly (infer A)[]
          ? _RequiredTranslations<A>[]
          : R extends object
            ? {
                -readonly [K in keyof R]: _RequiredTranslations<R[K]>;
              }
            : R extends number
              ? number
              : R extends boolean
                ? boolean
                : R extends string
                  ? ExtractParamString<R>
                  : string;

/**
 * Fully populated translation tree derived from a config.
 *
 * Unlike type {@linkcode _Translations}, no key is optional, which makes it the
 * right constraint for derived translation objects such as
 * {@linkcode translation.derived}.
 *
 * @template | {@linkcode LanguageMessages} `R` - Root configuration tree.
 */
export type RequiredTranslations<R extends LanguageMessages> = Extract<
  _RequiredTranslations<R>,
  LanguageMessages
>;

/**
 * Message leaf value accepted inside interface {@linkcode LanguageMessages}.
 *
 * Keeping this union deliberately wide means literal message strings are never
 * materialised by the CLI generated registry at each call site. Numeric and
 * boolean leaves are added by type {@linkcode I18nMessage}.
 */
export type _I18nMessage = string | CustomMessage;

/**
 * Recursive translation message.
 *
 * A message can be a plain string, a class {@linkcode CustomMessage}, a number,
 * a boolean, an array of messages, or a nested object of messages. Literal
 * message strings are widened rather than materialised in generated metadata,
 * while numbers and booleans keep their primitive types so a secondary locale
 * must provide the same type as the master translation.
 */
export type I18nMessage = SoA<_I18nMessage | number | boolean | LanguageMessages>;

/**
 * Recursive bag of translations.
 *
 * Declared as an `interface` on purpose: interfaces are resolved lazily, which
 * stops TypeScript from eagerly expanding the `LanguageMessages -> I18nMessage
 * -> LanguageMessages` cycle when the type checker instantiates utilities such
 * as type {@linkcode MetaOf}. A type alias here makes those utilities blow up
 * with `TS2589: Type instantiation is excessively deep and possibly infinite`.
 */
export interface LanguageMessages {
  [key: string]: I18nMessage;
}

/**
 * Lookup of enum parameter names to allowed values and translated strings.
 *
 * Values must be enumerable at compile time so type {@linkcode ParseArgType} can
 * turn them into a finite union instead of an arbitrary `string`.
 */
type EnumMap = Record<string, Record<string, string>>;

/**
 * Derives the runtime argument type for a single `{name:type}` marker.
 *
 * `plural` and `number` both take a number, `date` takes class {@linkcode Date},
 * `list` takes an array of strings, and `enum` is restricted to the keys
 * declared in the enum map. An unrecognized type resolves to `never` so it
 * cannot be supplied by a caller.
 *
 * @template ParamType - Type suffix declared after the colon in the marker.
 * @template ParamName - Parameter name used to look up enum values.
 * @template | {@linkcode EnumMap} `Enums` - Metadata describing enum parameter values.
 * @see type {@linkcode ParseOptionType}
 */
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

/**
 * Builds the argument object for a message template.
 *
 * One field is added per marker: untyped markers accept `string`, typed markers
 * delegate to type {@linkcode ParseArgType}, and a marker-free template resolves
 * to `unknown` so the runtime can omit the argument.
 *
 * @template S - Template literal type scanned for `{name:type}` markers.
 * @template | {@linkcode EnumMap} `Enums` - Enum metadata available to typed markers.
 */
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

/**
 * Extracts the argument object of one translation leaf.
 *
 * For class {@linkcode CustomMessage} it reads the inferred option payload,
 * falling back to a broad enum map when no enum values are declared; plain
 * strings are scanned by type {@linkcode ExtractParamArgs}. Anything else has
 * no inferable parameters.
 *
 * @template V - Leaf or container value whose parameters are being inferred.
 */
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
 * working exactly as they did before nested objects were supported. Numeric
 * segments are tried as literal keys first for the same reason.
 *
 * @template T - Translation tree to inspect.
 * @template P - Path whose segments are separated by dots.
 * @see type {@linkcode _SplitValueAtPath}
 */
type _ValueAtPath<T, P extends string> = P extends keyof T
  ? T[P]
  : P extends `${infer N extends number}`
    ? N extends keyof T
      ? T[N]
      : _SplitValueAtPath<T, P>
    : _SplitValueAtPath<T, P>;

/**
 * Traversal branch of type {@linkcode _ValueAtPath} for compound paths.
 *
 * Dots split object segments and `[index]` addresses array elements; an unknown
 * segment resolves to `never`, letting callers tell an invalid path apart from
 * a translation that is legitimately absent.
 *
 * @template T - Current node of the translation tree.
 * @template P - Remaining path to walk.
 */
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

/**
 * Resolves a path and derives the argument object of its value.
 *
 * The `never` guard prevents an invalid path from yielding a meaningless
 * parameter object, which would otherwise let arbitrary keys type-check.
 *
 * @template T - Translation tree to inspect.
 * @template P - Path whose value is being inspected.
 * @see type {@linkcode _Params}
 */
type _ParamsAt<T, P extends string> =
  _ValueAtPath<T, P> extends infer V
    ? [V] extends [never]
      ? never
      : _ParamsOfValue<V>
    : never;

/**
 * Exposes the inferred arguments of a path in a translation tree.
 *
 * Thin wrapper over type {@linkcode _ParamsAt}; large configurations are
 * expected to use the pre-computed type {@linkcode I18nMeta} instead of
 * re-running inference over the whole literal tree.
 *
 * @template | {@linkcode LanguageMessages} `Translations` - Root translation tree.
 * @template S - Path whose parameters are inferred.
 */
export type _Params<
  Translations extends LanguageMessages,
  S extends string,
> = _ParamsAt<Translations, S>;

/**
 * Returns the option metadata attached to the message at a path.
 *
 * `never` means the path is invalid or has no required options; otherwise the
 * payload of class {@linkcode CustomMessage} is returned so callers can decide
 * whether the options argument is mandatory.
 *
 * @template | {@linkcode LanguageMessages} `Translations` - Root translation tree.
 * @template S - Path whose message metadata is checked.
 */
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
 * Fuel tuple for type {@linkcode _PathEntries}.
 *
 * Index `D` holds `D - 1`, so `_Depth[0]` is `never` and every step strictly
 * decreases the remaining depth. Using an explicit `D extends 0` guard keeps
 * the recursion finite even when `D` is a generic `number`.
 */
type _Depth = [never, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

/**
 * Consumes one unit of recursion fuel from type {@linkcode _Depth}.
 *
 * Zero is terminal (`never`), and indexes past the tuple also yield `never`, so
 * traversing a deep or self-referential tree always terminates.
 *
 * @template | {@linkcode number} `D` - Remaining depth counter.
 */
type _NextDepth<D extends number> = D extends 0 ? never : _Depth[D];

/**
 * Joins two path fragments with a dot, treating either empty fragment as the
 * identity.
 *
 * Root-level entries therefore never gain a leading or trailing separator.
 *
 * @template K - Leading path fragment.
 * @template P - Trailing path fragment.
 */
type _Join<K extends string, P extends string> = K extends ''
  ? P
  : P extends ''
    ? K
    : `${K}.${P}`;

/**
 * Normalizes an object key into a path segment.
 *
 * Numeric keys become decimal strings so numeric message keys and array indices
 * share one path spelling; `symbol` keys are dropped because they cannot be
 * addressed as translation paths.
 *
 * @template | {@linkcode PropertyKey} `K` - Key to convert into a path segment.
 * @see type {@linkcode _PathEntries}
 */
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
 *
 * @template T - Node whose descendants are enumerated.
 * @template Prefix - Path accumulated so far.
 * @template | {@linkcode number} `D` - Remaining recursion fuel.
 * @see type {@linkcode _Depth}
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
 * Narrows type {@linkcode _PathEntries} to its tuple members.
 *
 * The `U extends ...` clause distributes over the union, which keeps `E[0]` and
 * `E[1]` indexable in downstream mapped types instead of producing
 * `TS2536: Type '0' cannot be used to index type 'E'`.
 *
 * @template T - Node whose addressable entries are collected.
 */
type _PathEntryList<T> =
  _PathEntries<T> extends infer U
    ? U extends readonly [string, unknown]
      ? U
      : never
    : never;

/**
 * Enumerates the non-root paths of a translation tree.
 *
 * The root entry describes the whole tree rather than a translatable node, so
 * it is excluded; the result feeds type {@linkcode I18nMeta} and the public
 * path unions.
 *
 * @template | {@linkcode LanguageMessages} `T` - Translation tree to enumerate.
 */
export type PathsOf<T extends LanguageMessages> = Exclude<_PathEntryList<T>[0], ''>;

/**
 * Maps every parameterized path of a tree to its argument object.
 *
 * Paths with no inferred fields are filtered out, which lets `keyof` on the
 * result double as the union of paths that require arguments.
 *
 * @template | {@linkcode LanguageMessages} `T` - Translation tree to inspect.
 * @see type {@linkcode _ParamsOfValue}
 */
export type ParamsOf<T extends LanguageMessages> = {
  [
    E in _PathEntryList<T> as E[0] extends ''
      ? never
      : keyof _ParamsOfValue<E[1]> extends never
        ? never
        : E[0]
  ]: _ParamsOfValue<E[1]>;
};

/**
 * Maps a stored translation value to the shape callers receive after translation.
 *
 * Class {@linkcode CustomMessage} and plain strings both become `string`, while
 * containers keep their structure; unknown leaves stay `unknown` so unexpected
 * shapes are not silently treated as text.
 *
 * @template V - Stored value whose translated shape is computed.
 */
export type TranslatedValue<V> =
  V extends CustomMessage<any, any>
    ? string
    : V extends readonly unknown[]
      ? Array<TranslatedValue<V[number]>>
      : V extends object
        ? { -readonly [K in keyof V]: TranslatedValue<V[K]> }
        : V extends string
          ? string
          : V extends number
            ? number
            : V extends boolean
              ? boolean
              : unknown;

/**
 * Maps each non-root path to the translated shape of its entry.
 *
 * The root entry is filtered out for the same reason as in type
 * {@linkcode PathsOf}: translating the entire tree is not a path call.
 *
 * @template | {@linkcode LanguageMessages} `T` - Translation tree to inspect.
 * @see type {@linkcode TranslatedValue}
 */
export type ValuesOf<T extends LanguageMessages> = {
  [E in _PathEntryList<T> as E[0] extends '' ? never : E[0]]: TranslatedValue<E[1]>;
};

/**
 * Pre-computed typing metadata shared by the inference engine and the CLI
 * generated registry.
 *
 * The broad keys let each generated entry narrow `paths`, `params` and `values`
 * to literal unions without breaking assignability. Reading these maps at a
 * call site avoids materialising the whole message tree in the type checker.
 *
 * @see interface {@linkcode Register}
 */
export type I18nMeta = {
  paths: PropertyKey;
  params: Record<PropertyKey, unknown>;
  values: Record<PropertyKey, unknown>;
};

/**
 * Computes a type {@linkcode I18nMeta} compatible record for a config.
 *
 * Combines type {@linkcode PathsOf}, type {@linkcode ParamsOf} and the value map
 * from type {@linkcode ValuesOf}; this is the default metadata when no
 * pre-computed registry entry is available.
 *
 * @template | {@linkcode LanguageMessages} `T` - Root configuration tree.
 */
export type MetaOf<T extends LanguageMessages> = {
  paths: PathsOf<T>;
  params: ParamsOf<T>;
  values: ValuesOf<T>;
};

/**
 * Subset of type {@linkcode PathsOf} whose value requires arguments.
 *
 * The decision is made structurally through type {@linkcode _ParamsAt}, so the
 * split stays in sync with a config even when metadata is pre-computed.
 *
 * @template | {@linkcode LanguageMessages} `T` - Translation tree to inspect.
 */
export type PathsWithParams<T extends LanguageMessages> =
  PathsOf<T> extends infer D extends string
    ? D extends string
      ? keyof _ParamsAt<T, D> extends never
        ? never
        : D
      : never
    : never;

/**
 * Complement of type {@linkcode PathsWithParams}: paths that need no arguments.
 *
 * Keeping these keys separate lets call-sites omit the second argument without
 * weakening the requirement for parameterized keys.
 *
 * @template | {@linkcode LanguageMessages} `T` - Translation tree to inspect.
 */
export type PathsWithNoParams<T extends LanguageMessages> =
  PathsOf<T> extends infer D extends string
    ? D extends string
      ? keyof _ParamsAt<T, D> extends never
        ? D
        : never
      : never
    : never;

/**
 * Key/argument union accepted by a translation call.
 *
 * A parameterized key must be paired with its argument object from type
 * {@linkcode _ParamsAt}, a parameterless key forbids one, and the bare string
 * branch preserves the ergonomic `translate('key')` spelling.
 *
 * @template | {@linkcode LanguageMessages} `T` - Translation tree to inspect.
 * @template Pp - Paths that require arguments, usually from type {@linkcode PathsWithParams}.
 * @template Pn - Paths that require no arguments.
 */
export type Paths<
  T extends LanguageMessages,
  Pp extends string = PathsWithParams<T>,
  Pn extends string = Exclude<PathsOf<T>, Pp>,
> = { key: Pp; args: _ParamsAt<T, Pp> } | { key: Pn; args?: never } | Pn;

/**
 * Template pattern for an index segment inside a path, such as `items[0]`.
 *
 * Expressing it as a template literal type lets path utilities recognise array
 * access by matching instead of splitting every possible `string` path.
 *
 * @see type {@linkcode _PathEntries}
 */
export type ArrayKey = `${string}[${number}]${string}`;

/**
 * Parameter paths nested under a container path.
 *
 * Translating a whole object or array takes one argument object keyed relative
 * to the requested path, so container keys need to know about their descendants
 * (e.g. `'user'` -> `'greeting'`, or `'teams'` -> `'[0].status'`).
 *
 * @template | {@linkcode I18nMeta} `M` - Pre-computed translation metadata.
 * @template | {@linkcode string} `S` - Container path whose descendants are collected.
 */
type _NestedParams<M extends I18nMeta, S extends string> = Extract<
  keyof M['params'],
  `${S}.${string}`
>;

/**
 * Argument object for a container path.
 *
 * Maps every descendant found by type {@linkcode _NestedParams} to its parameter
 * type from type {@linkcode I18nMeta}, keyed relative to the container path, so
 * one object can carry the arguments of all leaves translated at once.
 *
 * @template | {@linkcode I18nMeta} `M` - Pre-computed translation metadata.
 * @template | {@linkcode string} `S` - Container path being translated.
 */
type _ContainerArgs<M extends I18nMeta, S extends string> = {
  [
    K in _NestedParams<M, S> as K extends `${S}.${infer R}` ? R : never
  ]: M['params'][K];
};

/**
 * Detects a broad path type (`any`, `string`, or the whole path union).
 *
 * Broad keys appear through `Parameters<...>` or `key as any`. Short-circuiting
 * them avoids distributing the container lookups over every path in a large
 * configuration.
 *
 * @template | {@linkcode I18nMeta} `M` - Pre-computed translation metadata.
 * @template | {@linkcode string} `S` - Path whose breadth is tested.
 * @see type {@linkcode _ArgsTuple}
 */
type _Broad<M extends I18nMeta, S extends string> = string extends S
  ? true
  : [M['paths'] & string] extends [S]
    ? true
    : false;

/**
 * Rest tuple accepted by a translation call for the given path.
 *
 * Broad paths degrade to `any[]` to avoid distribution; a leaf path takes one
 * parameter, a container path takes one object of nested arguments, and a
 * parameterless path takes none.
 *
 * @template | {@linkcode I18nMeta} `M` - Pre-computed translation metadata.
 * @template | {@linkcode string} `S` - Path being called.
 * @see type {@linkcode _NestedParams}
 */
type _ArgsTuple<M extends I18nMeta, S extends string> =
  _Broad<M, S> extends true
    ? any[]
    : [S] extends [keyof M['params']]
      ? [M['params'][S]]
      : [_NestedParams<M, S>] extends [never]
        ? []
        : [_ContainerArgs<M, S>];

/**
 * Value accepted by {@linkcode translateWithLocale} for the given path.
 *
 * Broad paths accept `any` arguments to keep inference cheap; otherwise the
 * value is a `{ key, args }` descriptor, or the bare key when no arguments are
 * needed.
 *
 * @template | {@linkcode I18nMeta} `M` - Pre-computed translation metadata.
 * @template | {@linkcode string} `S` - Path being translated.
 */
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

/**
 * Translation function returned by an i18n machine.
 *
 * Calling it with a path yields a locale resolver whose `to` property points to
 * the same resolver; argument requirements follow type {@linkcode _ArgsTuple},
 * and a path absent from type {@linkcode I18nMeta} falls back to `string`.
 *
 * @template | {@linkcode I18nMeta} `M` - Pre-computed translation metadata.
 * @template Keys - Acceptable locale names.
 * @template S - Literal path narrowed from the metadata's path union.
 * @param key - Translation path to resolve.
 * @param args - Formatting arguments required by that path.
 * @returns A callable locale resolver with an equivalent `to` property.
 */
export type Translate_F<M extends I18nMeta, Keys extends string> = <
  const S extends M['paths'] & string,
>(
  key: S,
  ...args: _ArgsTuple<M, S>
) => {
  (locale?: Keys): S extends keyof M['values'] ? M['values'][S] : string;
  to: (locale?: Keys) => S extends keyof M['values'] ? M['values'][S] : string;
};

/**
 * Translation function that selects a locale before the path.
 *
 * Used by the machine's fallback chain, it accepts either a bare path or a
 * `{ key, args }` descriptor as described by type {@linkcode _WithLocaleValue}
 * and returns the translated text for the chosen locale.
 *
 * @template | {@linkcode I18nMeta} `M` - Pre-computed translation metadata.
 * @template Keys - Acceptable locale names.
 * @template S - Literal path narrowed from the metadata's path union.
 * @param locale - Locale to translate into.
 * @param values - Path or path-and-arguments descriptor.
 * @returns The translated string for that path.
 */
export type TranslateWithLocale_F<M extends I18nMeta, Keys extends string> = <
  const S extends M['paths'] & string,
>(
  locale: Keys,
  values: _WithLocaleValue<M, S>,
) => S extends keyof M['values'] ? M['values'][S] : string;

/**
 * Callable translation object produced by `translation()`.
 *
 * The call signature bakes in a fixed locale, while the `config` property keeps
 * the source tree available for introspection. It is the typed bridge between
 * a raw config and class {@linkcode I18n}.
 *
 * @template | {@linkcode LanguageMessages} `R` - Root configuration tree.
 * @template | {@linkcode I18nMeta} `M` - Metadata used to type the call signature.
 * @template S - Literal path narrowed from the metadata's path union.
 * @param key - Translation path to resolve.
 * @param args - Formatting arguments required by that path.
 * @returns The translated string for the pre-bound locale.
 * @see type {@linkcode Translate_F}
 */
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

/**
 * Minimal structural constraint for machine-shaped arguments.
 *
 * Requiring only a named key keeps extraction helpers usable with instances as
 * well as plain objects, without inferring the whole machine type.
 *
 * @template | {@linkcode Keys} `S` - Key that the argument must expose.
 */
export type KeyU<S extends Keys> = Record<S, unknown>;

/**
 * Names of the members exposed by an i18n machine.
 *
 * `__key` and `__translation` carry types only and are `undefined` at runtime;
 * keeping them in this union lets type-level extraction stay uniform.
 */
export type Keys18n =
  | 'locales'
  | 'config'
  | 'translations'
  | '__translation'
  | '__key'
  | 'provideTranslation'
  | 'translateWithLocale'
  | 'translate';

/**
 * Structural stand-in for an i18n machine used by type-level helpers.
 *
 * Using `any` for members avoids recursively inferring the machine itself when
 * only the shape described by type {@linkcode Keys18n} is needed.
 */
export type Simple18 = Record<Keys18n, any>;

/**
 * Infers the translation-tree shape expected by a machine's config.
 *
 * Runs that config through type {@linkcode RequiredTranslations} so helpers such
 * as {@linkcode translation.fromMachine} can accept a fully specified tree.
 *
 * @template | {@linkcode Simple18} `T` - Machine-shaped type to inspect.
 */
export type infer18<T extends Simple18> = RequiredTranslations<T['config']>;
