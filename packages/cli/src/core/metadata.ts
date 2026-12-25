import { isCustomMessageValue } from './evaluate';

/** Pre-computed typing metadata for one named i18n machine. */
export type Metadata = {
  /** Every addressable path, sorted alphabetically. */
  paths: string[];
  /** `path -> parameter object type` for paths that take arguments. */
  params: Record<string, string>;
  /** `path -> translated value type`. */
  values: Record<string, string>;
  /** Partial locale shape accepted by {@linkcode provideTranslation}. */
  translation: string;
};

/** Accumulator shared by the recursive walk. */
type Accumulator = {
  /** Addressable paths discovered so far. */
  paths: Set<string>;
  /** Parameter object types keyed by path. */
  params: Map<string, string>;
  /** Translated value types keyed by path. */
  values: Map<string, string>;
};

/** Result of walking one node. */
type WalkResult = {
  /** Type of the translated value. */
  valueType: string;
  /** Type of the locale entry that produces the value. */
  translationType: string;
};

/**
 * Quotes an object key so numeric and dotted keys stay valid TypeScript.
 *
 * @param value - Raw key.
 *
 * @returns A single-quoted literal.
 */
const quote = (value: string) =>
  `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/**
 * Joins a parent path and a child key with a dot.
 *
 * @param prefix - Parent path, empty at the root.
 * @param key - Child key.
 *
 * @returns The joined path.
 */
const joinPath = (prefix: string, key: string) =>
  prefix ? `${prefix}.${key}` : key;

/**
 * Builds a union type string from a list of member types.
 *
 * @param types - Member types.
 *
 * @returns A deduplicated union, `never` when empty.
 */
const union = (types: string[]) => {
  const unique = [...new Set(types)];
  return unique.length === 0 ? 'never' : unique.join(' | ');
};

/**
 * Builds an object type literal from key/type pairs.
 *
 * @param entries - Object entries as `[key, type]` pairs.
 *
 * @returns An inline object type.
 */
const objectType = (entries: [string, string][]) =>
  entries.length === 0
    ? '{}'
    : `{ ${entries.map(([key, type]) => `${quote(key)}: ${type}`).join('; ')} }`;

/**
 * Resolves the TypeScript type of a single `{param:type}` slot.
 *
 * Mirrors the library `ParseArgType` mapping so CLI-generated metadata matches
 * the inference engine exactly.
 *
 * @param type - Raw type suffix, empty for untyped params.
 * @param name - Parameter name.
 * @param args - Evaluated `dt` options, used to resolve enums.
 *
 * @returns A TypeScript type expression.
 */
const paramType = (
  type: string,
  name: string,
  args?: Record<string, unknown>,
): string => {
  switch (type) {
    case 'number':
    case 'plural':
      return 'number';
    case 'date':
      return 'Date';
    case 'list':
      return 'string[]';
    case 'enum': {
      const enumMap = args?.enum;
      const values =
        enumMap && typeof enumMap === 'object'
          ? (enumMap as Record<string, unknown>)[name]
          : undefined;

      if (values && typeof values === 'object') {
        const keys = Object.keys(values);
        if (keys.length > 0) return keys.map(quote).join(' | ');
      }
      return 'string';
    }
    default:
      return 'string';
  }
};

/**
 * Builds the parameter object type of a message template.
 *
 * @param message - Message template, e.g. `'Hello {name}'`.
 * @param args - Evaluated `dt` options, used to resolve enums.
 *
 * @returns The parameter object type, or `undefined` when there is none.
 */
const paramsFor = (
  message: string,
  args?: Record<string, unknown>,
): string | undefined => {
  const entries = new Map<string, string>();
  const pattern = /\{([^{}]+)\}/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(message))) {
    const token = match[1];
    const separator = token.indexOf(':');
    const name = separator === -1 ? token : token.slice(0, separator);
    const type = separator === -1 ? '' : token.slice(separator + 1);

    if (!name) continue;
    entries.set(name, paramType(type, name, args));
  }

  if (entries.size === 0) return undefined;

  return `{ ${[...entries]
    .map(([key, type]) => `${quote(key)}: ${type}`)
    .join('; ')} }`;
};

/**
 * Registers a node path in the accumulator.
 *
 * @param accumulator - Shared accumulator of type {@linkcode Accumulator}.
 * @param path - Node path, empty for the root.
 * @param valueType - Translated value type.
 * @param paramsType - Parameter object type, when the node takes arguments.
 */
const register = (
  accumulator: Accumulator,
  path: string,
  valueType: string,
  paramsType?: string,
) => {
  if (!path) return;

  accumulator.paths.add(path);
  accumulator.values.set(path, valueType);
  if (paramsType) accumulator.params.set(path, paramsType);
};

/**
 * Recursively walks a translation tree and records every path.
 *
 * @param value - Current node.
 * @param path - Current path, empty at the root.
 * @param accumulator - Shared accumulator of type {@linkcode Accumulator}.
 *
 * @returns Type {@linkcode WalkResult} with the translated and locale value
 *   types of the current node.
 */
const walk = (
  value: unknown,
  path: string,
  accumulator: Accumulator,
): WalkResult => {
  if (typeof value === 'string') {
    const params = paramsFor(value);
    register(accumulator, path, 'string', params);
    return { valueType: 'string', translationType: '_I18nMessage' };
  }

  if (isCustomMessageValue(value)) {
    const params = paramsFor(value.translate, value.args);
    register(accumulator, path, 'string', params);
    return { valueType: 'string', translationType: '_I18nMessage' };
  }

  if (typeof value === 'number') {
    register(accumulator, path, 'number');
    return { valueType: 'number', translationType: 'number' };
  }

  if (typeof value === 'boolean') {
    register(accumulator, path, 'boolean');
    return { valueType: 'boolean', translationType: 'boolean' };
  }

  if (Array.isArray(value)) {
    const items = value.map((item, index) =>
      walk(item, path ? `${path}.[${index}]` : `[${index}]`, accumulator),
    );

    const valueType = `Array<${union(items.map(item => item.valueType))}>`;
    const translationItemType =
      items.length === 0
        ? 'never'
        : union([...items.map(item => item.translationType), 'undefined']);
    const translationType = `Array<${translationItemType}>`;

    register(accumulator, path, valueType);
    return { valueType, translationType };
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).map(
      ([key, child]) =>
        [key, walk(child, joinPath(path, key), accumulator)] as const,
    );

    const valueType = objectType(
      entries.map(([key, item]) => [key, item.valueType]),
    );
    const rawTranslationType = objectType(
      entries.map(([key, item]) => [key, item.translationType]),
    );
    const translationType = path
      ? `Partial<${rawTranslationType}>`
      : rawTranslationType;

    register(accumulator, path, valueType);
    return { valueType, translationType };
  }

  register(accumulator, path, 'unknown');
  return { valueType: 'unknown', translationType: '_I18nMessage' };
};

/**
 * Computes the typing metadata of a translation tree.
 *
 * @param config - Statically evaluated translation tree.
 *
 * @returns Type {@linkcode Metadata} consumed by the emitter and the registry.
 */
export const buildMetadata = (config: Record<string, unknown>): Metadata => {
  const accumulator: Accumulator = {
    paths: new Set(),
    params: new Map(),
    values: new Map(),
  };

  const root = walk(config, '', accumulator);

  return {
    paths: [...accumulator.paths].sort(),
    params: Object.fromEntries(
      [...accumulator.params.entries()].sort(([a], [b]) => a.localeCompare(b)),
    ),
    values: Object.fromEntries(
      [...accumulator.values.entries()].sort(([a], [b]) => a.localeCompare(b)),
    ),
    translation: `Partial<${root.translationType}>`,
  };
};
