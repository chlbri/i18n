import { CUSTOM_MESSAGE } from '../../../../cli/src/core/evaluate';
import { buildMetadata } from '../../../../cli/src/core/metadata';

const message = (translate: string, args?: Record<string, unknown>) => ({
  [CUSTOM_MESSAGE]: true,
  translate,
  args: args ?? {},
});

const paramsOf = (translate: string, args?: Record<string, unknown>) =>
  buildMetadata({ hello: message(translate, args) }).params.hello;

describe('#01 => simple messages', () => {
  const meta = buildMetadata({ hello: 'Hello {name}' });

  test('#01 => registers the path', () => expect(meta.paths).toEqual(['hello']));

  test('#02 => resolves the parameter type', () =>
    expect(meta.params).toEqual({ hello: "{ 'name': string }" }));

  test('#03 => records the translated value type', () =>
    expect(meta.values).toEqual({ hello: 'string' }));

  test('#04 => builds the partial translation type', () =>
    expect(meta.translation).toBe("Partial<{ 'hello': _I18nMessage }>"));

  describe('#05 => empty config', () => {
    test('#01 => has no paths', () => expect(buildMetadata({}).paths).toEqual([]));

    test('#02 => has an empty partial translation', () =>
      expect(buildMetadata({}).translation).toBe('Partial<{}>'));
  });

  describe('#06 => placeholder edge cases', () => {
    test('#01 => empty slot is ignored', () =>
      expect(buildMetadata({ hello: 'Hi {}' }).params).toEqual({}));

    test('#02 => unnamed slot is ignored', () =>
      expect(buildMetadata({ hello: 'Hi {:number}' }).params).toEqual({}));

    test('#03 => last duplicate slot wins', () =>
      expect(paramsOf('{name} {name:number}')).toBe("{ 'name': number }"));

    test('#04 => untyped slot defaults to string', () =>
      expect(paramsOf('{name}')).toBe("{ 'name': string }"));

    test('#05 => unknown type defaults to string', () =>
      expect(paramsOf('{name:custom}')).toBe("{ 'name': string }"));
  });
});

describe('#02 => parameter types', () => {
  test('#01 => number', () =>
    expect(paramsOf('{count:number}')).toBe("{ 'count': number }"));

  test('#02 => plural', () =>
    expect(paramsOf('{count:plural}')).toBe("{ 'count': number }"));

  test('#03 => date', () =>
    expect(paramsOf('{when:date}')).toBe("{ 'when': Date }"));

  test('#04 => list', () =>
    expect(paramsOf('{items:list}')).toBe("{ 'items': string[] }"));

  test('#05 => enum values', () =>
    expect(paramsOf('{kind:enum}', { enum: { kind: { a: 'a', b: 'b' } } })).toBe(
      "{ 'kind': 'a' | 'b' }",
    ));

  test('#06 => enum without args', () =>
    expect(paramsOf('{kind:enum}')).toBe("{ 'kind': string }"));

  test('#07 => enum with empty values', () =>
    expect(paramsOf('{kind:enum}', { enum: { kind: {} } })).toBe(
      "{ 'kind': string }",
    ));

  test('#08 => enum with array values', () =>
    expect(paramsOf('{kind:enum}', { enum: { kind: ['a', 'b'] } })).toBe(
      "{ 'kind': '0' | '1' }",
    ));
});

describe('#03 => nested structures', () => {
  const nested = buildMetadata({ outer: { inner: 'Hi' } });

  test('#01 => registers container and leaf paths', () =>
    expect(nested.paths).toEqual(['outer', 'outer.inner']));

  test('#02 => records the container value type', () =>
    expect(nested.values).toEqual({
      outer: "{ 'inner': string }",
      'outer.inner': 'string',
    }));

  test('#03 => records the container translation type', () =>
    expect(nested.translation).toBe(
      "Partial<{ 'outer': Partial<{ 'inner': _I18nMessage }> }>",
    ));

  describe('#04 => arrays', () => {
    const array = buildMetadata({ list: ['a', 'b'] });

    test('#01 => registers indexed paths', () =>
      expect(array.paths).toEqual(['list', 'list.[0]', 'list.[1]']));

    test('#02 => deduplicates the item type', () =>
      expect(array.values.list).toBe('Array<string>'));

    test('#03 => uses a translated array', () =>
      expect(array.translation).toBe(
        "Partial<{ 'list': Array<_I18nMessage | undefined> }>",
      ));

    test('#04 => empty array is never', () =>
      expect(buildMetadata({ list: [] }).values.list).toBe('Array<never>'));

    test('#05 => mixed items are unioned', () =>
      expect(buildMetadata({ list: ['a', 2, { ok: true }] }).values.list).toBe(
        "Array<string | number | { 'ok': boolean }>",
      ));

    test('#06 => root array items have index paths', () => {
      expect(buildMetadata(['a', 'b'] as any).paths).toEqual(['[0]', '[1]']);
    });
  });

  describe('#05 => ordering and escaping', () => {
    test('#01 => sorts paths alphabetically', () =>
      expect(buildMetadata({ z: 'z', a: 'a' }).paths).toEqual(['a', 'z']));

    test('#02 => sorts params by path', () =>
      expect(
        Object.keys(buildMetadata({ z: 'Hi {z}', a: 'Hi {a}' }).params),
      ).toEqual(['a', 'z']));

    test('#03 => keeps raw keys in paths', () =>
      expect(buildMetadata({ "a'b\\c": 'Hi' }).paths).toEqual(["a'b\\c"]));

    test('#04 => escapes keys in type literals', () =>
      expect(buildMetadata({ "a'b\\c": 'Hi' }).translation).toBe(
        "Partial<{ 'a\\'b\\\\c': _I18nMessage }>",
      ));
  });

  describe('#06 => root values', () => {
    test('#01 => root array', () =>
      expect(buildMetadata([] as any).translation).toBe('Partial<Array<never>>'));

    test('#02 => root string', () =>
      expect(buildMetadata('hello' as any).translation).toBe(
        'Partial<_I18nMessage>',
      ));

    test('#03 => root number', () =>
      expect(buildMetadata(42 as any).translation).toBe('Partial<number>'));

    test('#04 => root null', () =>
      expect(buildMetadata(null as any).translation).toBe('Partial<_I18nMessage>'));

    test('#05 => root boolean', () =>
      expect(buildMetadata(true as any).translation).toBe('Partial<boolean>'));
  });

  describe('#07 => custom messages', () => {
    test('#01 => resolves parameters from the marker', () =>
      expect(paramsOf('Hi {count:number}')).toBe("{ 'count': number }"));

    test('#02 => treats a marker as a string value', () =>
      expect(buildMetadata({ hello: message('Hi') }).values.hello).toBe('string'));

    test('#03 => treats a marker as a message translation', () =>
      expect(buildMetadata({ hello: message('Hi') }).translation).toBe(
        "Partial<{ 'hello': _I18nMessage }>",
      ));
  });

  describe('#08 => numeric and boolean leaves', () => {
    const meta = buildMetadata({ count: 42, enabled: true });

    test('#01 => registers the number value type', () =>
      expect(meta.values.count).toBe('number'));

    test('#02 => registers the boolean value type', () =>
      expect(meta.values.enabled).toBe('boolean'));

    test('#03 => keeps master primitive types in translations', () =>
      expect(meta.translation).toBe(
        "Partial<{ 'count': number; 'enabled': boolean }>",
      ));
  });
});
