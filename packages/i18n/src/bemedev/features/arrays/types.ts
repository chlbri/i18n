import type { UnionOmit, UnionToTuple } from '../../globals/types';

/**
 * Recursively enumerates the numeric indexes of a tuple-like type into a union.
 *
 * @template | {@linkcode RuA} `T` - Tuple-like type whose indexes are collected.
 * @template S - Accumulator holding the indexes gathered so far.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type IndexesOfArray<
  T extends readonly unknown[],
  S extends number[] = [],
> = T['length'] extends S['length']
  ? S[number]
  : IndexesOfArray<T, [S['length'], ...S]>;

// type _DivideBy<
//   N extends number,
//   T extends readonly any[],
// > = T['length'] extends N
//   ? [true]
//   : T extends readonly [...TupleOf<T[number], N>, ...infer U]
//     ? [true, ..._DivideBy<N, U>]
//     : never;

// export type DivideTupleLengthBy<
//   N extends number,
//   T extends readonly any[],
// > = _DivideBy<N, T>['length'];

/**
 * Recursively appends `T` to the accumulator until it reaches length `N`.
 *
 * @template T - Element type repeated in the resulting tuple.
 * @template N - Target tuple length.
 * @template R - Accumulator holding the elements added so far.
 */
type _TupleOf<T, N extends number, R extends unknown[] = []> = R['length'] extends N
  ? R
  : _TupleOf<T, N, [...R, T]>;

/**
 * Produces a fixed-length tuple of `T` when `N` is a literal, or an unbounded
 * array of `T` when `N` is `number`.
 *
 * @template T - Element type of the resulting tuple or array.
 * @template N - Requested length; `number` yields a variable-length array.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type TupleOf<T = any, N extends number = number> = N extends N
  ? number extends N
    ? T[]
    : [..._TupleOf<T, N>]
  : never;

/**
 * Reverses the order of the elements of each union member in a readonly tuple.
 *
 * @template | {@linkcode RuA} `T` - Tuple-like type to reverse, distributed over unions.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ReverseArray<T extends RuA> = T extends any
  ? T extends []
    ? T
    : T extends [infer Head, ...infer Tail]
      ? [...ReverseArray<Tail>, Head]
      : T
  : never;

/**
 * Constraint for readonly arrays and tuples shared by the array helpers.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type RuA = readonly unknown[];

/**
 * A mutable or readonly array of `T`.
 *
 * @template T - Element type accepted by the array.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type AnyArray<T = unknown> = ReadonlyArray<T> | T[];

/**
 * Omits the keys `K` from each member of the element union of a tuple, retaining
 * only the resulting object members.
 *
 * @template T - Tuple of object types whose element union is transformed.
 * @template K - Keys to remove from every union member.
 *
 * @see -- type {@linkcode UnionOmit}
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type _NArrayOmit<
  T extends readonly object[],
  K extends keyof T[number] = never,
> = Extract<UnionOmit<T[number], K>, object>;

/**
 * Converts the object union produced by type {@linkcode _NArrayOmit} into a tuple
 * of its members.
 *
 * @template T - Tuple of object types whose elements are transformed.
 * @template K - Keys to remove from every union member.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type NArrayOmit<
  T extends readonly object[],
  K extends keyof T[number] = never,
> = _NArrayOmit<T, K> extends infer N extends object ? UnionToTuple<N> : never;

/**
 * Collects, in their original order, the elements of `T` that are assignable to `U`.
 *
 * @template | {@linkcode AnyArray} `T` - Array or tuple to filter.
 * @template U - Type that element types must extend to be kept.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ExtractArray<T extends AnyArray, U> = T extends readonly [
  infer A,
  ...infer B,
]
  ? A extends U
    ? [A, ...ExtractArray<B, U>]
    : [...ExtractArray<B, U>]
  : [];

/**
 * Collects, in their original order, the elements of `T` that are not assignable
 * to `U`.
 *
 * @template | {@linkcode AnyArray} `T` - Array or tuple to filter.
 * @template U - Type that element types must not extend to be kept.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ExcludeArray<T extends AnyArray, U> = T extends readonly [
  infer A,
  ...infer B,
]
  ? A extends U
    ? ExcludeArray<B, U>
    : [A, ...ExcludeArray<B, U>]
  : [];

/**
 * Collapses an array-like `T` to its element type, returning non-array types
 * unchanged.
 *
 * @template T - Type to reduce.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ReduceArray<T> = T extends AnyArray ? T[number] : T;
/**
 * Collapses an array-like `T` to its first element type, returning non-array
 * types unchanged.
 *
 * @template T - Type to reduce.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ReduceArrayS<T> = T extends AnyArray ? T[0] : T;

/**
 * Recursively collapses nested arrays in `T` down to the innermost element type.
 *
 * @template T - Possibly nested array type to reduce.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ReduceDeepArray<T> =
  ReduceArray<T> extends AnyArray ? ReduceDeepArray<ReduceArray<T>> : ReduceArray<T>;

/**
 * Normalizes `T` into an array type, wrapping non-array values with type
 * {@linkcode AnyArray}.
 *
 * @template T - Value type to normalize.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ToArray<T> = T extends AnyArray ? T : AnyArray<T>;

/**
 * A mutable or readonly array whose elements are `T` or further nested arrays
 * of `T`.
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
export type RecursiveArrayOf<T> =
  | Array<_SingleOrRecursiveArrayOf<T>>
  | ReadonlyArray<_SingleOrRecursiveArrayOf<T>>;

/**
 * A leaf value of type `T` or a nested array built from type {@linkcode RecursiveArrayOf}.
 *
 * @template T - Leaf element type allowed at any nesting depth.
 */
type _SingleOrRecursiveArrayOf<T> = T | RecursiveArrayOf<T>;

/**
 * Enumerates every ordering of the elements of a readonly tuple as a union of
 * tuples.
 *
 * @template | {@linkcode RuA} `T` - Tuple whose elements are permuted.
 * @template I - Indexes currently available for selecting the next element.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Permutations<
  T extends RuA,
  I extends IndexesOfArray<T> = IndexesOfArray<T>,
> = T extends any
  ? I extends I
    ? T['length'] extends 0
      ? []
      : T['length'] extends 1
        ? [T[I]]
        : [
            T[I],
            ...Permutations<
              ExcludeArray<T, T[I]>,
              IndexesOfArray<ExcludeArray<T, T[I]>>
            >,
          ]
    : never
  : never;
