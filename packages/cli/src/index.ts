/**
 * Main CLI command tree exported from {@linkcode cli}.
 */
export { cli } from './cli';

/**
 * Command definitions exported from {@linkcode generate} and
 * {@linkcode watch}.
 */
export { generate } from './commands/generate';
export { watch } from './commands/watch';

/**
 * CLI configuration constants: {@linkcode BIN}, {@linkcode DEFAULT_OUTPUT},
 * {@linkcode LIB}, {@linkcode I18N_GLOB}, {@linkcode DEFAULT_EXCLUDES},
 * {@linkcode FACTORY_NAMES} and {@linkcode DEFAULT_REGEX}.
 */
export * from './core/constants';

/**
 * Registry emitters {@linkcode emitEntry} and {@linkcode emitRegistry}, plus type
 * {@linkcode EmittedEntry}.
 */
export { emitEntry, emitRegistry, type EmittedEntry } from './core/emit';

/**
 * AST evaluators {@linkcode evaluateNode} and {@linkcode isCustomMessageValue},
 * plus type {@linkcode CustomMessageValue}.
 */
export {
  CUSTOM_MESSAGE,
  evaluateNode,
  isCustomMessageValue,
  type CustomMessageValue,
  type EvalContext,
} from './core/evaluate';

/**
 * Machine extractor {@linkcode extractMachines} and type
 * {@linkcode ExtractedMachine}.
 */
export { extractMachines, type ExtractedMachine } from './core/extract';

/**
 * Generator {@linkcode generator} and type {@linkcode GeneratorOptions}.
 */
export { generator, type GeneratorOptions } from './core/generator';

/**
 * Metadata builder {@linkcode buildMetadata} and type {@linkcode Metadata}.
 */
export { buildMetadata, type Metadata } from './core/metadata';
