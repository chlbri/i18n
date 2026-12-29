# @bemedev/i18n-cli

CLI type generator for [`@bemedev/i18n`](../i18n). It scans your i18n machines once,
pre-computes their translation typings, and writes a `Register` module augmentation —
the same pattern used by `@bemedev/app-cli`.

This keeps TypeScript fast: instead of re-walking a recursive translation tree at
every `translate()` call, the compiler reads the pre-computed metadata.

## Install

```bash
pnpm add -D @bemedev/i18n-cli @bemedev/i18n
```

The CLI runs in Node.js (>= 24) and is a build-time tool: run it from your project
scripts and do not bundle it into browser or React Native runtime code.

## Usage

Create a machine in a `*.i18n.ts` file, with the name as the first argument:

```ts
// translations/accounts.i18n.ts
import { create } from '@bemedev/i18n';

export const machine = create(
  'accounts',
  dt => ({
    greetings: dt('Hello {name}!'),
    nested: { title: 'Accounts', count: dt('{count:number} items') },
  }),
  'en',
);
```

Generate the registry:

```bash
i18n-cli generate
```

This writes `i18n.gen.ts`:

```ts
declare module '@bemedev/i18n' {
  interface Register {
    accounts: {
      paths: 'greetings' | 'nested' | 'nested.title' | 'nested.count';
      params: { greetings: { name: string }; 'nested.count': { count: number } };
      values: {
        greetings: string;
        nested: { title: string; count: string };
        'nested.title': string;
        'nested.count': string;
      };
      translation: Partial<{
        greetings: _I18nMessage;
        nested: { title: _I18nMessage; count: _I18nMessage };
      }>;
    };
  }
}
```

Because the first argument matches a registry entry, `create` returns a `NamedI18n`
whose `translate` / `translateWithLocale` signatures come straight from the generated
metadata.

Numbers and booleans are pre-computed as primitive leaves, while nested objects are
wrapped in `Partial` and array items accept `undefined`. Secondary locales can
therefore omit nested properties or array elements and fall back to the main locale
at runtime.

## Commands

| Command             | Description                                |
| ------------------- | ------------------------------------------ |
| `i18n-cli generate` | Generate `i18n.gen.ts` once.               |
| `i18n-cli watch`    | Regenerate on every change (alias: `dev`). |

Common options:

- `--cwd, -c` — directory scanned and where `i18n.gen.ts` is written.
- `--glob, -g` — glob used to find machines (default `**/*.i18n.ts`).
- `--excludes, -e` — extra glob patterns to exclude.
- `--dry-run, -d` — print the generated file instead of writing it.

The package root also exports the CLI building blocks for programmatic use: `cli`,
`generate`, `watch`, `CUSTOM_MESSAGE`, the constants and `core` helpers (`emitEntry`,
`emitRegistry`, `evaluateNode`, `extractMachines`, `generator`, `buildMetadata`),
along with their related types (`EvalContext`, `EmittedEntry`, `CustomMessageValue`,
`ExtractedMachine`, `GeneratorOptions` and `Metadata`).
