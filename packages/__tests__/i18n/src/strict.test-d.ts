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

const deepBase = create(
  dt => ({
    level1: {
      level2: {
        level3: {
          level4: {
            title: dt('Deep {name}!'),
            count: 7,
            enabled: true,
            numbers: [1, 2],
            items: [
              {
                label: dt('Item'),
                active: true,
                scores: [10, 20],
                meta: { hidden: false },
              },
            ],
          },
        },
      },
    },
  }),
  'en',
);

const deepStrict = deepBase.provideTranslation.strict('fr', dt => ({
  level1: {
    level2: {
      level3: {
        level4: {
          title: dt('Profond {name}!'),
          count: 8,
          enabled: false,
          numbers: [3, 4],
          items: [
            {
              label: dt('Élément'),
              active: false,
              scores: [30, 40],
              meta: { hidden: true },
            },
          ],
        },
      },
    },
  },
}));

test('deep strict translations remain fully required', () => {
  expectTypeOf<TranslationFrom<typeof deepStrict>>().toEqualTypeOf<
    RequiredTranslations<typeof deepBase.config>
  >();
});

test('deep strict numeric arrays keep number element types', () => {
  type Numbers = TranslationFrom<
    typeof deepStrict
  >['level1']['level2']['level3']['level4']['numbers'];

  expectTypeOf<Numbers>().toEqualTypeOf<[number, number]>();
});

test('deep strict item objects keep nested array types', () => {
  type Items = TranslationFrom<
    typeof deepStrict
  >['level1']['level2']['level3']['level4']['items'];

  expectTypeOf<Items[number]['scores']>().toEqualTypeOf<[number, number]>();
});

test('deep strict item objects keep nested boolean types', () => {
  type Items = TranslationFrom<
    typeof deepStrict
  >['level1']['level2']['level3']['level4']['items'];

  expectTypeOf<Items[number]['meta']>().toEqualTypeOf<{ hidden: boolean }>();
});

test('deep strict rejects a missing key at the fourth level', () => {
  // @ts-expect-error missing level4.enabled
  deepBase.provideTranslation.strict('fr', dt => ({
    level1: {
      level2: {
        level3: {
          level4: {
            title: dt('Profond {name}!'),
            count: 8,
            numbers: [3, 4],
            items: [
              {
                label: dt('Élément'),
                active: false,
                scores: [30, 40],
                meta: { hidden: true },
              },
            ],
          },
        },
      },
    },
  }));
});

test('deep strict rejects a missing key inside a nested array object', () => {
  // @ts-expect-error missing meta.hidden
  deepBase.provideTranslation.strict('fr', dt => ({
    level1: {
      level2: {
        level3: {
          level4: {
            title: dt('Profond {name}!'),
            count: 8,
            enabled: false,
            numbers: [3, 4],
            items: [
              { label: dt('Élément'), active: false, scores: [30, 40], meta: {} },
            ],
          },
        },
      },
    },
  }));
});

test('deep strict rejects a missing tuple element', () => {
  // @ts-expect-error missing second number
  deepBase.provideTranslation.strict('fr', dt => ({
    level1: {
      level2: {
        level3: {
          level4: {
            title: dt('Profond {name}!'),
            count: 8,
            enabled: false,
            numbers: [3],
            items: [
              {
                label: dt('Élément'),
                active: false,
                scores: [30, 40],
                meta: { hidden: true },
              },
            ],
          },
        },
      },
    },
  }));
});

test('deep strict rejects a wrong number at the fourth level', () => {
  // @ts-expect-error count must be a number
  deepBase.provideTranslation.strict('fr', dt => ({
    level1: {
      level2: {
        level3: {
          level4: {
            title: dt('Profond {name}!'),
            count: '8',
            enabled: false,
            numbers: [3, 4],
            items: [
              {
                label: dt('Élément'),
                active: false,
                scores: [30, 40],
                meta: { hidden: true },
              },
            ],
          },
        },
      },
    },
  }));
});

test('deep strict rejects a wrong number inside an array', () => {
  // @ts-expect-error array entries must be numbers
  deepBase.provideTranslation.strict('fr', dt => ({
    level1: {
      level2: {
        level3: {
          level4: {
            title: dt('Profond {name}!'),
            count: 8,
            enabled: false,
            numbers: [3, '4'],
            items: [
              {
                label: dt('Élément'),
                active: false,
                scores: [30, 40],
                meta: { hidden: true },
              },
            ],
          },
        },
      },
    },
  }));
});

test('deep strict rejects a wrong boolean at the fourth level', () => {
  // @ts-expect-error enabled must be a boolean
  deepBase.provideTranslation.strict('fr', dt => ({
    level1: {
      level2: {
        level3: {
          level4: {
            title: dt('Profond {name}!'),
            count: 8,
            enabled: 'false',
            numbers: [3, 4],
            items: [
              {
                label: dt('Élément'),
                active: false,
                scores: [30, 40],
                meta: { hidden: true },
              },
            ],
          },
        },
      },
    },
  }));
});

test('deep strict rejects a wrong boolean inside a nested array object', () => {
  // @ts-expect-error active must be a boolean
  deepBase.provideTranslation.strict('fr', dt => ({
    level1: {
      level2: {
        level3: {
          level4: {
            title: dt('Profond {name}!'),
            count: 8,
            enabled: false,
            numbers: [3, 4],
            items: [
              {
                label: dt('Élément'),
                active: 1,
                scores: [30, 40],
                meta: { hidden: true },
              },
            ],
          },
        },
      },
    },
  }));
});
