import { translate } from './accountings.i18n';

test('accountings typings are driven by the CLI registry', () => {
  expectTypeOf(translate('1.10.10').to('en')).toEqualTypeOf<string>();

  expectTypeOf(translate('1.10.1011').to('fr')).toEqualTypeOf<string>();

  expectTypeOf(translate('4.41.4111').to('es')).toEqualTypeOf<string>();

  // @ts-expect-error unknown account number
  translate('1.10.999999');

  // @ts-expect-error unknown 2-digit group
  translate('1.99.10');

  // @ts-expect-error unknown 1-digit class
  translate('0.10.10');
});
