import { CustomMessage } from '@bemedev/i18n';

import { atlasMachine } from './atlas.i18n';
import { catalogMachine } from './catalog.i18n';
import { complexMachine } from './complex.i18n';

/**
 * Counts translation leaves (plain strings and `CustomMessage` values) inside a
 * recursive translation tree.
 */
const countLeaves = (value: unknown): number => {
  if (typeof value === 'string' || value instanceof CustomMessage) return 1;

  if (Array.isArray(value)) {
    return value.reduce<number>((total, item) => total + countLeaves(item), 0);
  }

  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).reduce<number>(
      (total, item) => total + countLeaves(item),
      0,
    );
  }

  return 0;
};

describe('complex machine', () => {
  test('#01 => has at least 100 translations', () => {
    expect(countLeaves(complexMachine.config)).toBeGreaterThanOrEqual(100);
  });

  test('#02 => translates the app name', () => {
    expect(complexMachine.translate('meta.appName').to('en')).toBe('Complex App');
  });

  test('#03 => translates a parameterized message', () => {
    expect(complexMachine.translate('meta.build', { build: 7 }).to('en')).toBe(
      'Build 7',
    );
  });

  test('#04 => translates an enum message', () => {
    expect(
      complexMachine.translate('errors.denied', { role: 'admin' }).to('en'),
    ).toBe('Access denied for administrator');
  });

  test('#05 => translates a plural message (count 3)', () => {
    expect(
      complexMachine.translate('sections.billing.total', { total: 3 }).to('en'),
    ).toBe('3 invoices');
  });

  test('#06 => translates a plural message (count 1)', () => {
    expect(
      complexMachine.translate('sections.billing.total', { total: 1 }).to('en'),
    ).toBe('1 invoice');
  });

  test('#07 => falls back to the default locale for home', () => {
    expect(complexMachine.translate('navigation.home').to('fr-FR')).toBe('Accueil');
  });

  test('#08 => falls back to the default locale for overview title', () => {
    expect(complexMachine.translate('sections.overview.title').to('fr-FR')).toBe(
      'Overview',
    );
  });
});

describe('catalog machine', () => {
  test('#01 => has at least 1000 translations', () => {
    expect(countLeaves(catalogMachine.config)).toBeGreaterThanOrEqual(1000);
  });

  test('#02 => resolves deeply nested array items', () => {
    expect(catalogMachine.translate('groups.[0].items.[3].name').to('en')).toBe(
      'Item 0-3',
    );
  });

  test('#03 => resolves deeply nested array codes', () => {
    expect(catalogMachine.translate('groups.[1].code', { code: 42 }).to('en')).toBe(
      'Code 42',
    );
  });

  test('#04 => translates an object inside nested arrays', () => {
    const item = catalogMachine
      .translate('groups.[0].items.[0]', {
        'groups.[0].items.[0].price': { price: 9 },
      })
      .to('en');

    expect(item).toEqual({
      name: 'Item 0-0',
      description: 'Description 0-0',
      price: '9 EUR',
      tags: ['group-0', 'item-0'],
    });
  });

  test('#05 => uses the French translation for meta.title', () => {
    expect(catalogMachine.translate('meta.title').to('fr-FR')).toBe('Catalogue');
  });

  test('#06 => falls back for groups.[2].title in French', () => {
    expect(catalogMachine.translate('groups.[2].title').to('fr-FR')).toBe('Group 2');
  });
});

describe('atlas machine', () => {
  test('#01 => has at least 1000 translations', () => {
    expect(countLeaves(atlasMachine.config)).toBeGreaterThanOrEqual(1000);
  });

  test('#02 => resolves nested arrays four levels deep', () => {
    expect(
      atlasMachine
        .translate('regions.[0].zones.[1].metrics.[2].value', { value: 7 })
        .to('en'),
    ).toBe('7');
  });

  test('#03 => translates a metric object including its history array', () => {
    const metric = atlasMachine
      .translate('regions.[0].zones.[1].metrics.[2]', {
        'regions.[0].zones.[1].metrics.[2].value': { value: 9 },
      })
      .to('en');

    expect(metric).toEqual({
      label: 'Metric 0-1-2',
      value: '9',
      unit: 'ms',
      history: ['h-0-1-2-0', 'h-0-1-2-1'],
    });
  });

  test('#04 => uses the French partial translation', () => {
    expect(atlasMachine.translate('meta.appName').to('fr-FR')).toBe('Atlas FR');
  });
});
