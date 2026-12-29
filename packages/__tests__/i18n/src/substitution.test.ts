import { create, defineTranslation, getTranslation } from '@bemedev/i18n';

const machine = create(
  dt => ({
    repeated: dt('{name} and {name}'),
    mixed: dt('{n:number} and {n:plural}', {
      number: { n: {} },
      plural: { n: { one: 'one item', other: '{?} items' } },
    }),
    prefix: dt('{name} has {n:number}', { number: { n: {} } }),
    prefixReversed: dt('{n:number} is {name}', { number: { n: {} } }),
    manyRepeated: dt(
      '{n:number}:{name} {n:number}:{name} {name}:{n:number} {n:number}:{name} {n:number}:{name}',
      { number: { n: {} } },
    ),
    literal: dt('{value}'),
  }),
  'en',
);

const missingPlaceholderMachine = create(
  { greeting: 'Hello {name}!' },
  'en',
).provideTranslation('fr', { greeting: 'Bonjour !' } as any);

describe('performSubstitution regressions', () => {
  describe('#01 => repeated placeholders', () => {
    test('#01 => repeated untyped placeholder is replaced every time', () => {
      expect(machine.translate('repeated', { name: 'Awa' }).to('en')).toBe(
        'Awa and Awa',
      );
    });

    test('#02 => repeated typed argument is formatted per occurrence', () => {
      expect(machine.translate('mixed', { n: 2 }).to('en')).toBe('2 and 2 items');
    });

    test('#03 => mixed number and plural handles singular', () => {
      expect(machine.translate('mixed', { n: 1 }).to('en')).toBe('1 and one item');
    });

    test('#04 => repeated option handles mixed placement across five occurrences', () => {
      expect(machine.translate('manyRepeated', { n: 2, name: 'Awa' }).to('en')).toBe(
        '2:Awa 2:Awa Awa:2 2:Awa 2:Awa',
      );
    });
  });

  describe('#02 => argument names with a shared prefix', () => {
    test('#01 => shorter argument does not consume longer placeholder', () => {
      expect(machine.translate('prefix', { n: 2, name: 'Awa' }).to('en')).toBe(
        'Awa has 2',
      );
    });

    test('#02 => reversed argument order gives the same result', () => {
      expect(machine.translate('prefix', { name: 'Awa', n: 2 }).to('en')).toBe(
        'Awa has 2',
      );
    });

    test('#03 => shorter typed argument before longer placeholder', () => {
      expect(
        machine.translate('prefixReversed', { n: 2, name: 'Awa' }).to('en'),
      ).toBe('2 is Awa');
    });

    test('#04 => shorter typed argument before longer placeholder #2 (reversed)', () => {
      expect(
        machine.translate('prefixReversed', { name: 'Awa', n: 2 }).to('en'),
      ).toBe('2 is Awa');
    });
  });

  describe('#03 => translation without base placeholder', () => {
    test('#01 => plain string locale does not throw', () => {
      expect(
        missingPlaceholderMachine.translate('greeting', { name: 'Awa' }).to('fr'),
      ).toBe('Bonjour !');
    });

    test('#02 => custom message locale ignores unused arguments', () => {
      expect(
        getTranslation(
          'fr',
          { greeting: defineTranslation('Bonjour !') },
          'greeting',
          { name: 'Awa' },
        ),
      ).toBe('Bonjour !');
    });
  });

  describe('#04 => dollar sequences in argument values', () => {
    test('#01 => double dollar is preserved', () => {
      expect(machine.translate('literal', { value: '$$5' }).to('en')).toBe('$$5');
    });

    test('#02 => dollar ampersand is preserved', () => {
      expect(machine.translate('literal', { value: '$&' }).to('en')).toBe('$&');
    });
  });
});
