import {
  BIN,
  DEFAULT_EXCLUDES,
  DEFAULT_OUTPUT,
  DEFAULT_REGEX,
  FACTORY_NAMES,
  I18N_GLOB,
  LIB,
} from '../../../../cli/src/core/constants';

describe('#01 => constants', () => {
  test('#01 => BIN', () => expect(BIN).toBe('i18n-cli'));
  test('#02 => DEFAULT_OUTPUT', () => expect(DEFAULT_OUTPUT).toBe('i18n.gen.ts'));
  test('#03 => LIB', () => expect(LIB).toBe('@bemedev/i18n'));
  test('#04 => I18N_GLOB', () => expect(I18N_GLOB).toBe('**/*.i18n.ts'));

  test('#05 => DEFAULT_EXCLUDES', () =>
    expect(DEFAULT_EXCLUDES).toEqual([
      'node_modules/**',
      'lib/**',
      'dist/**',
      'temp/**',
    ]));

  test('#06 => FACTORY_NAMES', () =>
    expect([...FACTORY_NAMES]).toEqual(['create', 'createI18n']));

  test('#07 => DEFAULT_REGEX accepts i18n files', () =>
    expect(DEFAULT_REGEX.test('app/machine.i18n.ts')).toBe(true));

  test('#08 => DEFAULT_REGEX rejects other files', () =>
    expect(DEFAULT_REGEX.test('app/machine.ts')).toBe(false));
});
