import { create } from '@bemedev/i18n';

const machine = create(
  { count: 2, enabled: true, nested: { amount: 12.5, active: false } },
  'en',
).provideTranslation('fr', { count: 5, enabled: false });

const falsyMachine = create({ zero: 0, off: false }, 'en');

describe('primitive translations', () => {
  test('#01 => translates a master number', () =>
    expect(machine.translate('count').to('en')).toBe(2));

  test('#02 => translates a master boolean', () =>
    expect(machine.translate('enabled').to('en')).toBe(true));

  test('#03 => translates a nested number', () =>
    expect(machine.translate('nested.amount').to('en')).toBe(12.5));

  test('#04 => translates a nested boolean', () =>
    expect(machine.translate('nested.active').to('en')).toBe(false));

  test('#05 => uses the locale number override', () =>
    expect(machine.translate('count').to('fr')).toBe(5));

  test('#06 => uses the locale boolean override', () =>
    expect(machine.translate('enabled').to('fr')).toBe(false));

  test('#07 => translates a whole object with primitives', () =>
    expect(machine.translate('nested').to('en')).toEqual({
      amount: 12.5,
      active: false,
    }));

  test('#08 => falls back to the master number when locale omits it', () =>
    expect(machine.translate('nested.amount').to('fr')).toBe(12.5));

  test('#09 => falls back to the master boolean when locale omits it', () =>
    expect(machine.translate('nested.active').to('fr')).toBe(false));

  test('#10 => keeps a zero number leaf', () =>
    expect(falsyMachine.translate('zero').to('en')).toBe(0));

  test('#11 => keeps a false boolean leaf', () =>
    expect(falsyMachine.translate('off').to('en')).toBe(false));
});
