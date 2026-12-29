## CHANGELOG

<br/>
<br/>

<details>
<summary>

## **[1.4.0-beta] - 29/12/2026** => _13:09_

</summary>

- **Features**:
  - Add a `strict` variant to `provideTranslation` that requires a complete
    translation of the root configuration and keeps a fully required translation
    shape for later additions.
  - Add the `expandFn` helper, which copies extension members with `defineProperty`
    so read-only function properties such as `length` and `name` can be replaced, and
    exposes a `typed` variant with a strict argument tuple.
- **Fixes**:
  - Replace placeholders in a single regex pass so repeated keys, shared-prefix
    arguments and literal dollar sequences are preserved, and missing placeholders no
    longer throw.
  - Require translated messages to retain their base placeholders at the type level.
  - Handle empty tuples in required translations.
- **Docs**:
  - Add comprehensive JSDoc across the bemedev type utilities, the `expandFn` helper
    and the placeholder constant.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.3.0] - 25/12/2026** => _12:12_

</summary>

- **Features**:
  - Add deep recursive locale fallback: resolve nested object properties and array
    elements across ordered locale candidates, merging partial translations at any
    depth, including missing array elements.
  - Treat numbers and booleans as translation leaves, preserving their primitive
    types across locale overrides, derived translations and pre-computed metadata.
  - Key container translation arguments relative to the requested path (for example
    `translate('user', { greeting: { name } })`), while continuing to accept full
    dot-paths as a fallback.
- **Refactor**:
  - Replace the locale fallback loop with `resolveTranslation`, which resolves a node
    across every candidate locale recursively.
- **Docs**:
  - Document recursive nested fallback, number and boolean leaves, and relative
    container arguments in the README.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.0] - 18/12/2026** => _18:03_

</summary>

- **Features**:
  - Make the runtime compatible with React Native (Hermes): guard `Intl` formatters
    (`NumberFormat`, `PluralRules`, `DateTimeFormat`, `ListFormat`) with fallbacks
    and resolve them lazily so polyfills loaded later are picked up.
  - Expose `react-native`, `import` and `types` conditions in `exports` with a
    `react-native` entry field and `sideEffects: false`.
  - Add local `PluralRule`, `PluralRuleType` and `ListFormatOptions` types so
    declarations no longer require newer `Intl` TypeScript libs.
- **Fixes**:
  - Fall back to the `other` plural form when the selected plural rule is not
    declared in the message configuration.
- **Docs**:
  - Document React Native support, formatter fallbacks and optional polyfills.
- **Refactor**:
  - Route all `Intl` formatting through a single adapter and build for the `neutral`
    platform.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.1.0] - 07/12/2026** => _10:48_

</summary>

- **Features**:
  - Add CLI-generated registry support through `Register` module augmentation, with
    `NamedI18n` machines whose typings are pre-computed by `@bemedev/i18n-cli`.
  - Restore nested objects and arrays in translation configurations while keeping
    flat dot-separated keys supported.
- **Fixes**:
  - Keep `LanguageMessages` lazy so CLI metadata utilities do not fail with
    `TS2589: Type instantiation is excessively deep and possibly infinite`.
- **Refactor**:
  - Migrate the package to the pnpm workspace and Vite+ toolchain.
- **Docs**:
  - Add comprehensive JSDoc across the public API and document the CLI workflow.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.7.0] - 24/06/2026** => _12:31_

</summary>

- **Breaking changes**:
  - Strictly prevent nested translation structures in `LanguageMessages` type
    definition, flattening the configuration to a single-level dictionary. Deep
    access is now achieved by using flat dot-separated string keys (e.g.
    `'nested.welcome'`) rather than nested object parameters.
  - Simplify `Paths<T>` type utility, removing its second generic parameter.
  - Remove `@bemedev/decompose` and `@bemedev/types` from `peerDependencies`.
- **Refactor**:
  - Remove recursive resolution logic in `helpers.ts` and `class.ts` to improve
    performance.
  - Add internal bemedev utilities under `src/bemedev/` folder.
- **Dependencies**:
  - Remove `@bemedev/decompose` and `@bemedev/types` from `devDependencies`.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.6.3] - 23/06/2026** => _23:27_

</summary>

- Patch version bump
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.6.2] - 23/06/2026** => _23:24_

</summary>

- Refactor: Remove vitest and solidjs package publishing from the GitHub NPM
  publishing workflow
- Add `pnpm:devPreinstall` script to `package.json` to dynamically set
  `packageManager` version
- Update peer dependency `@bemedev/decompose` to `^2.2.0`
- Update package manager to `pnpm@11.8.0`
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.6.0] - 23/06/2026** => _21:49_

</summary>

- Migrate internal agents and workspace skills from `.claude` to `.agents` folder
- Fix `tsconfig` import warning in `vitest.config.ts`
- Remove outdated documentation files (including commit-message-editor, GitHub
  actions docs, and rxjs documentation)
- Update configuration files (`.devcontainer/devcontainer.json`,
  `.vscode/settings.json`, `.gitignore`, Husky hooks, and GitHub actions) for the new
  agents structure
- Remove `packageManager` field from `package.json`
- Update dev dependencies to their latest versions (including Vitest 4.1.9,
  TypeScript 6.0.3, Oxlint 1.71.0, Oxfmt 0.56.0, and dev-utils 0.8.2)
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.5.7]</strong> &mdash; <i>13/05/2026</i> => _20:59_</h3></summary>

- Update `publish-NPM.yml` to support `beta` and `canary` branches with dynamic
  release type (`latest` / `beta` / `canary`)
- Remove separate `publish-beta.yml` and `publish-canary.yml` workflows (consolidated
  into `publish-NPM.yml`)
- Update devcontainer to use `pnpm@latest` instead of a pinned version
- Add Claude Code VS Code extension (`anthropic.claude-code`) to devcontainer
  recommendations
- Update dev dependencies: `@types/node` → `^25.7.0`, `@vitest/coverage-v8` →
  `^4.1.6`, `oxfmt` → `^0.49.0`, `oxlint` → `^1.64.0`, `vitest` → `^4.1.6`
- Update package manager to `pnpm@11.1.1`
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.5.6]</strong> &mdash; <i>09/05/2026</i> => _20:45_</h3></summary>

- Patch version bump
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.5.5]</strong> &mdash; <i>09/05/2026</i> => _10:41_</h3></summary>

- Fix CI scripts (`ci`, `ci:off`) to include `p-q` (pretty-quick) step
- Fix `p-q` script to run `pretty-quick --staged` instead of `pretty-quick`
- Refactor code structure for improved readability and maintainability
- Update `@bemedev/dev-utils` → `^0.6.11`
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.5.4]</strong> &mdash; <i>09/05/2026</i> => _08:35_</h3></summary>

- Added `config` property to translation functions for better configuration support
- Enhanced type definitions with `LanguageMessages` type
- Updated development tooling: pnpm 11.0.9, oxlint (replacing eslint), oxfmt
  (replacing prettier)
- Added documentation for GitHub Actions workflow for automated version bumping
- Refactored build configuration: migrated from rollup to rolldown
- Fixed JSON file formatting conventions
- Removed `DotPathsFor` type definition
- Updated `.gitignore` with entries for pnpm storage and vitest temporary files
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.5.3]</strong> &mdash; <i>09/05/2026</i> => _08:16_</h3></summary>

- Removed `dt` export alias (use `defineTranslation` directly)
- Fixed import statement in types.ts to use `type` keyword for type-only imports
- Updated pnpm to version 11.0.9
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.5.2]</strong> &mdash; <i>2025/10/18<i/></h3></summary>

- Added `config` property to `Translate_F2` type and `_translation` function return
  value
- Enhanced `__Translations` and `_RequiredTranslations` to preserve exact parameter
  strings with `ExtractParamString`
- Added `ExtractParamString` utility type to extract and preserve parameter patterns
  from template strings
- Simplified `translation.derived` and `translation.fromMachine` type casting
- Added `CheckParams` utility type for better parameter validation
- Improved type inference for `CustomMessage` in translations to maintain exact
  parameter positions
- Enhanced tuple handling in translation types from `any[]` to proper tuple types
  `[infer A, ...infer Rest]`
- Added comprehensive tests for `translation.derived` with nested configurations
- Updated type tests to verify exact parameter string patterns in `CustomMessage`
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.5.1]</strong> &mdash; <i>2025/10/18<i/></h3></summary>

- Updated `I18nMessage` type to include `LanguageMessages`
- Removed `DotPathsFor` type definition
- Better typings
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.5.0]</strong> &mdash; <i>2025/10/18<i/></h3></summary>

- BREAKING CHANGES
- Refactor translations and improve type safety
- Updated translation strings in fixtures and tests to use the `dt` function for
  dynamic translations
- Enhanced the `getTranslation` function to handle nested translations more
  effectively with the introduction of `innerArgs`
- Improved type definitions for translations, ensuring better type inference and
  safety
- Adjusted test cases to reflect changes in translation structure and ensure accuracy
- Modified Vitest configuration to ignore source errors during type checking for
  smoother development experience
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.4.3]</strong> &mdash; <i>2025/10/18<i/></h3></summary>

- Addition of the CustomMessage class
- Update of translation types
- Possibility to translate nested arrays
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.4.2]</strong> &mdash; <i>2025/10/18<i/></h3></summary>

- defineTranslation:
  - Refactoring to accept a variable number of arguments
  - Use of the DefineTransition_F type for better typing
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.4.1]</strong> &mdash; <i>2025/10/18<i/></h3></summary>

- Correction of spacing in the Plural type for the special placeholder
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.4.0]</strong> &mdash; <i>2025/10/18<i/></h3></summary>

- BREAKING CHANGES
- translationFrom is now `translation` with two methods:
  - `translation.derived`: to create translation functions from existing config
  - `translation.fromMachine`: to create translation functions from machine-readable
    translations
- Introduction of a new translation module with improved typing
- Adjustment of existing test cases to accommodate the new translation structure
- Cleanup of unused code and optimization of imports
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.3.0]</strong> &mdash; <i>2025/09/21 22:15<i/></h3></summary>

- Add function translationFrom to not copy all translations, just, following the
  types
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.2.1]</strong> &mdash; <i>2025/07/26 08:25<i/></h3></summary>

- BREAKING_CHANGES
- Typings by class, not by modules
- ✨ Upgrade deps
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.1.1]</strong> &mdash; <i>2025/07/26 08:25<i/></h3></summary>

- Fix typings of Translations
- ✨ Upgrade deps
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3> <strong>Version [0.1.0]</strong> &mdash; <i>2025/07/25 23:00<i/></h3></summary>

- Add possiblity to use array in declaration
- Add possiblity to translate objects, and arrays
- ✨ Upgrade deps
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3>Version [0.0.2] &mdash; 2025/07/21 23:00</h3></summary>

- Add credentials to [Web Dev Simplified](https://www.youtube.com/@WebDevSimplified)
- ✨ Upgrade deps
- 🧪 **100%** _coverage_

</details>

<br/>

<details>
<summary><h3>Version [0.0.1] &mdash; 2025/07/21 23:00</h3></summary>

- ✨ First version of the library
- 🎉 Initial support for translations with interpolation
- 🌐 Support for date formats, numbers, lists
- 🔄 Handling of plurals and enumerations
- ✨ Addition of comprehensive tests for all translation features
- 🧪 Tests for translation keys
- 📝 Documentation improvement with usage examples
- 🔧 README update with complete package description

</details>

<br/>

## Auteur

chlbri (bri_lvi@icloud.com)

[My github](https://github.com/chlbri?tab=repositories)

[<svg width="98" height="96" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z" fill="#24292f"/></svg>](https://github.com/chlbri?tab=repositories)

<br/>

## Liens

- [Documentation](https://github.com/chlbri/i18n)
