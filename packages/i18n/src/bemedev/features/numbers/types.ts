import type { DIGITS } from './constants';

/**
 * Stringified form of a numeric or string literal via a template literal type.
 *
 * @template T - The number or string literal to convert.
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
 * Union of the single decimal digits provided by {@linkcode DIGITS}.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Digit = (typeof DIGITS)[number];
