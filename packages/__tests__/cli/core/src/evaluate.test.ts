import {
  CUSTOM_MESSAGE,
  evaluateNode,
  isCustomMessageValue,
} from '../../../../cli/src/core/evaluate';
import { evaluate, sourceProject } from './helpers';

describe('#01 => isCustomMessageValue', () => {
  test('#01 => marker object', () =>
    expect(isCustomMessageValue({ [CUSTOM_MESSAGE]: true })).toBe(true));

  test('#02 => null', () => expect(isCustomMessageValue(null)).toBe(false));

  test('#03 => undefined', () =>
    expect(isCustomMessageValue(undefined)).toBe(false));

  test('#04 => string', () => expect(isCustomMessageValue('hello')).toBe(false));
  test('#05 => plain object', () => expect(isCustomMessageValue({})).toBe(false));

  test('#06 => wrong marker value', () =>
    expect(isCustomMessageValue({ [CUSTOM_MESSAGE]: false })).toBe(false));

  test('#07 => array with marker', () =>
    expect(isCustomMessageValue([{ [CUSTOM_MESSAGE]: true }])).toBe(false));
});

describe('#02 => literals', () => {
  test('#01 => string', () =>
    expect(evaluate("const value = 'hello';")).toBe('hello'));

  test('#02 => no-substitution template', () =>
    expect(evaluate('const value = `hello`;')).toBe('hello'));

  test('#03 => number', () => expect(evaluate('const value = 42;')).toBe(42));

  test('#04 => negative literal keeps the operand magnitude', () =>
    expect(evaluate('const value = -42;')).toBe(42));

  test('#05 => positive number', () =>
    expect(evaluate('const value = +42;')).toBe(42));

  test('#06 => true', () => expect(evaluate('const value = true;')).toBe(true));
  test('#07 => false', () => expect(evaluate('const value = false;')).toBe(false));
  test('#08 => null', () => expect(evaluate('const value = null;')).toBeNull());

  test('#09 => missing node', () =>
    expect(
      evaluateNode(undefined, sourceProject('').sourceFile as any),
    ).toBeUndefined());

  test('#10 => string minus operator negates the operand', () =>
    expect(
      evaluateNode(
        {
          getKindName: () => 'PrefixUnaryExpression',
          getOperand: () => ({
            getKindName: () => 'NumericLiteral',
            getLiteralValue: () => '42',
          }),
          getOperatorToken: () => undefined,
          getOperatorKind: () => '-',
        },
        sourceProject('').sourceFile as any,
      ),
    ).toBe(-42));
});

describe('#03 => transparent wrappers', () => {
  test('#01 => as const', () =>
    expect(evaluate("const value = 'hello' as const;")).toBe('hello'));

  test('#02 => satisfies', () =>
    expect(
      evaluate("const value = ({ hello: 'hi' }) satisfies Record<string, string>;"),
    ).toEqual({ hello: 'hi' }));

  test('#03 => parentheses', () =>
    expect(evaluate("const value = ('hello');")).toBe('hello'));

  test('#04 => non-null assertion', () =>
    expect(evaluate("const value = ('hello')!;")).toBe('hello'));

  test('#05 => type assertion', () =>
    expect(evaluate("const value = <string>'hello';")).toBe('hello'));
});

describe('#04 => arrays and objects', () => {
  test('#01 => array', () =>
    expect(evaluate("const value = [1, 'two', true, null];")).toEqual([
      1,
      'two',
      true,
      null,
    ]));

  test('#02 => nested values', () =>
    expect(evaluate("const value = ['a', { b: 2 }];")).toEqual(['a', { b: 2 }]));

  test('#03 => empty array', () =>
    expect(evaluate('const value = [];')).toEqual([]));

  test('#04 => empty object', () =>
    expect(evaluate('const value = {};')).toEqual({}));

  test('#05 => quoted property name', () =>
    expect(evaluate("const value = { 'say': 'hi' };")).toEqual({ say: 'hi' }));

  test('#06 => numeric property name', () =>
    expect(evaluate("const value = { 1: 'hi' };")).toEqual({ 1: 'hi' }));

  test('#07 => shorthand property', () =>
    expect(evaluate('const base = 1; const value = { base };')).toEqual({
      base: 1,
    }));

  test('#08 => spread object', () =>
    expect(
      evaluate('const base = { a: 1 }; const value = { ...base, b: 2 };'),
    ).toEqual({ a: 1, b: 2 }));

  test('#09 => spread array is ignored', () =>
    expect(evaluate('const value = { ...[1, 2], b: 2 };')).toEqual({ b: 2 }));

  test('#10 => unsupported property kind throws', () =>
    expect(() => evaluate('const value = { method() { return 1; } };')).toThrow(
      'Cannot evaluate object property kind: MethodDeclaration',
    ));

  test('#11 => empty quoted key is skipped', () => {
    expect(evaluate("const value = { '': 'hi' };")).toEqual({});
  });
});

describe('#05 => functions and blocks', () => {
  test('#01 => arrow function body', () =>
    expect(evaluate("const value = () => ({ hello: 'hi' });")).toEqual({
      hello: 'hi',
    }));

  test('#02 => block body with a return', () =>
    expect(
      evaluate("const value = () => { const unused = 1; return { hello: 'hi' }; };"),
    ).toEqual({ hello: 'hi' }));

  test('#03 => function expression', () =>
    expect(
      evaluate("const value = function () { return { hello: 'hi' }; };"),
    ).toEqual({ hello: 'hi' }));

  test('#04 => block without a return throws', () =>
    expect(() => evaluate('const value = () => { const unused = 1; };')).toThrow(
      'Cannot evaluate a function body without a return statement',
    ));
});

describe('#06 => dt calls', () => {
  const withDt = (body: string) => `const value = dt => ({ hello: ${body} });`;

  test('#01 => creates a custom message', () =>
    expect(isCustomMessageValue(evaluate(withDt("dt('Hello {name}')")).hello)).toBe(
      true,
    ));

  test('#02 => keeps the translated template', () =>
    expect(evaluate(withDt("dt('Hello {name}')")).hello.translate).toBe(
      'Hello {name}',
    ));

  test('#03 => records the options', () =>
    expect(evaluate(withDt("dt('Hi', { name: 'world' })")).hello.args).toEqual({
      name: 'world',
    }));

  test('#04 => uses no options by default', () =>
    expect(evaluate(withDt("dt('Hi')")).hello.args).toEqual({}));

  test('#05 => non-object options are ignored', () =>
    expect(evaluate(withDt("dt('Hi', [1, 2])")).hello.args).toEqual({}));

  test('#06 => coerces a non-string template', () =>
    expect(evaluate(withDt('dt(42)')).hello.translate).toBe('42'));

  test('#07 => marker symbol is registered', () =>
    expect(evaluate(withDt("dt('Hi')")).hello[CUSTOM_MESSAGE]).toBe(true));
});

describe('#07 => pass-through calls', () => {
  test('#01 => evaluates the first argument', () =>
    expect(evaluate('const value = freeze({ a: 1 });')).toEqual({ a: 1 }));

  test('#02 => ignores later arguments', () =>
    expect(evaluate("const value = wrap(freeze('hi'), 'other');")).toBe('hi'));

  test('#03 => call without arguments throws', () =>
    expect(() => evaluate('const value = freeze();')).toThrow(
      "Cannot evaluate call to 'freeze'",
    ));
});

describe('#08 => references', () => {
  test('#01 => identifier', () =>
    expect(evaluate('const base = 7; const value = base;')).toBe(7));

  test('#02 => property access', () =>
    expect(
      evaluate("const base = { a: { b: 'hi' } }; const value = base.a.b;"),
    ).toBe('hi'));

  test('#03 => missing property is undefined', () =>
    expect(
      evaluate('const base = { a: null }; const value = base.a.b;'),
    ).toBeUndefined());

  test('#04 => unknown identifier throws', () =>
    expect(() => evaluate('const value = missing;')).toThrow(
      'Cannot resolve identifier: missing',
    ));

  test('#05 => self reference throws', () =>
    expect(() => evaluate('const value = value;')).toThrow(
      'Cannot resolve circular reference: value',
    ));

  test('#06 => mutual reference throws', () =>
    expect(() => evaluate('const a = b; const b = a; const value = a;')).toThrow(
      'Cannot resolve circular reference: a',
    ));

  test('#07 => seen identifier throws', () =>
    expect(() =>
      evaluate('const base = 1; const value = base;', { seen: new Set(['base']) }),
    ).toThrow('Cannot resolve circular reference: base'));
});

describe('#09 => unsupported nodes', () => {
  test('#01 => binary expression', () =>
    expect(() => evaluate('const value = 1 + 2;')).toThrow(
      'Cannot evaluate node kind: BinaryExpression',
    ));

  test('#02 => unknown node', () =>
    expect(() =>
      evaluateNode({} as any, sourceProject('').sourceFile as any),
    ).toThrow('Cannot evaluate node kind: undefined'));
});

describe('#10 => defensive node shapes', () => {
  const context = { sourceFile: {} };

  test('#01 => undefined keyword', () => {
    expect(
      evaluateNode({ getKindName: () => 'UndefinedKeyword' }, context),
    ).toBeUndefined();
  });

  test('#02 => array without elements getter', () => {
    expect(
      evaluateNode({ getKindName: () => 'ArrayLiteralExpression' }, context),
    ).toEqual([]);
  });

  test('#03 => object without properties getter', () => {
    expect(
      evaluateNode({ getKindName: () => 'ObjectLiteralExpression' }, context),
    ).toEqual({});
  });

  test('#04 => unnamed property is skipped', () => {
    const property = {
      getKindName: () => 'PropertyAssignment',
      getNameNode: () => ({ getKindName: () => 'Identifier' }),
      getInitializer: () => ({
        getKindName: () => 'StringLiteral',
        getLiteralValue: () => 'hi',
      }),
    };
    expect(
      evaluateNode(
        {
          getKindName: () => 'ObjectLiteralExpression',
          getProperties: () => [property],
        },
        context,
      ),
    ).toEqual({});
  });

  test('#05 => unnamed shorthand is skipped', () => {
    const property = {
      getKindName: () => 'ShorthandPropertyAssignment',
      getName: () => '',
    };
    expect(
      evaluateNode(
        {
          getKindName: () => 'ObjectLiteralExpression',
          getProperties: () => [property],
        },
        context,
      ),
    ).toEqual({});
  });

  test('#06 => block without statements throws', () => {
    expect(() => evaluateNode({ getKindName: () => 'Block' }, context)).toThrow(
      'Cannot evaluate a function body without a return statement',
    );
  });

  test('#07 => property-access callee', () => {
    expect(evaluate('const value = Object.freeze({ a: 1 });')).toEqual({ a: 1 });
  });

  test('#08 => callee without a name', () => {
    expect(() =>
      evaluateNode(
        {
          getKindName: () => 'CallExpression',
          getExpression: () => ({ getKindName: () => 'PropertyAccessExpression' }),
          getArguments: () => [],
        },
        context,
      ),
    ).toThrow("Cannot evaluate call to ''");
  });

  test('#09 => call without arguments getter throws', () => {
    expect(() =>
      evaluateNode(
        {
          getKindName: () => 'CallExpression',
          getExpression: () => ({
            getKindName: () => 'Identifier',
            getText: () => 'fn',
          }),
        },
        context,
      ),
    ).toThrow("Cannot evaluate call to 'fn'");
  });

  test('#10 => identifier without text throws', () => {
    expect(() =>
      evaluateNode({ getKindName: () => 'Identifier', getText: () => '' }, context),
    ).toThrow('Cannot resolve an empty reference');
  });

  test('#11 => source file without declarations throws', () => {
    expect(() =>
      evaluateNode(
        { getKindName: () => 'Identifier', getText: () => 'missing' },
        context,
      ),
    ).toThrow('Cannot resolve identifier: missing');
  });
});
