import { create } from '@bemedev/i18n';

const base = create(
  { greeting: 'Hello', nested: { title: 'Title', count: 1 } },
  'en',
);

describe('provideTranslation.strict', () => {
  const machine = base.provideTranslation.strict('fr', {
    greeting: 'Bonjour',
    nested: { title: 'Titre', count: 2 },
  });

  test('#01 => keeps the previous locales', () => {
    expect(machine.locales).toEqual(['en', 'fr']);
  });

  test('#02 => installs the complete translation', () => {
    expect(machine.translate('greeting').to('fr')).toBe('Bonjour');
  });

  test('#03 => translates nested complete keys', () => {
    expect(machine.translate('nested.count').to('fr')).toBe(2);
  });

  test('#04 => remains chainable with regular calls', () => {
    const next = machine.provideTranslation('de', {
      greeting: 'Hallo',
      nested: { title: 'Titel', count: 3 },
    });

    expect(next.translate('nested.title').to('de')).toBe('Titel');
  });
});
