import { create } from '@bemedev/i18n';

import {
  nestedMachine,
  translate,
  translateWithLocale,
} from './nestedObjects.fixtures';

describe('recursive translation objects', () => {
  test('#01 => translates a whole nested object', () => {
    const out = translate('user', {
      'user.greeting': { name: 'John' },
      'user.info.age': { age: 3 },
    }).to('en');

    expect(out).toEqual({ greeting: 'Hello John!', info: { age: '3 years old' } });
  });

  test('#02 => translates a whole array', () => {
    const out = translate('inbox', { 'inbox.[1]': { count: 2 } }).to('en');

    expect(out).toEqual(['One message', '2 messages']);
  });

  test('#03 => translates a nested leaf directly', () => {
    expect(translate('user.greeting', { name: 'Jane' }).to('es-ES')).toBe(
      '¡Hola Jane!',
    );
  });

  test('#04 => translates an indexed leaf directly', () => {
    expect(translate('inbox.[1]', { count: 4 }).to('es-ES')).toBe('4 mensajes');
  });

  test('#05 => translates a nested object without arguments (en)', () => {
    expect(translate('labels').to('en')).toEqual({ title: 'Accounts' });
  });

  test('#06 => translates a nested object without arguments (es-ES)', () => {
    expect(translate('labels').to('es-ES')).toEqual({ title: 'Cuentas' });
  });

  test('#07 => translateWithLocale supports container paths', () => {
    expect(
      translateWithLocale('es-ES', {
        key: 'user',
        args: { 'user.greeting': { name: 'Ana' }, 'user.info.age': { age: 4 } },
      }),
    ).toEqual({ greeting: '¡Hola Ana!', info: { age: '4 años' } });
  });

  test('#08 => nested machine config stays accessible', () => {
    expect(nestedMachine.config.user.greeting.translate).toBe('Hello {name}!');
  });

  test('#09 => nested machine locales stay accessible', () => {
    expect(nestedMachine.locales).toEqual(['en', 'es-ES']);
  });
});

describe('recursive fallback to main translation', () => {
  const fallbackMachine = create(
    dt => ({
      user: {
        greeting: dt('Hello {name}!'),
        plain: 'Hi {name}',
        info: { age: dt('{age:number} years old'), bio: 'Default bio' },
      },
      inbox: [dt('One message'), dt('{count:number} messages'), 'Archived'],
      cards: [
        { title: 'Card 1', body: 'Body 1', tags: ['Alpha', 'Beta'] },
        { title: 'Card 2', body: 'Body 2', tags: ['Gamma'] },
      ],
      emptyCheck: { obj: { a: 'A', b: 'B' }, arr: ['X', 'Y'] },
    }),
    'en',
  )
    .provideTranslation('fr', dt => ({
      user: { greeting: dt('Bonjour {name}!'), info: { bio: 'Bio FR' } },
      inbox: [dt('Un message')],
      cards: [{ title: 'Carte 1', tags: [undefined, 'Bêta'] }],
      emptyCheck: { obj: {}, arr: [] },
    }))
    .provideTranslation('fr-CA', dt => ({ user: { greeting: dt('Allô {name}!') } }));

  test('#01 => falls back missing nested object props to main translation', () => {
    const out = fallbackMachine
      .translate('user', {
        'user.greeting': { name: 'John' },
        'user.plain': { name: 'John' },
        'user.info.age': { age: 3 },
      })
      .to('fr');

    expect(out).toEqual({
      greeting: 'Bonjour John!',
      plain: 'Hi John',
      info: { age: '3 years old', bio: 'Bio FR' },
    });
  });

  test('#02 => falls back missing trailing array elements to main translation', () => {
    const out = fallbackMachine
      .translate('inbox', { 'inbox.[1]': { count: 4 } })
      .to('fr');

    expect(out).toEqual(['Un message', '4 messages', 'Archived']);
  });

  test('#03 => falls back missing props inside objects inside arrays recursively', () => {
    const out = fallbackMachine.translate('cards').to('fr');

    expect(out).toEqual([
      { title: 'Carte 1', body: 'Body 1', tags: ['Alpha', 'Bêta'] },
      { title: 'Card 2', body: 'Body 2', tags: ['Gamma'] },
    ]);
  });

  test('#04 => falls back empty objects and empty arrays to main translation', () => {
    expect(fallbackMachine.translate('emptyCheck').to('fr')).toEqual({
      obj: { a: 'A', b: 'B' },
      arr: ['X', 'Y'],
    });
  });

  test('#05 => merges recursively across multi-level locale fallback chain', () => {
    const out = fallbackMachine
      .translate('user', {
        'user.greeting': { name: 'Marc' },
        'user.plain': { name: 'Marc' },
        'user.info.age': { age: 7 },
      })
      .to('fr-CA');

    expect(out).toEqual({
      greeting: 'Allô Marc!',
      plain: 'Hi Marc',
      info: { age: '7 years old', bio: 'Bio FR' },
    });
  });

  test('#06 => unknown key returns empty string', () => {
    expect(fallbackMachine.translateWithLocale('fr', 'unknown.path' as any)).toBe(
      '',
    );
  });
});
