## CHANGELOG

<br/>
<br/>

<details>
<summary>

## **[1.4.0-beta] - 29/12/2026** => _13:09_

</summary>

- **Features**:
  - Export the `generate` and `watch` commands, the `CUSTOM_MESSAGE` symbol and the
    `EvalContext` type from the package root.
- **Dependencies**:
  - Align version with `@bemedev/i18n` 1.4.0-beta.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.3.0] - 25/12/2026** => _12:12_

</summary>

- **Features**:
  - Pre-compute number and boolean translation leaves in the generated metadata,
    preserving their primitive types.
  - Emit deeply partial translation shapes: nested object entries are wrapped in
    `Partial` and array items accept `undefined`, allowing sparse secondary locales.
- **Refactor**:
  - Align metadata generation with recursive locale fallback so partial locales merge
    with the root configuration at any depth.
- **Docs**:
  - Note primitive leaves and partial nested translation support in the README.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.0] - 18/12/2026** => _18:03_

</summary>

- **Dependencies**:
  - Align version with `@bemedev/i18n` 1.2.0.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.1.0] - 07/12/2026** => _10:48_

</summary>

- **Features**:
  - Generate `i18n.gen.ts` without a trailing empty `export {}` statement.
- **Docs**:
  - Add comprehensive JSDoc across the CLI commands and core helpers.
- **CI**:
  - Publish both `@bemedev/i18n` and `@bemedev/i18n-cli` from a shared build
    artifact.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.0.0] - 07/12/2026** => _10:41_

</summary>

- **Features**:
  - Initial release of the `i18n-cli` type generator with `generate` and `watch`
    commands.
  - Pre-compute recursive translation metadata into the `@bemedev/i18n` registry.
- <u>Test coverage **_100%_**</u>

</details>

<br/>
