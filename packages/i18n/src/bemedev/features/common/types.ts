import type { Fn, RecursiveArrayOf } from '../../globals/types';

/**
 * A single `T` or a nested array of `T` produced by type {@linkcode RecursiveArrayOf}.
 *
 * @template T - Leaf element type allowed at any nesting depth.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type SingleOrRecursiveArrayOf<T> = T | RecursiveArrayOf<T>;

/**
 * Short alias for type {@linkcode SingleOrRecursiveArrayOf}.
 *
 * @template T - Leaf element type allowed at any nesting depth.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type SoRa<T> = SingleOrRecursiveArrayOf<T>;

/**
 * Union of the scalar primitive types: `string`, `number`, and `boolean`.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Primitive2 = string | number | boolean;
/**
 * Union of type {@linkcode Primitive2} with the two nullish values.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Primitive = Primitive2 | undefined | null;

/**
 * A single `T`, a mutable array of `T`, or a readonly array of `T`.
 *
 * @template T - Element type accepted by the wrapper.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type SingleOrArray<T> = T | T[] | ReadonlyArray<T>;

/**
 * Short alias for type {@linkcode SingleOrArray}.
 *
 * @template T - Element type accepted by the wrapper.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type SoA<T> = SingleOrArray<T>;

/**
 * Map with keys of type {@linkcode Keys} whose values hold primitive objects or
 * nested arrays of them.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PrimitiveObjectMap = { [key: Keys]: SoRa<_PrimitiveObject> };

/**
 * Recursive union of a primitive value and a nested map of primitive values.
 */
type _PrimitiveObject = Primitive | PrimitiveObjectMap;

/**
 * A primitive value or an object built from primitive values, optionally nested
 * inside single or recursive arrays.
 *
 * @see -- type {@linkcode PrimitiveObjectMap}
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PrimitiveObject = SoRa<_PrimitiveObject>;

/**
 * Restricted form of the built-in `Extract` utility where `U` must extend `T`.
 *
 * @template T - Union to filter.
 * @template U - Subtype of `T` selecting the retained members.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NExtract<T, U extends T> = Extract<T, U>;
/**
 * Restricted form of the built-in `Exclude` utility where `U` must extend `T`.
 *
 * @template T - Union to filter.
 * @template U - Subtype of `T` selecting the removed members.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NExclude<T, U extends T> = Exclude<T, U>;

/**
 * Removes `undefined` from `T`.
 *
 * @template T - Union to strip of `undefined`.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NotUndefined<T> = Exclude<T, undefined>;

/**
 * Short alias for type {@linkcode NotUndefined}.
 *
 * @template T - Union to strip of `undefined`.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Nu<T> = NotUndefined<T>;

/**
 * Adds `undefined` to `T`.
 *
 * @template T - Type to make optionally undefined.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Undefiny<T> = T | undefined;

/**
 * Short alias for type {@linkcode Undefiny}.
 *
 * @template T - Type to make optionally undefined.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Un<T> = Undefiny<T>;

/**
 * Resolves to `A` when it is assignable to `B`, otherwise resolves to `B`.
 *
 * @template A - Candidate type to keep when compatible.
 * @template B - Fallback type used when `A` is incompatible.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Cast<A, B> = A extends B ? A : B;

/**
 * Property-key type accepted by mapped types and `Omit`-style utilities.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Keys = keyof any;

/**
 * String names returned by the JavaScript `typeof` operator.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type TypeStrings =
  | 'string'
  | 'number'
  | 'boolean'
  | 'bigint'
  | 'symbol'
  | 'undefined'
  | 'object'
  | 'function';

/**
 * Recursive description of permitted values for each key of type {@linkcode Keys},
 * allowing string type names, type {@linkcode Checker2} predicates, and nested maps.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type KeyTypes = {
  [K in Keys]: TypeStrings | Checker2 | KeyTypes;
};

/**
 * Removes `null` and `undefined` from `T`, falling back to `any` for nullable
 * inputs.
 *
 * @template T - Type to make non-nullish.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NonN<T> = T extends undefined | null ? any : NonNullable<T>;

/**
 * Substitutes nullish `T` with the fallback `U`, otherwise preserves `T`.
 *
 * @template T - Type that may be nullish.
 * @template U - Fallback type used when `T` is nullish.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Defaulted<T, U extends NonN<T>> = undefined extends T
  ? U
  : null extends T
    ? U
    : never extends T
      ? U
      : T;

// export type Defaulted<T, U extends NonN<T>> = T extends
//   | undefined
//   | never
//   | null
//   ? U
//   : T;

/**
 * Infers the shared key union of a union of record types.
 *
 * @template U - Union of record types to inspect.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type UnionKeys<U> = U extends Record<infer K, any> ? K : never;

/**
 * First stage of union-to-intersection conversion using contra-variant inference,
 * leaving a bare `boolean` union untouched.
 *
 * @template U - Union to convert.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type _UnionToIntersection1<U> = boolean extends U
  ? U
  : (U extends any ? (k: U) => void : never) extends (k: infer I) => void
    ? I
    : never;

/**
 * Second stage of union-to-intersection conversion, mapping each key of type
 * {@linkcode UnionKeys} back to its contributed type.
 *
 * @template U - Intermediate union produced by the first conversion stage.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type _UnionToIntersection2<U> = {
  [K in UnionKeys<U>]: U extends Record<K, infer T> ? T : never;
};

/**
 * Converts a union of record types into an intersection by applying the two
 * internal conversion helpers in sequence.
 *
 * @template U - Union to convert.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type UnionToIntersection<U> = _UnionToIntersection2<_UnionToIntersection1<U>>;

/**
 * Applies `Omit` to every member of a union, distributing the result.
 *
 * @template T - Union whose members are transformed.
 * @template K - Keys to remove from each member.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type UnionOmit<T, K extends Keys> = T extends any ? Omit<T, K> : never;

/**
 * Distributing omit restricted to keys present on `T`.
 *
 * @template T - Union whose members are transformed.
 * @template K - Keys of `T` to remove from each member.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type UnionNOmit<T, K extends keyof T> = UnionOmit<T, K>;

/**
 * Extracts the last member of a union according to TypeScript's inference order.
 *
 * @template T - Union to inspect.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type LastOfUnion<T> = (
  (T extends any ? (x: () => T) => void : never) extends (x: infer I) => void
    ? I
    : never
) extends () => infer U
  ? U
  : never;

/**
 * Builds a tuple from a union by repeatedly removing the member returned by type
 * {@linkcode LastOfUnion}.
 *
 * @template T - Union to convert.
 * @template A - Accumulator holding the extracted members in reverse order.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type UnionToTuple<T, A extends any[] = []> = [T] extends [never]
  ? A
  : UnionToTuple<Exclude<T, LastOfUnion<T>>, [LastOfUnion<T>, ...A]>;

// #endregion

/**
 * Predicate that narrows an unknown input to `T`.
 *
 * @template T - Type that a passing value is narrowed to.
 *
 * @param value - The value to test.
 * @returns Whether `value` is of type `T`.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Checker2<T = unknown> = (value: unknown) => value is T;
// | ((value: unknown) => boolean);

/**
 * Mutual-assignability check that yields `true` only when `T` and `U` are the
 * same type.
 *
 * @template T - First type to compare.
 * @template U - Second type to compare.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Equals<T, U> = T extends U ? (U extends T ? true : false) : false;

/**
 * Constructor-like object usable with `instanceof` through `Symbol.hasInstance`.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Classe = { [Symbol.hasInstance]: Fn<any, boolean> };

/**
 * Sentinel class used as a type-level marker for optional tuple parameters.
 * Its private constructor prevents instantiation.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export class UndefinedHelper {
  /**
   * Branded string identifying the missing-value marker.
   */
  readonly __NO_TYPE__ = '@bemedev/addons/NO_TYPE';

  /**
   * Prevents external instantiation; instances are never created at runtime.
   */
  private constructor() {}
}
