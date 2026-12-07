/** Name of the CLI binary command. */
export const BIN = 'i18n-cli';

/** Default output file name for the generated registry declarations. */
export const DEFAULT_OUTPUT = 'i18n.gen.ts';

/** Library whose interface {@linkcode Register} is augmented by the generated file. */
export const LIB = '@bemedev/i18n';

/** Default glob matching i18n machine source files. */
export const I18N_GLOB = '**/*.i18n.ts';

/** Default directory glob patterns to exclude from scanning. */
export const DEFAULT_EXCLUDES = ['node_modules/**', 'lib/**', 'dist/**', 'temp/**'];

/** Factory calls understood by the extractor. */
export const FACTORY_NAMES = new Set(['create', 'createI18n']);

/** Regular expression matching i18n machine source files. */
export const DEFAULT_REGEX = /\.i18n\.ts$/;
