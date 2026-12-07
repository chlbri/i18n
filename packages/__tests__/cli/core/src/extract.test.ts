import { isCustomMessageValue } from '../../../../cli/src/core/evaluate';
import { extractMachines } from '../../../../cli/src/core/extract';
import { extract, nextProject } from './helpers';

const source = "export const machine = create('alpha', { hello: 'Hi' }, 'en');";

afterEach(() => vi.restoreAllMocks());

describe('#01 => extractMachines', () => {
  test('#01 => missing source file', () => {
    expect(extractMachines('/missing.i18n.ts', nextProject())).toEqual([]);
  });

  test('#02 => finds factory calls', () => {
    expect(extract(source)).toHaveLength(1);
  });

  test('#03 => ignores other calls', () => {
    expect(
      extract('export const machine = make("alpha", { hello: "Hi" }, "en");'),
    ).toEqual([]);
  });

  test('#04 => ignores non-exported variables', () => {
    expect(
      extract('const machine = create("alpha", { hello: "Hi" }, "en");'),
    ).toEqual([]);
  });

  test('#05 => ignores factories inside functions', () => {
    expect(
      extract(
        'export function build() { return create("alpha", { hello: "Hi" }, "en"); }',
      ),
    ).toEqual([]);
  });

  describe('#06 => exported variable', () => {
    const [machine] = extract(
      "export const machine = create('alpha', { hello: 'Hi' }, 'en', 'fr');",
    );

    test('#01 => name', () => {
      expect(machine.name).toBe('alpha');
    });

    test('#02 => config', () => {
      expect(machine.config).toEqual({ hello: 'Hi' });
    });

    test('#03 => locales', () => {
      expect(machine.locales).toEqual(['en', 'fr']);
    });

    test('#04 => file', () => {
      expect(machine.file).toBe('/fixture.i18n.ts');
    });
  });

  describe('#07 => other factory shapes', () => {
    test('#01 => export assignment', () => {
      expect(
        extract('export default create("alpha", { hello: "Hi" }, "en");'),
      ).toHaveLength(1);
    });

    test('#02 => createI18n', () => {
      expect(
        extract(
          'export const machine = createI18n("alpha", { hello: "Hi" }, "en");',
        ),
      ).toHaveLength(1);
    });

    test('#03 => fluent chain', () => {
      expect(
        extract(
          'export const machine = create("alpha", { hello: "Hi" }, "en").provideTranslation({});',
        ),
      ).toHaveLength(1);
    });

    test('#04 => wrapped expression', () => {
      expect(
        extract(
          'export const machine = create("alpha", { hello: "Hi" }, "en") as const;',
        ),
      ).toHaveLength(1);
    });

    test('#05 => property-access callee', () => {
      expect(
        extract(
          'export const machine = i18n.create("alpha", { hello: "Hi" }, "en");',
        ),
      ).toHaveLength(1);
    });

    test('#06 => template literal name', () => {
      expect(
        extract('export const machine = create(`alpha`, { hello: "Hi" }, "en");'),
      ).toHaveLength(1);
    });

    test('#07 => multiple declarations', () => {
      expect(
        extract(
          'export const a = create("a", { hello: "Hi" }, "en"), b = createI18n("b", { hello: "Salut" }, "fr");',
        )
          .map(item => item.name)
          .sort(),
      ).toEqual(['a', 'b']);
    });

    test('#08 => long fluent chain', () => {
      expect(
        extract(
          `export const machine = create("alpha", { hello: "Hi" }, "en")${'.chain()'.repeat(33)};`,
        ),
      ).toEqual([]);
    });

    test('#09 => numeric export assignment', () => {
      expect(extract('export default 42;')).toEqual([]);
    });
  });

  describe('#08 => skipped calls', () => {
    test('#01 => unnamed overload', () => {
      expect(
        extract('export const machine = create({ hello: "Hi" }, "en");'),
      ).toEqual([]);
    });

    test('#02 => missing config argument', () => {
      expect(extract('export const machine = create("alpha");')).toEqual([]);
    });

    test('#03 => non-literal locale is dropped', () => {
      expect(
        extract(
          'export const machine = create("alpha", { hello: "Hi" }, "en", locale, "fr");',
        )[0].locales,
      ).toEqual(['en', 'fr']);
    });
  });

  describe('#09 => unverifiable config', () => {
    beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));

    test('#01 => skips unresolved config', () => {
      expect(
        extract('export const machine = create("alpha", unknown, "en");'),
      ).toEqual([]);
    });

    test('#02 => warns about the unresolved config', () => {
      extract('export const machine = create("alpha", unknown, "en");');
      expect(console.warn).toHaveBeenCalledWith(
        "[i18n-cli] Skipping 'alpha' in /fixture.i18n.ts: Cannot resolve identifier: unknown",
      );
    });

    test('#03 => skips string config', () => {
      expect(extract('export const machine = create("alpha", "Hi", "en");')).toEqual(
        [],
      );
    });

    test('#04 => skips array config', () => {
      expect(
        extract('export const machine = create("alpha", ["Hi"], "en");'),
      ).toEqual([]);
    });

    test('#05 => skips null config', () => {
      expect(extract('export const machine = create("alpha", null, "en");')).toEqual(
        [],
      );
    });

    test('#06 => warns about a non-object config', () => {
      extract('export const machine = create("alpha", "Hi", "en");');
      expect(console.warn).toHaveBeenCalledWith(
        "[i18n-cli] Skipping 'alpha' in /fixture.i18n.ts: config is not an object",
      );
    });
  });

  describe('#10 => evaluated config', () => {
    const [machine] = extract(
      'export const machine = create("alpha", dt => ({ hello: dt("Hi {name}") }), "en");',
    );

    test('#01 => evaluates plain values', () => {
      expect(
        extract('export const machine = create("alpha", { count: 2 }, "en");')[0]
          .config,
      ).toEqual({ count: 2 });
    });

    test('#02 => evaluates dt calls into markers', () => {
      expect(isCustomMessageValue(machine.config.hello)).toBe(true);
    });
  });

  describe('#11 => defensive AST shapes', () => {
    const literal = (value: string) => ({
      getKindName: () => 'StringLiteral',
      getLiteralValue: () => value,
    });

    const factoryCall = (overrides: Record<string, any> = {}) => ({
      getKindName: () => 'CallExpression',
      getExpression: () => ({
        getKindName: () => 'Identifier',
        getText: () => 'create',
      }),
      getArguments: () => [
        literal('alpha'),
        { getKindName: () => 'ObjectLiteralExpression', getProperties: () => [] },
        literal('en'),
      ],
      ...overrides,
    });

    const projectWith = (sourceFile: any) => ({ getSourceFile: () => sourceFile });

    const withExpression = (expression: any) =>
      projectWith({
        getExportAssignments: () => [{ getExpression: () => expression }],
        getVariableStatements: () => [],
      });

    test('#01 => export assignment without expression', () => {
      expect(extractMachines('/fake.i18n.ts', withExpression(undefined))).toEqual(
        [],
      );
    });

    test('#02 => non-call export expression', () => {
      expect(
        extractMachines(
          '/fake.i18n.ts',
          withExpression({ getKindName: () => 'NumericLiteral' }),
        ),
      ).toEqual([]);
    });

    test('#03 => callee without a node', () => {
      expect(
        extractMachines(
          '/fake.i18n.ts',
          withExpression(factoryCall({ getExpression: () => undefined })),
        ),
      ).toEqual([]);
    });

    test('#04 => identifier callee without text', () => {
      expect(
        extractMachines(
          '/fake.i18n.ts',
          withExpression(
            factoryCall({
              getExpression: () => ({ getKindName: () => 'Identifier' }),
            }),
          ),
        ),
      ).toEqual([]);
    });

    test('#05 => property callee without name', () => {
      expect(
        extractMachines(
          '/fake.i18n.ts',
          withExpression(
            factoryCall({
              getExpression: () => ({
                getKindName: () => 'PropertyAccessExpression',
              }),
            }),
          ),
        ),
      ).toEqual([]);
    });

    test('#06 => source file without export assignments', () => {
      expect(
        extractMachines(
          '/fake.i18n.ts',
          projectWith({ getVariableStatements: () => [] }),
        ),
      ).toEqual([]);
    });

    test('#07 => source file without variable statements', () => {
      expect(
        extractMachines(
          '/fake.i18n.ts',
          projectWith({ getExportAssignments: () => [] }),
        ),
      ).toEqual([]);
    });

    test('#08 => export statement without declarations', () => {
      expect(
        extractMachines(
          '/fake.i18n.ts',
          projectWith({
            getExportAssignments: () => [],
            getVariableStatements: () => [{ hasExportKeyword: () => true }],
          }),
        ),
      ).toEqual([]);
    });

    test('#09 => factory call without arguments getter', () => {
      expect(
        extractMachines(
          '/fake.i18n.ts',
          withExpression(factoryCall({ getArguments: undefined })),
        ),
      ).toEqual([]);
    });

    test('#10 => warning with a non-error reason', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const config = {
        getKindName: () => {
          throw 'boom';
        },
      };
      extractMachines(
        '/fake.i18n.ts',
        withExpression(
          factoryCall({
            getArguments: () => [literal('alpha'), config, literal('en')],
          }),
        ),
      );
      expect(console.warn).toHaveBeenCalledWith(
        "[i18n-cli] Skipping 'alpha' in /fake.i18n.ts: boom",
      );
    });
  });
});
