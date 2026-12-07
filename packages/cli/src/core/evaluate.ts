/**
 * Marker attached to every value produced by the `dt(...)` definition helper.
 *
 * The CLI never imports the real `@bemedev/i18n` runtime: it evaluates the
 * config AST and turns `dt('Hello {name}')` calls into these plain markers so
 * that the translation tree can be inspected without executing user code.
 */
export const CUSTOM_MESSAGE = Symbol.for('@bemedev/i18n.cli.custom');

/** Plain, serialisable representation of class {@linkcode CustomMessage}. */
export type CustomMessageValue = {
  [CUSTOM_MESSAGE]: true;
  /** The message template, e.g. `'Hello {name}'`. */
  translate: string;
  /** The runtime options passed as the second `dt` argument. */
  args: Record<string, unknown>;
};

/**
 * Checks whether an evaluated value is type {@linkcode CustomMessageValue}.
 *
 * @param value - Evaluated value to test.
 *
 * @returns `true` when the value is a CLI custom-message marker.
 */
export const isCustomMessageValue = (value: unknown): value is CustomMessageValue =>
  typeof value === 'object' &&
  value !== null &&
  (value as any)[CUSTOM_MESSAGE] === true;

/** Evaluation context carried through the AST walk. */
export type EvalContext = {
  /** Source file owning the nodes being evaluated. */
  sourceFile: any;
  /** Name of the `dt` parameter inside a config factory, if any. */
  defineName?: string;
  /** Identifiers currently being resolved, used to break reference cycles. */
  seen?: Set<string>;
};

/** Kinds that wrap an expression without changing its value. */
const TRANSPARENT_KINDS = new Set([
  'AsExpression',
  'TypeAssertionExpression',
  'SatisfiesExpression',
  'ParenthesizedExpression',
  'NonNullExpression',
]);

/**
 * Statically evaluates a ts-morph AST node into a plain JavaScript value.
 *
 * Supports literals, arrays, objects, spreads, identifiers referring to
 * top-level constants, transparent wrappers (`as const`, `satisfies`, ...),
 * config factories (arrow/function) and `dt(...)` calls.
 *
 * @param node - ts-morph node to evaluate.
 * @param context - Evaluation context.
 *
 * @returns The evaluated value.
 *
 * @throws type {@linkcode Error} when the node cannot be evaluated statically.
 *
 * @see {@linkcode TRANSPARENT_KINDS}, {@linkcode evaluateObject},
 *   {@linkcode evaluateFunction}, {@linkcode evaluateBlock},
 *   {@linkcode evaluateCall}, {@linkcode resolveReference}
 */
export const evaluateNode = (node: any, context: EvalContext): any => {
  if (!node) return undefined;

  const kind = node.getKindName?.();

  if (TRANSPARENT_KINDS.has(kind)) {
    return evaluateNode(node.getExpression?.(), context);
  }

  if (kind === 'StringLiteral' || kind === 'NoSubstitutionTemplateLiteral') {
    return node.getLiteralValue?.();
  }

  if (kind === 'NumericLiteral') {
    return Number(node.getLiteralValue?.());
  }

  if (kind === 'TrueKeyword') return true;
  if (kind === 'FalseKeyword') return false;
  if (kind === 'NullKeyword') return null;
  if (kind === 'UndefinedKeyword') return undefined;

  if (kind === 'PrefixUnaryExpression') {
    const operand = evaluateNode(node.getOperand?.(), context);
    const operator = node.getOperatorToken?.() ?? node.getOperatorKind?.();
    return typeof operator === 'string' && operator.includes('-')
      ? -Number(operand)
      : Number(operand);
  }

  if (kind === 'ArrayLiteralExpression') {
    return (node.getElements?.() ?? []).map((element: any) =>
      evaluateNode(element, context),
    );
  }

  if (kind === 'ObjectLiteralExpression') {
    return evaluateObject(node, context);
  }

  if (kind === 'ArrowFunction' || kind === 'FunctionExpression') {
    return evaluateFunction(node, context);
  }

  if (kind === 'Block') {
    return evaluateBlock(node, context);
  }

  if (kind === 'CallExpression') {
    return evaluateCall(node, context);
  }

  if (kind === 'Identifier' || kind === 'PropertyAccessExpression') {
    return resolveReference(node.getText?.(), context);
  }

  throw new Error(`Cannot evaluate node kind: ${kind}`);
};

/**
 * Evaluates an object literal, including shorthand and spread properties.
 *
 * @param node - Object literal node.
 * @param context - Evaluation context.
 *
 * @returns The evaluated plain object.
 */
const evaluateObject = (
  node: any,
  context: EvalContext,
): Record<string, unknown> => {
  const result: Record<string, unknown> = {};

  for (const property of node.getProperties?.() ?? []) {
    const propertyKind = property.getKindName?.();

    if (propertyKind === 'PropertyAssignment') {
      const nameNode = property.getNameNode?.();
      const key =
        nameNode?.getKindName?.() === 'StringLiteral' ||
        nameNode?.getKindName?.() === 'NoSubstitutionTemplateLiteral'
          ? nameNode.getLiteralValue?.()
          : (property.getName?.() ?? '').replace(/^['"]|['"]$/g, '');
      if (key) result[key] = evaluateNode(property.getInitializer?.(), context);
      continue;
    }

    if (propertyKind === 'ShorthandPropertyAssignment') {
      const name = property.getName?.();
      if (name) result[name] = resolveReference(name, context);
      continue;
    }

    if (propertyKind === 'SpreadAssignment') {
      const spread = evaluateNode(property.getExpression?.(), context);
      if (spread && typeof spread === 'object' && !Array.isArray(spread)) {
        Object.assign(result, spread);
      }
      continue;
    }

    throw new Error(`Cannot evaluate object property kind: ${propertyKind}`);
  }

  return result;
};

/**
 * Evaluates a config factory, wiring its first parameter to the `dt` helper.
 *
 * @param node - Arrow or function expression node.
 * @param context - Evaluation context.
 *
 * @returns The evaluated config object.
 */
const evaluateFunction = (node: any, context: EvalContext): any => {
  const parameter = node.getParameters?.()[0];
  const defineName = parameter?.getName?.();
  const body = node.getBody?.();

  return evaluateNode(body, {
    ...context,
    defineName: defineName || context.defineName,
  });
};

/**
 * Evaluates a function body, returning the first `return` expression.
 *
 * @param node - Block node.
 * @param context - Evaluation context.
 *
 * @returns The evaluated return value.
 */
const evaluateBlock = (node: any, context: EvalContext): any => {
  const statement = (node.getStatements?.() ?? []).find(
    (item: any) => item.getKindName?.() === 'ReturnStatement',
  );

  if (!statement) {
    throw new Error('Cannot evaluate a function body without a return statement');
  }

  return evaluateNode(statement.getExpression?.(), context);
};

/**
 * Evaluates a call expression.
 *
 * `dt(...)` calls become custom-message markers; any other call is treated as a
 * pass-through over its first argument (`Object.freeze({...})`, `define({...})`,
 * ...).
 *
 * @param node - Call expression node.
 * @param context - Evaluation context.
 *
 * @returns The evaluated call value.
 */
const evaluateCall = (node: any, context: EvalContext): any => {
  const callee = node.getExpression?.();
  const calleeName =
    callee?.getKindName?.() === 'Identifier'
      ? callee.getText?.()
      : (callee?.getName?.() ?? '');

  const args = node.getArguments?.() ?? [];

  if (context.defineName && calleeName === context.defineName && args.length > 0) {
    const translate = evaluateNode(args[0], context);
    const rawArgs = args[1] ? evaluateNode(args[1], context) : {};
    const messageArgs =
      rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
        ? (rawArgs as Record<string, unknown>)
        : {};

    return {
      [CUSTOM_MESSAGE]: true,
      translate: String(translate),
      args: messageArgs,
    } satisfies CustomMessageValue;
  }

  if (args.length > 0) return evaluateNode(args[0], context);

  throw new Error(`Cannot evaluate call to '${calleeName}'`);
};

/**
 * Resolves an identifier or property access against top-level declarations.
 *
 * @param reference - Raw reference text, e.g. `'config'` or `'config.greetings'`.
 * @param context - Evaluation context.
 *
 * @returns The referenced value.
 */
const resolveReference = (
  reference: string | undefined,
  context: EvalContext,
): any => {
  if (!reference) throw new Error('Cannot resolve an empty reference');

  const parts = reference.split('.');
  const baseName = parts[0];
  const seen = context.seen ?? new Set<string>();

  if (seen.has(baseName)) {
    throw new Error(`Cannot resolve circular reference: ${baseName}`);
  }

  const declarations = context.sourceFile.getVariableDeclarations?.() ?? [];
  const declaration = declarations.find(
    (item: any) => item.getName?.() === baseName,
  );

  if (!declaration) throw new Error(`Cannot resolve identifier: ${baseName}`);

  const nextSeen = new Set(seen).add(baseName);
  let current = evaluateNode(declaration.getInitializer?.(), {
    ...context,
    seen: nextSeen,
  });

  for (const part of parts.slice(1)) {
    if (current == null) return undefined;
    current = current[part];
  }

  return current;
};
