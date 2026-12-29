import { create } from '@bemedev/i18n';

const plainMachine = create({ greeting: 'Hello {name}!' }, 'en').provideTranslation(
  'fr',
  { greeting: 'Bonjour {name}!' },
);

const customMachine = create(
  dt => ({ greeting: dt('Hello {name}!') }),
  'en',
).provideTranslation('fr', dt => ({ greeting: dt('Bonjour {name}!') }));

test('plain string translation keeps base placeholders', () => {
  expectTypeOf(
    plainMachine.translate('greeting', { name: 'Awa' }).to('fr'),
  ).toEqualTypeOf<string>();
});

test('plain string translation missing base placeholder is rejected', () => {
  plainMachine.provideTranslation('de', {
    // @ts-expect-error missing {name} placeholder
    greeting: 'Hallo !',
  });
});

test('custom message translation missing base placeholder is rejected', () => {
  // @ts-expect-error missing {name} placeholder
  customMachine.provideTranslation('de', dt => ({ greeting: dt('Hallo !') }));
});
