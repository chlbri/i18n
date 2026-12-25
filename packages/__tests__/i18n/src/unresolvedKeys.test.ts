import { getTranslation, resolveTranslation } from '@bemedev/i18n';

describe('#01 => unresolved traversal paths', () => {
  test('#01 => out-of-bounds index with a trailing segment returns undefined', () => {
    expect(
      getTranslation('en', { inbox: ['One message'] }, 'inbox.[5].deep'),
    ).toBeUndefined();
  });

  test('#02 => non-index segment on an array returns undefined', () => {
    expect(
      getTranslation('en', { inbox: ['One message'] }, 'inbox.0'),
    ).toBeUndefined();
  });

  test('#03 => segment after a leaf returns undefined', () => {
    expect(
      getTranslation('en', { greeting: 'Hello' }, 'greeting.extra'),
    ).toBeUndefined();
  });

  test('#04 => mismatched array shapes are ignored when merging containers', () => {
    expect(
      resolveTranslation(
        [
          ['fr', { items: ['Un'] }],
          ['en', { items: 'Not an array' }],
        ],
        'items',
      ),
    ).toEqual(['Un']);
  });

  test('#05 => mismatched object shapes are ignored when merging containers', () => {
    expect(
      resolveTranslation(
        [
          ['fr', { group: { a: 'A' } }],
          ['en', { group: 'Not an object' }],
        ],
        'group',
      ),
    ).toEqual({ a: 'A' });
  });
});
