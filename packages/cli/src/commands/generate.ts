import { array, command, flag, multioption, option, string } from 'cmd-ts';

import { I18N_GLOB } from '../core/constants';
import { generator as handler } from '../core/generator';

/**
 * CLI command: `i18n-cli generate`
 *
 * One-shot generation of `i18n.gen.ts` from every discovered `*.i18n.ts` file,
 * pre-computing translation typings into the @bemedev/i18n registry.
 *
 * Discovery defaults to {@linkcode I18N_GLOB}; generation is delegated to
 * {@linkcode handler}.
 *
 * @example
 * ```bash
 * i18n-cli generate
 * i18n-cli generate --cwd ./apps/web
 * i18n-cli generate --dry-run
 * ```
 */
export const generate = command({
  name: 'generate',
  description:
    'Generate i18n.gen.ts from every *.i18n.ts file, pre-computing translation typings into the @bemedev/i18n registry',
  args: {
    excludes: multioption({
      type: array(string),
      long: 'excludes',
      short: 'e',
      description: 'Directories to exclude',
    }),

    glob: option({
      type: string,
      long: 'glob',
      short: 'g',
      defaultValue: () => I18N_GLOB,
      description: 'Glob used to discover i18n machine files',
    }),

    dryRun: flag({
      long: 'dry-run',
      short: 'd',
      description: 'Print the generated content instead of writing it',
    }),

    cwd: option({
      defaultValue: () => process.cwd(),
      type: string,
      long: 'cwd',
      short: 'c',
      description:
        'Directory the glob is applied to and where i18n.gen.ts is written (defaults to the current working directory)',
    }),
  },
  handler,
});
