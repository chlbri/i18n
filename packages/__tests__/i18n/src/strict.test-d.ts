import {
  create,
  type RequiredTranslations,
  type TranslationFrom,
} from '@bemedev/i18n';

const base = create(
  dt => ({ greeting: dt('Hello {name}!'), nested: { title: 'Title', count: 1 } }),
  'en',
);

const strictMachine = base.provideTranslation.strict('fr', dt => ({
  greeting: dt('Bonjour {name}!'),
  nested: { title: 'Titre', count: 2 },
}));

test('strict provideTranslation requires every key', () => {
  // @ts-expect-error missing `nested`
  base.provideTranslation.strict('fr', dt => ({ greeting: dt('Bonjour {name}!') }));

  // @ts-expect-error missing `nested.count`
  base.provideTranslation.strict('fr', dt => ({
    greeting: dt('Bonjour {name}!'),
    nested: { title: 'Titre' },
  }));
});

test('strict translations are fully required', () => {
  expectTypeOf<TranslationFrom<typeof strictMachine>>().toEqualTypeOf<
    RequiredTranslations<typeof base.config>
  >();
});

test('later additions keep requiring every key', () => {
  strictMachine.provideTranslation('de', dt => ({
    greeting: dt('Hallo {name}!'),
    nested: { title: 'Titel', count: 3 },
  }));

  // @ts-expect-error missing `nested.title`
  strictMachine.provideTranslation('de', dt => ({
    greeting: dt('Hallo {name}!'),
    nested: { count: 3 },
  }));
});

test('strict accepts plain configs with the shared shape', () => {
  const plain = create(
    { greeting: 'Hello {name}!', nested: { title: 'Title' } },
    'en',
  );

  plain.provideTranslation.strict('fr', {
    greeting: 'Bonjour {name}!',
    nested: { title: 'Titre' },
  });

  plain.provideTranslation.strict('fr', {
    greeting: 'Bonjour {name}!',
    // @ts-expect-error missing `nested.title`
    nested: {},
  });
});
