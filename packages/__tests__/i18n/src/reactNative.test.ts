import { create } from '@bemedev/i18n';

const machine = create(
  dt => ({
    number: dt('{n:number}', { number: { n: {} } }),
    plural: dt('{n:plural}', {
      plural: { n: { one: 'one item', other: '{?} items' } },
    }),
    conjunction: dt('{values:list}', { list: { values: {} } }),
    disjunction: dt('{values:list}', { list: { values: { type: 'disjunction' } } }),
    unit: dt('{values:list}', { list: { values: { type: 'unit' } } }),
    date: dt('{d:date}', { date: { d: {} } }),
  }),
  'en',
);

const nativeIntl = Intl;

afterEach(() => vi.unstubAllGlobals());

describe('#01 => Intl is absent', () => {
  beforeEach(() => vi.stubGlobal('Intl', undefined));

  test('#01 => number falls back to String', () =>
    expect(machine.translate('number', { n: 42 }).to('en')).toBe('42'));

  test('#02 => plural uses the minimal other rule', () =>
    expect(machine.translate('plural', { n: 2 }).to('en')).toBe('2 items'));

  test('#03 => plural one uses the minimal one rule', () =>
    expect(machine.translate('plural', { n: 1 }).to('en')).toBe('one item'));

  test('#04 => list uses the conjunction fallback', () =>
    expect(machine.translate('conjunction', { values: ['a', 'b'] }).to('en')).toBe(
      'a and b',
    ));

  const date = new Date(0);

  test('#05 => date falls back to String', () =>
    expect(machine.translate('date', { d: date }).to('en')).toBe(String(date)));
});

describe('#02 => Intl has no constructors', () => {
  beforeEach(() => vi.stubGlobal('Intl', {}));

  test('#01 => number falls back to String', () =>
    expect(machine.translate('number', { n: 42 }).to('en')).toBe('42'));

  test('#02 => list uses the conjunction fallback', () =>
    expect(machine.translate('conjunction', { values: ['a', 'b'] }).to('en')).toBe(
      'a and b',
    ));
});

describe('#03 => Hermes without ListFormat', () => {
  beforeEach(() =>
    vi.stubGlobal('Intl', {
      NumberFormat: nativeIntl.NumberFormat,
      DateTimeFormat: nativeIntl.DateTimeFormat,
      PluralRules: nativeIntl.PluralRules,
    }),
  );

  test('#01 => conjunction joins two values', () =>
    expect(machine.translate('conjunction', { values: ['a', 'b'] }).to('en')).toBe(
      'a and b',
    ));

  test('#02 => conjunction joins three values', () =>
    expect(
      machine.translate('conjunction', { values: ['a', 'b', 'c'] }).to('en'),
    ).toBe('a, b and c'));

  test('#03 => disjunction joins three values', () =>
    expect(
      machine.translate('disjunction', { values: ['a', 'b', 'c'] }).to('en'),
    ).toBe('a, b or c'));

  test('#04 => unit joins three values', () =>
    expect(machine.translate('unit', { values: ['a', 'b', 'c'] }).to('en')).toBe(
      'a, b, c',
    ));

  test('#05 => single value is kept', () =>
    expect(machine.translate('conjunction', { values: ['a'] }).to('en')).toBe('a'));

  test('#06 => empty list is empty', () =>
    expect(machine.translate('conjunction', { values: [] }).to('en')).toBe(''));

  test('#07 => plural still uses the native rules', () =>
    expect(machine.translate('plural', { n: 1 }).to('en')).toBe('one item'));
});

describe('#04 => Intl constructors throw or select an unmapped rule', () => {
  beforeEach(() =>
    vi.stubGlobal('Intl', {
      NumberFormat: class {
        constructor() {
          throw new Error('NumberFormat');
        }
      },
      DateTimeFormat: class {
        constructor() {
          throw new Error('DateTimeFormat');
        }
      },
      PluralRules: class {
        select() {
          return 'few';
        }
      },
      ListFormat: class {
        constructor() {
          throw new Error('ListFormat');
        }
      },
    }),
  );

  test('#01 => number falls back to String', () =>
    expect(machine.translate('number', { n: 42 }).to('en')).toBe('42'));

  const date = new Date(0);

  test('#02 => date falls back to String', () =>
    expect(machine.translate('date', { d: date }).to('en')).toBe(String(date)));

  test('#03 => list falls back to the conjunction join', () =>
    expect(machine.translate('conjunction', { values: ['a', 'b'] }).to('en')).toBe(
      'a and b',
    ));

  test('#04 => unmapped plural rule falls back to other', () =>
    expect(machine.translate('plural', { n: 3 }).to('en')).toBe('3 items'));
});

describe('#05 => PluralRules throws', () => {
  beforeEach(() =>
    vi.stubGlobal('Intl', {
      NumberFormat: nativeIntl.NumberFormat,
      PluralRules: class {
        constructor() {
          throw new Error('PluralRules');
        }
      },
    }),
  );

  test('#01 => one still uses the one form', () =>
    expect(machine.translate('plural', { n: 1 }).to('en')).toBe('one item'));

  test('#02 => other still uses the other form', () =>
    expect(machine.translate('plural', { n: 2 }).to('en')).toBe('2 items'));
});
