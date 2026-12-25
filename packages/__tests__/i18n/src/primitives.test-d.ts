import { create, translation } from '@bemedev/i18n';

const machine = create(
  { count: 2, enabled: true, nested: { amount: 12.5, active: false } },
  'en',
).provideTranslation('fr', {
  count: 3,
  enabled: false,
  nested: { amount: 4, active: true },
});

test('numeric and boolean translations keep their master types', () => {
  expectTypeOf(machine.translate('count').to('en')).toEqualTypeOf<number>();
  expectTypeOf(machine.translate('enabled').to('en')).toEqualTypeOf<boolean>();
  expectTypeOf(machine.translate('nested.amount').to('en')).toEqualTypeOf<number>();
  expectTypeOf(machine.translate('nested.active').to('en')).toEqualTypeOf<boolean>();
});

test('translation keys accept only their master primitive type', () => {
  machine.provideTranslation('de', {
    // @ts-expect-error number master rejects string
    count: '3',
    // @ts-expect-error boolean master rejects string
    enabled: 'false',
    nested: {
      // @ts-expect-error number master rejects boolean
      amount: true,
      // @ts-expect-error boolean master rejects number
      active: 1,
    },
  });
});

test('derived translations require their master primitive types', () => {
  const derived = translation.derived<typeof machine.config>({
    count: 4,
    enabled: true,
    nested: { amount: 2, active: false },
  });

  expectTypeOf(derived('count')).toEqualTypeOf<number>();
  expectTypeOf(derived('enabled')).toEqualTypeOf<boolean>();

  translation.derived<typeof machine.config>({
    // @ts-expect-error number master rejects string
    count: '4',
    enabled: true,
    nested: { amount: 2, active: false },
  });
});
