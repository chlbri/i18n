import type { AnyArray } from '../../globals/types';
import type { ENGLISH_LETTERS } from './constants';

/**
 * Values accepted as elements of type {@linkcode ArrayS} in compile-time string
 * concatenation.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type PossibleString = string | number | bigint | boolean | null | undefined;

/**
 * Mutable or readonly array of type {@linkcode PossibleString} elements.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ArrayS = AnyArray<PossibleString>;

/**
 * Union of the lowercase English letters supplied by {@linkcode ENGLISH_LETTERS}.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type LowerLetters = (typeof ENGLISH_LETTERS)[number];
/**
 * Uppercase counterparts of the letters in type {@linkcode LowerLetters}.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type UpperLetters = Uppercase<LowerLetters>;
/**
 * Union of the lowercase and uppercase English letters.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Letters = UpperLetters | LowerLetters;
/**
 * Template literal shape of an email-like string containing `@` followed by a
 * dotted domain.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type Email = `${string}@${string}.${string}`;

/**
 * Joins the elements of `T` into a string literal using `sep` as the separator.
 *
 * @template | {@linkcode ArrayS} `T` - Tuple of stringifiable values to join.
 * @template sep - Literal separator inserted between consecutive elements.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type JoinString<
  T extends ArrayS,
  sep extends PossibleString = ' ',
> = T extends []
  ? ''
  : T extends [PossibleString]
    ? `${T[0]}`
    : T extends [PossibleString, ...infer U extends ArrayS]
      ? `${T[0]}${sep}${JoinString<U, sep>}`
      : string;

/**
 * Wraps the string form of `T` between the `Before` and `After` literals.
 *
 * @template T - Value whose string form is wrapped.
 * @template Before - Literal prefixed to the result.
 * @template After - Literal appended to the result.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type AddString<
  T,
  Before extends string = '',
  After extends string = '',
> = `${Before}${T & string}${After}`;

/**
 * Determines whether `S` ends with `E` and reports the preceding portion.
 *
 * @template S - String literal to inspect.
 * @template E - Suffix to look for.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type StringEndWith<
  S extends string,
  E extends string,
> = S extends `${infer Prev}${E}`
  ? { response: true; full: S; prev: Prev }
  : { response: false; full: S; prev: S };

/**
 * Determines whether `S` starts with `E` and reports the following portion.
 *
 * @template S - String literal to inspect.
 * @template E - Prefix to look for.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type StringStartWith<
  S extends string,
  E extends string,
> = S extends `${E}${infer Next}`
  ? { response: true; full: S; next: Next }
  : { response: false; full: S; next: S };

/**
 * Determines whether `S` contains `E` and reports both surrounding portions.
 *
 * @template S - String literal to inspect.
 * @template E - Substring to look for.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type StringContains<
  S extends string,
  E extends string,
> = S extends `${infer Prev}${E}${infer Next}`
  ? { response: true; full: S; prev: Prev; next: Next }
  : { response: false; full: S; prev: string; next: string };

/**
 * Splits a string literal `S` on each occurrence of `By`, yielding `string[]`
 * when `S` is not a literal.
 *
 * @template S - String literal to split.
 * @template By - Literal delimiter, defaulting to a dot.
 *
 * @remarks Credit to {@link https://stackoverflow.com/a/70831818/11704485 | Matthieu Riegler}.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type SplitStringBy<
  S extends string,
  By extends string = '.',
> = string extends S
  ? string[]
  : S extends ''
    ? []
    : S extends `${infer T}${By}${infer U}`
      ? [T, ...SplitStringBy<U, By>]
      : [S];

/**
 * Extracts the string members of `T`.
 *
 * @template T - Union to filter.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ExtractS<T> = Extract<T, string>;

/**
 * Counts the characters of a string literal by recursing one character at a time.
 *
 * @template T - String literal whose length is computed.
 * @template Counter - Accumulator tracking the characters consumed so far.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type StringLength<
  T extends string,
  Counter extends number[] = [],
> = T extends `${string}${infer Tail}`
  ? StringLength<Tail, [...Counter, 0]>
  : Counter['length'];

/**
 * Compares two numeric literals by counting up to each one, yielding `-1`, `0`,
 * or `1`.
 *
 * @template First - Left-hand operand.
 * @template Second - Right-hand operand.
 * @template Counter - Accumulator used for the comparison.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type StringCompare<
  First extends number,
  Second extends number,
  Counter extends number[] = [],
> = First extends Second
  ? 0
  : Counter['length'] extends First
    ? -1
    : Counter['length'] extends Second
      ? 1
      : StringCompare<First, Second, [...Counter, 0]>;

/**
 * Compares the literal lengths of two strings using type {@linkcode StringCompare}.
 *
 * @template First - String whose length is compared on the left.
 * @template Second - String whose length is compared on the right.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type StringCompareWith<
  First extends string,
  Second extends string,
> = StringCompare<StringLength<First>, StringLength<Second>>;

/**
 * Keeps `T` only when its string length equals `Exact`.
 *
 * @template Exact - Required number of characters.
 * @template T - String literal to validate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type ExactLength<Exact extends number, T extends string> =
  StringCompare<StringLength<T>, Exact> extends 0 ? T : never;

/**
 * Keeps `T` only when its string length is below `Max`.
 *
 * @template Max - Exclusive upper bound on the character count.
 * @template T - String literal to validate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type MaxLength<Max extends number, T extends string> =
  StringCompare<StringLength<T>, Max> extends -1 ? T : never;

/**
 * Keeps `T` when its string length is below or equal to `Max`, combining types
 * {@linkcode MaxLength} and {@linkcode ExactLength}.
 *
 * @template Max - Inclusive upper bound on the character count.
 * @template T - String literal to validate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type MaxOrEqualLength<Max extends number, T extends string> =
  | MaxLength<Max, T>
  | ExactLength<Max, T>;

/**
 * Keeps `T` only when its string length is above `Min`.
 *
 * @template Min - Exclusive lower bound on the character count.
 * @template T - String literal to validate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type MinLength<Min extends number, T extends string> =
  StringCompare<StringLength<T>, Min> extends 1 ? T : never;

/**
 * Keeps `T` when its string length is above or equal to `Min`, combining types
 * {@linkcode MinLength} and {@linkcode ExactLength}.
 *
 * @template Min - Inclusive lower bound on the character count.
 * @template T - String literal to validate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type MinOrEqualLength<Min extends number, T extends string> =
  | MinLength<Min, T>
  | ExactLength<Min, T>;

/**
 * Keeps `T` when its string length lies strictly between `Min` and `Max`.
 *
 * @template Min - Exclusive lower bound on the character count.
 * @template Max - Exclusive upper bound on the character count.
 * @template T - String literal to validate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type InRangeExclusive<
  Min extends number,
  Max extends number,
  T extends string,
> = MinLength<Min, T> & MaxLength<Max, T>;

/**
 * Keeps `T` when its string length lies between `Min` and `Max`, bounds included.
 *
 * @template Min - Inclusive lower bound on the character count.
 * @template Max - Inclusive upper bound on the character count.
 * @template T - String literal to validate.
 *
 * ⚠️ WARNING: This expression is auto-generated and should not be modified.
 * Any manual changes will be overwritten during the next generation.
 *
 * @generated
 * @readonly
 * @author chlbri (bri_lvi@icloud.com)
 */
export type InRangeInclusive<
  Min extends number,
  Max extends number,
  T extends string,
> = MinOrEqualLength<Min, T> & MaxOrEqualLength<Max, T>;
