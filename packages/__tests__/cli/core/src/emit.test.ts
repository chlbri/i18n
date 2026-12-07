import { LIB } from '../../../../cli/src/core/constants';
import { emitEntry, emitRegistry } from '../../../../cli/src/core/emit';
import type { Metadata } from '../../../../cli/src/core/metadata';

const metadata = (overrides: Partial<Metadata> = {}): Metadata => ({
  paths: [],
  params: {},
  values: {},
  translation: 'Partial<{}>',
  ...overrides,
});

describe('#01 => emitEntry', () => {
  const entry = emitEntry({
    name: 'alpha',
    meta: metadata({
      paths: ['hello', 'world'],
      params: { hello: "{ 'name': string }" },
      values: { hello: 'string', world: 'Array<string>' },
      translation: "Partial<{ 'hello': _I18nMessage }>",
    }),
  });

  test('#01 => emits the quoted name', () => {
    expect(entry).toContain("    'alpha': {");
  });

  test('#02 => joins the paths into a union', () => {
    expect(entry).toContain("      paths: 'hello' | 'world';");
  });

  test('#03 => emits the params record', () => {
    expect(entry).toContain(
      "      params: {\n        'hello': { 'name': string };\n      };",
    );
  });

  test('#04 => emits the values record', () => {
    expect(entry).toContain(
      "      values: {\n        'hello': string;\n        'world': Array<string>;\n      };",
    );
  });

  test('#05 => emits the translation type', () => {
    expect(entry).toContain(
      "      translation: Partial<{ 'hello': _I18nMessage }>;",
    );
  });

  describe('#06 => empty metadata', () => {
    const empty = emitEntry({ name: 'empty', meta: metadata() });

    test('#01 => paths is never', () => {
      expect(empty).toContain('      paths: never;');
    });

    test('#02 => params is an empty record', () => {
      expect(empty).toContain('      params: {};');
    });

    test('#03 => values is an empty record', () => {
      expect(empty).toContain('      values: {};');
    });
  });

  describe('#07 => escaping', () => {
    test('#01 => escapes single quotes', () => {
      expect(
        emitEntry({ name: "it's", meta: metadata({ paths: ["a'b"] }) }),
      ).toContain("'it\\'s': {");
    });

    test('#02 => escapes backslashes', () => {
      expect(
        emitEntry({ name: 'a\\b', meta: metadata({ paths: ['x\\y'] }) }),
      ).toContain("'a\\\\b': {");
    });
  });
});

describe('#02 => emitRegistry', () => {
  const registry = emitRegistry([]);

  test('#01 => header marks the file as generated', () => {
    expect(registry).toContain('This file is auto-generated');
  });

  test('#02 => mentions the CLI library', () => {
    expect(registry).toContain(`by the ${LIB} CLI.`);
  });

  test('#03 => declares the module', () => {
    expect(registry).toContain(`declare module '${LIB}' {`);
  });

  test('#04 => declares the Register interface', () => {
    expect(registry).toContain('  interface Register {');
  });

  test('#05 => does not end with an empty export', () => {
    expect(registry).not.toContain('export {};');
  });

  test('#06 => does not import the message type unnecessarily', () => {
    expect(registry).not.toContain('import type');
  });

  describe('#07 => with a custom message', () => {
    const content = emitRegistry([
      {
        name: 'alpha',
        meta: metadata({ translation: 'Partial<{ hello: _I18nMessage }>' }),
      },
    ]);

    test('#01 => imports the message type', () => {
      expect(content).toContain(`import type { _I18nMessage } from '${LIB}';`);
    });

    test('#02 => separates entries with a blank line', () => {
      expect(
        emitRegistry([
          { name: 'alpha', meta: metadata() },
          { name: 'beta', meta: metadata() },
        ]),
      ).toContain("    };\n\n    'beta': {");
    });
  });
});
