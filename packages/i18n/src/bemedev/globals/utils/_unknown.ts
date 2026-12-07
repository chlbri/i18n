/**
 * Reinterprets an arbitrary value as the caller-supplied type `T` without a runtime
 * check. Useful at type-only boundaries where a `unknown` value is known to be of a
 * more specific type.
 *
 * @template T - The type to cast `value` to.
 * @param value - The value to reinterpret; may be omitted.
 * @returns The supplied value viewed as type `T`.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export const _unknown = <T>(value?: unknown) => value as T;
