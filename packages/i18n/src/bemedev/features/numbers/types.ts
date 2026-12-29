import type { DIGITS } from './constants';

/**
 * Template-literal type that converts the numeric or string literal type `T`
 * into its string representation.
 *
 * @template T - Numeric or string literal type to stringify.
 */
/**
 * ToString type - Auto-generated expression
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ToString<T extends number | string> = `${T}`;

/**
 * Union of the single decimal digits `0` through `9`.
 *
 * Derived from the {@linkcode DIGITS} tuple.
 */
/**
 * Digit type - Auto-generated expression
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Digit = (typeof DIGITS)[number];
