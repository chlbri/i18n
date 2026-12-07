import { FACTORY_NAMES } from './constants';
import { evaluateNode } from './evaluate';

/** A named i18n machine discovered in a source file. */
export type ExtractedMachine = {
  /** Registry name passed as the first argument of the factory call. */
  name: string;
  /** Statically evaluated translation tree. */
  config: Record<string, unknown>;
  /** Locales passed as the remaining factory arguments. */
  locales: string[];
  /** Absolute path of the owning source file. */
  file: string;
};

/** Kinds that wrap an expression without changing its value. */
const WRAPPER_KINDS = new Set([
  'AsExpression',
  'TypeAssertionExpression',
  'SatisfiesExpression',
  'ParenthesizedExpression',
  'NonNullExpression',
]);

/**
 * Unwraps transparent expression wrappers.
 *
 * @param node - Node to unwrap.
 *
 * @returns The innermost expression.
 */
const unwrap = (node: any): any => {
  let current = node;
  while (current && WRAPPER_KINDS.has(current.getKindName?.())) {
    current = current.getExpression?.();
  }
  return current;
};

/**
 * Returns the right-most name of a callee expression.
 *
 * @param callee - Callee identifier or property access.
 *
 * @returns The callee name, or an empty string.
 */
const calleeName = (callee: any): string => {
  if (!callee) return '';
  return callee.getKindName?.() === 'Identifier'
    ? (callee.getText?.() ?? '')
    : (callee.getName?.() ?? '');
};

/**
 * Walks a call chain to find the factory call it starts from.
 *
 * Supports `create('name', config)`, `createI18n('name', config)` and any
 * fluent continuation such as `.provideTranslation(...)`.
 *
 * @param node - Candidate expression node.
 * @param depth - Recursion guard.
 *
 * @returns The factory call node, if found.
 */
const findFactoryCall = (node: any, depth = 0): any => {
  if (!node || depth > 32) return undefined;

  const current = unwrap(node);
  if (current?.getKindName?.() !== 'CallExpression') return undefined;

  const callee = unwrap(current.getExpression?.());
  if (FACTORY_NAMES.has(calleeName(callee))) return current;

  if (callee?.getKindName?.() === 'PropertyAccessExpression') {
    return findFactoryCall(callee.getExpression?.(), depth + 1);
  }

  return undefined;
};

/**
 * Reads a string-literal value from a node.
 *
 * @param node - Candidate literal node.
 *
 * @returns The literal value, or `undefined` when the node is not a literal.
 */
const literalValue = (node: any): string | undefined => {
  if (!node) return undefined;
  const kind = node.getKindName?.();
  if (kind !== 'StringLiteral' && kind !== 'NoSubstitutionTemplateLiteral') {
    return undefined;
  }
  return node.getLiteralValue?.();
};

/**
 * Extracts every named i18n machine declared in a source file.
 *
 * @param filePath - Absolute path of the source file.
 * @param project - ts-morph project that owns the file.
 *
 * @returns The discovered machines, possibly empty.
 */
export const extractMachines = (
  filePath: string,
  project: any,
): ExtractedMachine[] => {
  const sourceFile = project.getSourceFile(filePath);
  if (!sourceFile) return [];

  const calls: any[] = [];

  for (const assignment of sourceFile.getExportAssignments?.() ?? []) {
    const call = findFactoryCall(assignment.getExpression?.());
    if (call) calls.push(call);
  }

  for (const statement of sourceFile.getVariableStatements?.() ?? []) {
    if (!statement.hasExportKeyword?.()) continue;

    for (const declaration of statement.getDeclarations?.() ?? []) {
      const call = findFactoryCall(declaration.getInitializer?.());
      if (call) calls.push(call);
    }
  }

  const machines: ExtractedMachine[] = [];

  for (const call of calls) {
    const args = call.getArguments?.() ?? [];
    const name = literalValue(args[0]);

    /**
     * A non-literal first argument means the unnamed `create(config, locale)`
     * overload. Those files are intentionally left out of the registry.
     */
    if (!name || args.length < 2) continue;

    let config: unknown;
    try {
      config = evaluateNode(args[1], { sourceFile });
    } catch (error: any) {
      console.warn(
        `[i18n-cli] Skipping '${name}' in ${filePath}: ${error?.message ?? error}`,
      );
      continue;
    }

    if (!config || typeof config !== 'object' || Array.isArray(config)) {
      console.warn(
        `[i18n-cli] Skipping '${name}' in ${filePath}: config is not an object`,
      );
      continue;
    }

    const locales = args
      .slice(2)
      .map((arg: any) => literalValue(arg))
      .filter((locale: string | undefined): locale is string => !!locale);

    machines.push({
      name,
      config: config as Record<string, unknown>,
      locales,
      file: filePath,
    });
  }

  return machines;
};
