import type { Fn } from '../../globals/types';
import type { Keys, NotUndefined, Primitive } from '../common/types';
import { AddString } from '../strings/types';

/**
 * Plain object built on type {@linkcode Ru} that excludes iterable objects and
 * values carrying the {@linkcode SymbolConstructor} property.
 *
 * @remarks Useful when a record must have no iterable or symbol-constructor
 * special members.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type TrueObject = Ru & {
  [Symbol.iterator]?: never;
  //@ts-expect-error - 'SymbolConstructor' does not exist on type 'object'
  [SymbolConstructor]?: never;
};

/**
 * Short alias for type {@linkcode TrueObject}
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type To = TrueObject;

/**
 * Removes the keys `K` from `T`.
 *
 * @template T - Object whose keys are removed.
 * @template K - Keys to remove from `T`.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NOmit<T, K extends keyof T> = Omit<T, K>;

/**
 * Recursively removes the keys `K` from `T`, leaving callable properties intact.
 *
 * @template T - Object whose nested keys are removed.
 * @template | {@linkcode Keys} `K` - Keys to remove at every level.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepOmit<T, K extends Keys> = {
  [P in Exclude<keyof T, K>]: T[P] extends Fn
    ? T[P]
    : T[P] extends object
      ? DeepOmit<T[P], K>
      : T[P];
};

/**
 * Swaps the keys and key-valued entries of a map.
 *
 * @template T - Map whose string keys and values are exchanged.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ReverseMap<T extends Record<Keys, Keys>> = {
  [K in keyof T as T[K]]: K;
};

/**
 * Recursively marks the properties of `T` as readonly, leaving types of
 * {@linkcode Primitive} and callables untouched.
 *
 * @template T - Value whose nested properties are made readonly.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepReadonly<T> = T extends Primitive
  ? T
  : {
      readonly [P in keyof T]: T[P] extends Fn
        ? T[P]
        : T[P] extends object
          ? DeepReadonly<T[P]>
          : T[P];
    };

/**
 * Recursively makes the properties of `T` optional, leaving types of
 * {@linkcode Primitive} and callables untouched.
 *
 * @template T - Value whose nested properties are made optional.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepPartial<T> = T extends Primitive
  ? T
  : {
      [P in keyof T]?: T[P] extends Fn
        ? T[P]
        : T[P] extends object
          ? DeepPartial<T[P]>
          : T[P];
    };

/**
 * Recursively makes the properties of `T` required, removing `undefined` via
 * type {@linkcode NotUndefined}.
 *
 * @template T - Object or `undefined` whose nested properties are made required.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepRequired<T extends object | undefined> = NotUndefined<{
  [P in keyof T]-?: T[P] extends Fn
    ? T[P]
    : T[P] extends object
      ? DeepRequired<T[P]>
      : T[P];
}>;

/**
 * Removes the `readonly` modifier from every property of `T`.
 *
 * @template T - Object whose top-level properties are made mutable.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NotReadonly<T extends object> = {
  -readonly [P in keyof T]: T[P];
};

/**
 * Recursively removes the `readonly` modifier from the properties of `T`.
 *
 * @template T - Object whose nested properties are made mutable.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepNotReadonly<T extends object> = {
  -readonly [P in keyof T]: T[P] extends Fn
    ? T[P]
    : T[P] extends object
      ? DeepNotReadonly<T[P]>
      : T[P];
};

// type TT = {
//   readonly a: string;
//   readonly b: {
//     readonly c: number;
//     readonly d: {
//       readonly e: boolean;
//       readonly f: {
//         readonly g: string[];
//       };
//     };
//   };
//   readonly h: () => void;
//   readonly i: {
//     readonly j: {
//       readonly k: string;
//       readonly l: {
//         readonly m: number;
//       };
//     };
//   };
// };

/**
 * Extracts the property values of `T` that extend `U`.
 *
 * @template T - Object whose property values are collected.
 * @template U - Type used to narrow the collected values.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ValuesOf<T, U = any> = Extract<T[keyof T], U>;
/**
 * Extracts the object-valued properties of `T`, excluding arrays.
 *
 * @template T - Object whose property values are collected.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ObjectValuesOf<T> = Exclude<Extract<ValuesOf<T>, object>, Array<any>>;

/**
 * Expands a mapped object type `T` into an explicit object shape.
 *
 * @template T - Object type to expand.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ExpressO<T extends object> = {
  [K in keyof T]: T[K];
};

/**
 * Recursively expands nested mapped object types into explicit shapes.
 *
 * @template T - Object type whose nested levels are expanded.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepExpressO<T extends object> =
  ExpressO<T> extends infer P1
    ? {
        [K in keyof P1]: P1[K] extends object ? DeepExpressO<P1[K]> : P1[K];
      }
    : never;

/**
 * Makes the optional properties of `T` required while still allowing `undefined`,
 * then intersects them with the already-required properties.
 *
 * @template T - Object whose optional properties are normalized.
 */
type _RequiredLow<T extends object> =
  Required<SubTypeLow<T, undefined>> extends infer P
    ? {
        [K in keyof P]: P[K] | undefined;
      } & NotSubTypeLow<T, undefined>
    : never;

/**
 * Expands type {@linkcode _RequiredLow} into an explicit object shape.
 *
 * @template T - Object whose normalized properties are expanded.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type RequiredLow<T extends object> = ExpressO<_RequiredLow<T>>;

/**
 * Recursively applies type {@linkcode RequiredLow} to the nested objects of `T`.
 *
 * @template T - Object whose nested levels are normalized.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepRequiredLow<T extends object> =
  RequiredLow<T> extends infer P1
    ? {
        [K1 in keyof P1]: Exclude<P1[K1], undefined> extends infer P2 extends object
          ? DeepRequiredLow<P2>
          : P1[K1];
      }
    : never;

/**
 * Makes only the selected keys `K` of `T` required.
 *
 * @template T - Object to modify.
 * @template K - Keys whose properties become required.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Require<T, K extends keyof T> = NOmit<T, K> & Required<Pick<T, K>>;

/**
 * Makes the properties of `T` selected by type {@linkcode PickBy} required while
 * keeping the remaining properties from {@linkcode PickNotBy} as-is.
 *
 * @template T - Object to modify.
 * @template U - Type selecting the properties that become required.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type RequiredBy<T, U> = Required<PickBy<T, U>> & PickNotBy<T, U>;

/**
 * Reads the property `K` of `T`, resolving to `never` when the key is absent.
 *
 * @template T - Object to read from.
 * @template K - Key whose value is resolved.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Prop<T, K> = K extends keyof T ? T[K] : never;

/**
 * Picks from `T` the keys that match `S` without using `T` to infer `S`.
 *
 * @template T - Object to pick from.
 * @template S - Keys, or key union, to keep.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PickNoInfer<T, S> = Pick<T, Extract<keyof T, S>>;

/**
 * Keeps only properties of `T` whose values extend `U`, narrowing those values
 * to `U`.
 *
 * @template T - Object to filter.
 * @template U - Type that property values must extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PickBy<T, U> = {
  [P in keyof T as T[P] extends U ? P : never]: Extract<T[P], U>;
};

/**
 * Collects the keys selected from `T` by type {@linkcode PickBy}.
 *
 * @template T - Object to inspect.
 * @template U - Type that property values must extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PickKeysBy<T, U> = keyof PickBy<T, U>;

/**
 * Keeps only properties of `T` whose values do not extend `U`, removing `U`
 * from their types.
 *
 * @template T - Object to filter.
 * @template U - Type that property values must not extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PickNotBy<T, U> = {
  [P in keyof T as T[P] extends U ? never : P]: Exclude<T[P], U>;
};

/**
 * Collects the keys selected from `T` by type {@linkcode PickNotBy}.
 *
 * @template T - Object to inspect.
 * @template U - Type that property values must not extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PickKeysNotBy<T, U> = keyof PickNotBy<T, U>;

/**
 * Augments `T` with `on<Key>Changed` registration methods for its function-valued
 * properties, with names formed by type {@linkcode AddString}.
 *
 * @template T - Object whose function properties receive change hooks.
 * @template I - Subset of keys of `T` eligible for hooks.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type OnPropChangedMethods<T, I extends keyof T = keyof T> = T & {
  [
    K in Extract<PickKeysBy<T, (...args: any) => any>, I> & string as AddString<
      Capitalize<K>,
      'on',
      'Changed'
    >
  ]: (cb: (newValue: T[K]) => void) => void;
};

/**
 * Makes only the properties of `T` that allow `undefined` optional.
 *
 * @template T - Object to modify.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PartialUndefiny<T> = PickNotBy<T, undefined> &
  Partial<PickBy<T, undefined>>;

/**
 * Makes only the properties of `T` that allow `null` optional.
 *
 * @template T - Object to modify.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Nullify<T> = PickNotBy<T, null> & Partial<PickBy<T, null>>;

/**
 * Recursively removes the keys `O` from `T`, preserving the remaining property
 * structure.
 *
 * @template T - Object whose nested keys are removed.
 * @template O - Keys to remove at every level.
 */
type _OmitWithoutPartial<T, O extends string> = {
  [key in keyof Omit<T, O>]: O extends keyof T[key]
    ? _OmitWithoutPartial<T[key], O>
    : T[key];
};

/**
 * Applies recursive omission via type {@linkcode _OmitWithoutPartial}, then makes
 * nullable and undefined properties optional.
 *
 * @template T - Object to transform.
 * @template O - Keys to remove at every level.
 */
type _OmitWithPartial<T, O extends string> = PartialUndefiny<
  Nullify<_OmitWithoutPartial<T, O>>
>;

/**
 * Reconstructs `T` after recursive omission, mapping each property through type
 * {@linkcode _OmitWithPartial}.
 *
 * @template T - Object whose nested keys are removed.
 * @template O - Keys to remove at every level.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type OmitRecursive<T, O extends string> = {
  [key in keyof _OmitWithPartial<T, O>]: _OmitWithPartial<T[key], O>;
};

/**
 * Converts an object type into a union of single-key objects.
 *
 * @template T - Object whose properties become union members.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Unionize<T extends Record<string, any>> = {
  [P in keyof T]: { [Q in P]: T[P] };
}[keyof T];

/**
 * Keeps `T` intact when nested children are included, otherwise removes the
 * designated children key.
 *
 * @template T - Object to keep or strip.
 * @template _omit - Children key removed from `T`.
 * @template _withChildren - Whether the children key should be preserved.
 */
type WithChildren<
  T,
  _omit extends string,
  _withChildren extends boolean = false,
> = _withChildren extends true ? T : Omit<T, _omit>;

/**
 * Replaces an empty path `S` with the fallback key `D`.
 *
 * @template S - Accumulated path, possibly empty.
 * @template D - Fallback key used for the root level.
 */
type DefaultK<S extends string, D extends string> = S extends '' ? D : S;

// #region type _FlatMapByKey
/**
 * Flattens nested objects found under the `_omit` key of `T` into a map keyed by
 * delimiter-joined paths, optionally preserving the parent object.
 *
 * @template T - Object whose nested children are flattened.
 * @template _omit - Key holding the nested children to traverse.
 * @template _withChildren - Whether to keep the children key in each entry.
 * @template Delimiter - Separator inserted between path segments.
 * @template Keys - Accumulated path for the current recursion.
 * @template K - Child key currently being visited.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type _FlatMapByKey<
  T extends object,
  _omit extends PickKeysBy<T, object>,
  _withChildren extends boolean = false,
  Delimiter extends string = '.',
  Keys extends string = '',
  K extends string = keyof T[_omit] & string,
> = T extends {
  [Key in _omit]?: any;
}
  ? K extends keyof T[_omit]
    ? T[_omit][K] extends infer TK extends object
      ? | _FlatMapByKey<
            TK,
            _omit,
            _withChildren,
            Delimiter,
            `${Keys}${Delimiter}${K}`
          >
        | {
            [key in DefaultK<Keys, Delimiter>]: WithChildren<
              T,
              _omit,
              _withChildren
            >;
          }
      : {
          [key in DefaultK<Keys, Delimiter>]: WithChildren<T, _omit, _withChildren>;
        }
    : never
  : {
      [key in DefaultK<Keys, Delimiter>]: WithChildren<T, _omit, _withChildren>;
    };

// #region SubTypes
/**
 * Maps each key of `Base` to itself when its value extends `Condition`, and to
 * `never` otherwise.
 *
 * @template Base - Object whose keys are classified.
 * @template Condition - Type used to classify property values.
 */
type FilterFlags<Base, Condition> = {
  [Key in keyof Base]: Base[Key] extends Condition ? Key : never;
};

/**
 * Maps each key of `Base` to `never` when its value extends `Condition`, and to
 * itself otherwise.
 *
 * @template Base - Object whose keys are classified.
 * @template Condition - Type used to classify property values.
 */
type NotFilterFlags<Base, Condition> = {
  [Key in keyof Base]: Base[Key] extends Condition ? never : Key;
};

/**
 * Low-assignability counterpart of type {@linkcode FilterFlags}: a key is kept
 * when `Condition` extends its value type.
 *
 * @template Base - Object whose keys are classified.
 * @template Condition - Type that property values must accommodate.
 */
type FilterFlagsLow<Base, Condition> = {
  [Key in keyof Base]: Condition extends Base[Key] ? Key : never;
};

/**
 * Low-assignability counterpart of type {@linkcode NotFilterFlags}: a key is
 * dropped when `Condition` extends its value type.
 *
 * @template Base - Object whose keys are classified.
 * @template Condition - Type that property values must accommodate.
 */
type NotFilterFlagsLow<Base, Condition> = {
  [Key in keyof Base]: Condition extends Base[Key] ? never : Key;
};

/**
 * Keys of `Base` whose values extend `Condition`.
 *
 * @template Base - Object whose property names are collected.
 * @template Condition - Type that selected values must extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type AllowedNames<Base, Condition> = FilterFlags<Base, Condition>[keyof Base];

/**
 * Keys of `Base` whose values do not extend `Condition`.
 *
 * @template Base - Object whose property names are collected.
 * @template Condition - Type that excluded values must not extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NotAllowedNames<Base, Condition> = NotFilterFlags<
  Base,
  Condition
>[keyof Base];

/**
 * Keys of `Base` whose values are supertypes of `Condition`, collected through
 * type {@linkcode FilterFlagsLow}.
 *
 * @template Base - Object whose property names are collected.
 * @template Condition - Type that selected values must accommodate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type AllowedNamesLow<Base, Condition> = FilterFlagsLow<
  Base,
  Condition
>[keyof Base];

/**
 * Keys of `Base` whose values are not supertypes of `Condition`, collected
 * through type {@linkcode NotFilterFlagsLow}.
 *
 * @template Base - Object whose property names are collected.
 * @template Condition - Type that excluded values must not accommodate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NotAllowedNamesLow<Base, Condition> = NotFilterFlagsLow<
  Base,
  Condition
>[keyof Base];

/**
 * Picks from `Base` the properties whose values extend `Condition`.
 *
 * @template Base - Object to narrow.
 * @template Condition - Type that selected values must extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type SubType<Base extends object, Condition> = Pick<
  Base,
  AllowedNames<Base, Condition>
>;

/**
 * Recursively picks properties of `Base` whose values extend `Condition`,
 * including nested objects.
 *
 * @template Base - Object to narrow at every level.
 * @template Condition - Type that selected values must extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepSubType<Base extends object, Condition> = {
  [
    K in keyof Base as K extends AllowedNames<Base, Condition> ? K : never
  ]: Base[K] extends object ? DeepSubType<Base[K], Condition> : Base[K];
};

/**
 * Picks from `Base` the properties whose values do not extend `Condition`.
 *
 * @template Base - Object to narrow.
 * @template Condition - Type that excluded values must not extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NotSubType<Base extends object, Condition> = Pick<
  Base,
  NotAllowedNames<Base, Condition>
>;

/**
 * Recursively picks properties of `Base` whose values do not extend `Condition`,
 * including nested objects.
 *
 * @template Base - Object to narrow at every level.
 * @template Condition - Type that excluded values must not extend.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepNotSubType<Base extends object, Condition> = {
  [
    K in keyof Base as K extends NotAllowedNames<Base, Condition> ? K : never
  ]: Base[K] extends object ? DeepNotSubType<Base[K], Condition> : Base[K];
};

/**
 * Picks from `Base` the properties whose values are supertypes of `Condition`.
 *
 * @template Base - Object to narrow.
 * @template Condition - Type that selected values must accommodate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type SubTypeLow<Base extends object, Condition> = Pick<
  Base,
  AllowedNamesLow<Base, Condition>
>;

/**
 * Picks from `Base` the properties whose values are not supertypes of `Condition`.
 *
 * @template Base - Object to narrow.
 * @template Condition - Type that excluded values must not accommodate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NotSubTypeLow<Base extends object, Condition> = Pick<
  Base,
  NotAllowedNamesLow<Base, Condition>
>;

// #endregion

/**
 * Recursive index-signature shape underlying type {@linkcode DeepNever}.
 */
interface _Never {
  /**
   * Never-valued entry assigned to every key of type {@linkcode Keys}.
   */
  [key: Keys]: DeepNever;
}

/**
 * Marker type built from interface {@linkcode _Never} used to exclude never-like
 * properties from other types.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type DeepNever = never | _Never;

/**
 * Short alias for type {@linkcode DeepNever}.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Dn = DeepNever;

/**
 * Drops `T` when it matches type {@linkcode DeepNever}; otherwise returns `T`.
 *
 * @template T - Type to filter.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Neverify<T> = T extends DeepNever ? never : T;

/**
 * Record with keys of type {@linkcode Keys} and unknown values.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Ru = Record<Keys, unknown>;

/**
 * Record with keys of type {@linkcode Keys} and `never` values.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Rn = Record<Keys, never>;

/**
 * Record with keys of type {@linkcode Keys} and `any` values.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Ra = Record<Keys, any>;

// #region NoExtraKeys

/**
 * Extracts keys from type T that represent object properties which should be
 * recursively processed for no-extra-keys validation.
 *
 * @template T - The type to extract recursive keys from.
 * @template Schema - The schema type to compare against.
 */
type RecursiveObjectKeys<T, Schema> = {
  [K in keyof T & keyof Schema]: T[K] extends TrueObject ? K : never;
}[keyof T & keyof Schema];

/**
 * Generic type that restricts extra keys deeply on any object type.
 * Works with partial objects and ensures all keys match the schema exactly.
 *
 * @template T - The type to validate (the actual value type).
 * @template Schema - The schema type that defines allowed keys.
 *
 * @remarks
 * This type performs deep validation ensuring:
 * 1. No extra keys are present at the top level
 * 2. All nested object properties are recursively validated
 * 3. Works with partial/optional properties
 * 4. Preserves readonly modifiers
 *
 * @example
 * ```typescript
 * type MySchema = {
 *   name: string;
 *   config?: {
 *     value: number;
 *     nested?: {
 *       deep: boolean;
 *     };
 *   };
 * };
 *
 * // Valid - all keys match schema
 * type Valid = NoExtraKeys<{ name: 'test'; config: { value: 1 } }, MySchema>;
 *
 * // Invalid - 'extra' key is not in schema, will be typed as 'never'
 * type Invalid = NoExtraKeys<{ name: 'test'; extra: true }, MySchema>;
 * ```
 *
 * @see -- type {@linkcode NoExtraKeysStrict} for a stricter version that requires exact match.
 */
export type NoExtraKeys<T, Schema> = T & {
  [K in Exclude<keyof T, keyof Schema>]: never;
} & {
  [K in RecursiveObjectKeys<T, Schema>]: NoExtraKeys<
    NotUndefined<T[K]>,
    NotUndefined<Schema[K]>
  >;
};

/**
 * A stricter version of {@linkcode NoExtraKeys} that also validates
 * that all keys in the schema are present in the type T.
 *
 * @template T - The type to validate (the actual value type).
 * @template Schema - The schema type that defines allowed keys.
 *
 * @remarks
 * Use this when you want to ensure not only that there are no extra keys,
 * but also that all required keys from the schema are present.
 *
 * @example
 * ```typescript
 * type MySchema = {
 *   name: string;
 *   value: number;
 * };
 *
 * // T must have both 'name' and 'value'
 * type Strict = NoExtraKeysStrict<{ name: 'test'; value: 1 }, MySchema>;
 * ```
 */
export type NoExtraKeysStrict<T extends Schema, Schema> = NoExtraKeys<T, Schema>;

/**
 * Leaf string state identifier or a nested map of type {@linkcode StateValueMap}.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type StateValue = string | StateValueMap;

/**
 * Map of string keys to values of type {@linkcode StateValue}, allowing nested
 * state trees.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export interface StateValueMap {
  [key: string]: StateValue;
}

// #endregion NoExtraKeys

/**
 * Adds a string `__id` brand to object `T`, leaving other types unchanged.
 *
 * @template T - Type to brand when it is an object.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Identitfy<T> = T extends object ? T & { __id: string } : T;
