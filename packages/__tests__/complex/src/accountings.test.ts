import {
  accountingMachine,
  accountings,
  translate,
  translateWithLocale,
} from './accountings.i18n';

const locales = accountingMachine.locales;
type Locale = (typeof locales)[number];
const classes = Object.keys(accountings.en);

const accountKeys = classes.flatMap(className =>
  Object.keys((accountings.en as any)[className]).flatMap(groupName =>
    Object.keys((accountings.en as any)[className][groupName]),
  ),
);

/** Deterministic sample of 100 account numbers spread across all classes. */
const sampleSize = 100;
const sample = Array.from(
  { length: sampleSize },
  (_, index) => accountKeys[Math.floor((index * accountKeys.length) / sampleSize)]!,
);

const pathFor = (key: string) => `${key.slice(0, 1)}.${key.slice(0, 2)}.${key}`;

const expectedFor = (locale: Locale, key: string) =>
  (accountings as any)[locale][key.slice(0, 1)][key.slice(0, 2)][key];

const countAccounts = (locale: Locale) =>
  Object.values((accountings as any)[locale]).reduce<number>(
    (total, groups: any) =>
      total +
      Object.values(groups).reduce<number>(
        (sum, accounts: any) => sum + Object.keys(accounts).length,
        0,
      ),
    0,
  );

describe('accountings machine', () => {
  test('#01 => groups accounts by 1-digit class and 2-digit group', () => {
    expect(classes).toEqual(
      expect.arrayContaining(['1', '2', '3', '4', '5', '6', '7', '8', '9']),
    );

    // Account 10 -> class 1 -> group 10.
    expect((accountings as any).en['1']['10']['10']).toContain('Capital');

    // Account 1011 -> class 1 -> group 10 as well.
    expect((accountings as any).en['1']['10']['1011']).toContain(
      'Subscribed capital',
    );

    expect(accountingMachine.name).toBe('accountings');
    expect(accountingMachine.locales).toEqual(['en', 'fr', 'es']);
  });

  test('#02 => contains at least 1000 accounts in every locale', () => {
    for (const locale of locales) {
      expect(countAccounts(locale)).toBeGreaterThanOrEqual(1000);
    }
  });

  test('#03 => translates 100 sampled account descriptions in en, fr and es', () => {
    expect(sample).toHaveLength(sampleSize);

    for (const key of sample) {
      const path = pathFor(key);

      for (const locale of locales) {
        expect(translate(path as any).to(locale)).toBe(expectedFor(locale, key));
      }
    }
  });

  test('#04 => matches the long.test random-case logic', () => {
    const LEN = 250;
    const cases = Array.from({ length: LEN }, (_, index) => {
      const key = accountKeys[Math.floor(Math.random() * accountKeys.length)]!;
      const locale = locales[Math.floor(Math.random() * locales.length)]!;
      return [index, key, locale] as const;
    });

    for (const [, key, locale] of cases) {
      const path = pathFor(key);
      const expected = expectedFor(locale, key);

      expect(translate(path as any).to(locale)).toBe(expected);
      expect(translateWithLocale(locale, path as any)).toBe(expected);
    }
  });
});
