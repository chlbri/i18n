import type { AnyArray } from '../../globals/types';
import type { UndefinedHelper } from '../common/types';

/**
 * Generic callable signature taking `Args` and producing `R`.
 *
 * @template Args - Tuple of accepted arguments.
 * @template R - Type returned by the callable.
 *
 * @param args - Arguments passed to the callable.
 * @returns The result of type `R`.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Fn<Args extends any[] = any[], R = any> = (...args: Args) => R;

/**
 * A callable of type {@linkcode Fn} augmented with the properties of `Tr`.
 *
 * @template | {@linkcode Fn} `Main` - Base callable signature to augment.
 * @template Tr - Object whose properties are merged into the callable.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type FnBasic<Main extends Fn, Tr extends object> = Tr & Main;

/**
 * Predicate that inspects an unknown value, either narrowing it to `T` or simply
 * reporting a boolean result.
 *
 * @template T - Type that a narrowing predicate accepts.
 *
 * @param value - The value to test.
 * @returns Whether the value satisfies the check.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Checker<T = unknown> =
  | ((value: unknown) => value is T)
  | Fn<[unknown], boolean>;

/**
 * Makes every slot of an array or tuple required, marking genuinely optional
 * slots with the {@linkcode UndefinedHelper} sentinel.
 *
 * @template | {@linkcode AnyArray} `T` - Array or tuple whose slots are required.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type _Requirify<T extends AnyArray> = Required<{
  [K in keyof T]-?: undefined extends T[K] ? T[K] | UndefinedHelper : T[K];
}>;

/**
 * Recursively converts sentinel-marked tuple slots back into optional slots.
 *
 * @template | {@linkcode AnyArray} `T` - Required tuple produced by type {@linkcode _Requirify}.
 */
type _UndefinfyTuple<T extends AnyArray> = T extends readonly [
  infer U,
  ...infer Rest,
]
  ? unknown extends U
    ? [U, ..._UndefinfyTuple<Rest>]
    : UndefinedHelper extends U
      ? [Exclude<U, UndefinedHelper>?, ..._UndefinfyTuple<Rest>]
      : [U, ..._UndefinfyTuple<Rest>]
  : T;

/**
 * Union of every prefix of `T`, including `T` itself, in readonly form.
 *
 * @template | {@linkcode AnyArray} `T` - Tuple whose prefixes are enumerated.
 * @template R - Tuple currently being reduced to its next prefix.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Parts<T extends AnyArray, R = _Requirify<T>> = R extends readonly [
  ...infer Rest,
  unknown,
]
  ? Parts<Rest> | Readonly<_UndefinfyTuple<R>>
  : Readonly<T>;

/**
 * Given a full readonly tuple `T1` and one of its prefixes `T2`, produces the
 * remaining ordered suffix as a readonly tuple.
 *
 * @template | {@linkcode AnyArray} `T1` - Full tuple to subtract from.
 * @template T2 - Prefix of `T1` built from type {@linkcode Parts}.
 *
 * @example
 * PartDiff<readonly [1, 2, 3], readonly [1]>
 * // => readonly [2, 3]
 *
 * PartDiff<readonly [1, 2, 3], readonly []>
 * // => readonly [1, 2, 3]
 *
 * PartDiff<[1, 2, 3], [1, 2, 3]>
 * // => readonly []
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PartDiff<
  T1 extends AnyArray,
  T2 extends Parts<T1>,
> = T1 extends readonly [...T2, ...infer Rest] ? Readonly<Rest> : T1;

/**
 * Callable handle that resolves a promise of type `T` and can be cancelled by
 * {@linkcode TimeoutPromise.abort}.
 *
 * @template T - Type produced by the managed promise.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export interface TimeoutPromise<T = any> {
  /**
   * Creates the promise whose resolution is managed by this handle.
   *
   * @returns A promise resolving to `T`.
   */
  (): Promise<T>;

  /**
   * Cancels the pending timeout associated with this handle.
   *
   * @returns Nothing.
   */
  abort: () => void;

  /**
   * Identifier of the timeout, usable for cancellation through a scheduler.
   */
  id: string;
}

/**
 * Extracts the resolved type of a promise managed by type {@linkcode TimeoutPromise}.
 *
 * @template T - Timeout handle to inspect.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type TypeFromTimeout<T extends TimeoutPromise> =
  T extends TimeoutPromise<infer U> ? U : never;

/**
 * Extracts the resolved type shared by the members of an array of type
 * {@linkcode TimeoutPromise}.
 *
 * @template T - Array of timeout handles to inspect.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type TypeFromTimeouts<T extends TimeoutPromise[]> = TypeFromTimeout<
  T[number]
>;

/**
 * Error-first callback that reports only a failure.
 *
 * @param err - The error that occurred.
 * @returns Nothing; the callback reports through its argument.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type CallBackError = (err: any) => void;

/**
 * Error-first callback that also delivers a successful result of type `T`.
 *
 * @template T - Type of the delivered result.
 *
 * @param err - The error that occurred, if any.
 * @param result - The produced result of type `T`.
 * @returns Nothing; the callback reports through its arguments.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type CallBackResult<T = any> = (err: any, result: T) => void;

/**
 * Union of the error-only and error-with-result callback forms accepted by
 * asynchronous helpers.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Callback = CallBackError | CallBackResult;

/**
 * Derives the result type carried by type {@linkcode Callback}: `void` for an
 * error-only callback, otherwise the type of its second parameter.
 *
 * @template Cb - Callback whose result type is inferred.
 */
type GetResult<Cb extends Callback> = Parameters<Cb>['length'] extends 2
  ? Parameters<Cb>[1]
  : void;

/**
 * Parameter tuple accepted by a callback-based function: arbitrary leading
 * arguments followed by a trailing type {@linkcode Callback}.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type CbParams = [...any[], Callback];

/**
 * Transforms a callback-style parameter tuple into an async callable whose
 * promoted result is derived from the trailing type {@linkcode Callback}.
 *
 * @template T - Parameter tuple ending with a callback.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ResultFrom<T> = T extends [
  ...infer Args extends any[],
  infer Cb extends Callback,
]
  ? Fn<Args, Promise<GetResult<Cb>>>
  : never;
