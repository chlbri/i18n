import type { I18nMeta, LanguageMessages } from './types';

/**
 * Shape expected for every CLI generated registry entry.
 *
 * Entries extend type {@linkcode I18nMeta}, are produced by `i18n-cli generate`
 * and merged into {@linkcode Register} through TypeScript module augmentation.
 */
export interface I18nRegistryEntry extends I18nMeta {
  /**
   * A partial, locale-independent shape used for `provideTranslation`.
   */
  translation: Partial<LanguageMessages>;
}

/**
 * Global registry of named i18n machines.
 *
 * The CLI generates this interface through `declare module` augmentation, in
 * the same spirit as TanStack Router route trees or `@bemedev/app` machines.
 *
 * @see interface {@linkcode I18nRegistryEntry}
 */
// oxlint-disable-next-line typescript/no-empty-object-type
export interface Register {}
