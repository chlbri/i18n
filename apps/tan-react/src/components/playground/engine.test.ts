import { describe, expect, test } from 'vite-plus/test';

import {
  applyFullTextEdit,
  buildPartOptions,
  createEmptyParts,
  evaluatePartsWithI18n,
  generateMachineSnippet,
  isValidLocaleTag,
  joinPartsText,
  mergePartWithPrevious,
  placeOptionInPart,
  replaceBaseLanguage,
  slicePartAtSpace,
  tokenizeForSlicing,
  validatePartKeys,
} from './engine';
import {
  PART_UNDERLINE_COLORS,
  PART_UNDERLINE_COLOR_COUNT,
  getPartUnderlineColor,
} from './theme';
import type { TextPart } from './types';

describe('#01 => createEmptyParts & applyFullTextEdit', () => {
  const empty = createEmptyParts();

  test('#01 => starts with one part', () => expect(empty).toHaveLength(1));
  test('#02 => default key is part_1', () => expect(empty[0].key).toBe('part_1'));
  test('#03 => starts with empty text', () => expect(empty[0].text).toBe(''));

  describe('#04 => preserves slices when editing inside one slice', () => {
    const typed = applyFullTextEdit(empty, 'Hello world today');
    const sliced = slicePartAtSpace(typed, typed[0].id, 5, 6, 2)!;
    const edited = applyFullTextEdit(sliced.parts, 'Hello there today');

    test('#01 => keeps two slices', () => expect(edited).toHaveLength(2));

    test('#02 => first slice stays untouched', () => {
      expect(edited[0].text).toBe('Hello');
    });

    test('#03 => second slice receives edit', () => {
      expect(edited[1].text).toBe('there today');
    });

    test('#04 => joined text matches edited text', () => {
      expect(joinPartsText(edited)).toBe('Hello there today');
    });
  });
});

describe('#02 => slicePartAtSpace & mergePartWithPrevious', () => {
  const initial = applyFullTextEdit(createEmptyParts(), 'Total is 149.95 today');
  const firstId = initial[0].id;
  const tokens = tokenizeForSlicing(initial[0].text);
  const insideWord = slicePartAtSpace(initial, firstId, 2, 3, 2);
  const firstCut = slicePartAtSpace(initial, firstId, 5, 6, 2)!;
  const secondCut = slicePartAtSpace(
    firstCut.parts,
    firstCut.newPartId,
    2,
    3,
    firstCut.nextCounter,
  )!;

  test('#01 => marks only inner spaces as sliceable', () => {
    expect(tokens.filter(t => t.type === 'space' && t.sliceable)).toHaveLength(3);
  });

  test('#02 => refuses slicing inside a word', () => {
    expect(insideWord).toBeNull();
  });

  test('#03 => first slice produces two parts', () => {
    expect(firstCut.parts).toHaveLength(2);
  });

  test('#04 => names first new slice part_2', () => {
    expect(firstCut.parts[1].key).toBe('part_2');
  });

  test('#05 => increments next slice to part_3', () => {
    expect(secondCut.parts[2].key).toBe('part_3');
  });

  test('#06 => joined text stays identical across cuts', () => {
    expect(joinPartsText(secondCut.parts)).toBe('Total is 149.95 today');
  });

  describe('#07 => merging restores original text', () => {
    const merged = mergePartWithPrevious(secondCut.parts, secondCut.newPartId);

    test('#01 => merge succeeds', () => expect(merged).not.toBeNull());

    test('#02 => restores two parts', () => {
      expect(merged?.parts).toHaveLength(2);
    });

    test('#03 => restores exact text with space', () => {
      expect(merged?.parts[1].text).toBe('is 149.95 today');
    });
  });
});

describe('#03 => validatePartKeys & isValidLocaleTag', () => {
  describe('#01 => validates flat and dotted string keys', () => {
    const parts: TextPart[] = [
      { id: 'p1', key: 'part_1', text: 'A', trailingSpace: ' ', params: {} },
      { id: 'p2', key: 'data.id', text: 'B', trailingSpace: '', params: {} },
      { id: 'badArr', key: 'items.[0]', text: 'C', trailingSpace: '', params: {} },
      { id: 'badNum', key: 'data.0', text: 'D', trailingSpace: '', params: {} },
    ];
    const issues = validatePartKeys(parts);

    test('#01 => accepts part_1', () => expect(issues.p1).toBeUndefined());
    test('#02 => accepts data.id', () => expect(issues.p2).toBeUndefined());

    test('#03 => rejects array index syntax', () => {
      expect(issues.badArr?.code).toBe('array');
    });

    test('#04 => rejects numeric segment', () => {
      expect(issues.badNum?.code).toBe('numeric');
    });
  });

  describe('#02 => validates BCP 47 locale tags', () => {
    test('#01 => accepts fr-FR', () => expect(isValidLocaleTag('fr-FR')).toBe(true));
    test('#02 => accepts en', () => expect(isValidLocaleTag('en')).toBe(true));

    test('#03 => rejects spaces in locale tag', () => {
      expect(isValidLocaleTag('fr FR')).toBe(false);
    });
  });

  describe('#03 => replaceBaseLanguage updates base without duplicates', () => {
    const replaced = replaceBaseLanguage(['en', 'fr-FR', 'es-ES'], 'fr-FR');

    test('#01 => sets new base language first', () => {
      expect(replaced[0]).toBe('fr-FR');
    });

    test('#02 => deduplicates matching added language', () => {
      expect(replaced).toEqual(['fr-FR', 'es-ES']);
    });
  });
});

describe('#04 => placeOptionInPart', () => {
  const part: TextPart = {
    id: 'p1',
    key: 'part_1',
    text: 'Due 89.50€ today',
    trailingSpace: '',
    params: {},
  };
  const replaced = placeOptionInPart(part, 4, 10, 'number');
  const inserted = placeOptionInPart(part, 16, 16, 'date');

  test('#01 => replaces word with number placeholder', () => {
    expect(replaced.part.text).toBe('Due {amount:number} today');
  });

  test('#02 => infers numeric sample from replaced word', () => {
    expect(replaced.part.params.amount?.samples.number).toBe(89.5);
  });

  test('#03 => infers EUR currency from Euro symbol', () => {
    expect(replaced.part.params.amount?.number.currency).toBe('EUR');
  });

  test('#04 => inserts date option at trailing cursor slot', () => {
    expect(inserted.part.text).toBe('Due 89.50€ today {date:date}');
  });

  test('#05 => builds ParseOptionType number bucket', () => {
    expect(buildPartOptions(replaced.part).number?.amount?.currency).toBe('EUR');
  });
});

describe('#05 => multi-language evaluatePartsWithI18n', () => {
  const base = applyFullTextEdit(createEmptyParts(), 'Hello 149.95$');
  const sliced = slicePartAtSpace(base, base[0].id, 5, 6, 2)!;
  const withNumber = placeOptionInPart(sliced.parts[1], 0, 7, 'number').part;
  const parts: TextPart[] = [sliced.parts[0], withNumber];
  const languages = ['en', 'fr-FR'];
  const translations = { 'fr-FR': { [parts[0].id]: 'Bonjour' } };
  const enOut = evaluatePartsWithI18n(parts, languages, 'en', translations);
  const frOut = evaluatePartsWithI18n(parts, languages, 'fr-FR', translations);
  const snippet = generateMachineSnippet(parts, languages, 'fr-FR', translations);

  test('#01 => evaluates base English greeting', () => {
    expect(enOut[0].output).toBe('Hello');
  });

  test('#02 => formats English USD currency', () => {
    expect(enOut[1].output).toBe('$149.95');
  });

  test('#03 => uses French translation for translated part', () => {
    expect(frOut[0].output).toBe('Bonjour');
  });

  test('#04 => marks untranslated French part as fallback', () => {
    expect(frOut[1].isFallback).toBe(true);
  });

  test('#05 => formats fallback part via @bemedev/i18n engine', () => {
    expect(frOut[1].output).toContain('149.95');
  });

  test('#06 => generates provideTranslation chain in snippet', () => {
    expect(snippet).toContain(".provideTranslation('fr-FR'");
  });
});

describe('#06 => 64-color underline palette', () => {
  const hexToRgb = (hex: string): [number, number, number] => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];

  const minAdjacentDistance = PART_UNDERLINE_COLORS.reduce((min, color, i) => {
    const next = PART_UNDERLINE_COLORS[(i + 1) % PART_UNDERLINE_COLOR_COUNT];
    const [r1, g1, b1] = hexToRgb(color);
    const [r2, g2, b2] = hexToRgb(next);
    const dist = Math.hypot(r1 - r2, g1 - g2, b1 - b2);
    return Math.min(min, dist);
  }, Number.POSITIVE_INFINITY);

  test('#01 => contains exactly 64 colors', () => {
    expect(PART_UNDERLINE_COLORS).toHaveLength(64);
  });

  test('#02 => all 64 colors are strictly unique', () => {
    expect(new Set(PART_UNDERLINE_COLORS).size).toBe(64);
  });

  test('#03 => repeats cleanly after 64 parts', () => {
    expect(getPartUnderlineColor(64)).toBe(getPartUnderlineColor(0));
  });

  test('#04 => every adjacent pair has strong RGB contrast', () => {
    expect(minAdjacentDistance).toBeGreaterThan(100);
  });
});
