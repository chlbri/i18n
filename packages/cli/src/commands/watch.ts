import { relative } from 'node:path';

import { array, command, flag, multioption, option, string } from 'cmd-ts';
import nodeWatch from 'node-watch';

import { DEFAULT_REGEX, I18N_GLOB } from '../core/constants';
import { generator, type GeneratorOptions } from '../core/generator';

/**
 * CLI command: `i18n-cli watch`
 *
 * Watches `*.i18n.ts` files and regenerates `i18n.gen.ts` on every change via
 * {@linkcode generator}. Regenerations are serialized and debounced by
 * `node-watch`.
 *
 * @example
 * ```bash
 * i18n-cli watch
 * i18n-cli watch --cwd ./apps/web
 * ```
 */
export const watch = command({
  name: 'watch',
  description: 'Watch *.i18n.ts files and regenerate i18n.gen.ts on change',
  aliases: ['dev'],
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
      description: 'Print generated content instead of writing it',
    }),

    cwd: option({
      defaultValue: () => process.cwd(),
      type: string,
      long: 'cwd',
      short: 'c',
      description:
        'Directory the glob is applied to (defaults to the current directory)',
    }),
  },

  /**
   * Generates once on startup, then regenerates on each detected file change.
   *
   * @param options - CLI options of type {@linkcode GeneratorOptions}, forwarded
   *   to {@linkcode generator}.
   *
   * @returns The watcher started by {@linkcode nodeWatch}.
   */
  handler: async (options: GeneratorOptions) => {
    await generator(options);

    /**
     * Serialize regenerations so overlapping editor events cannot race on the
     * output file.
     */
    let queue: Promise<unknown> = Promise.resolve();

    /**
     * Appends a regeneration task to the queue.
     *
     * Failures are logged and swallowed so one broken change cannot block later
     * regenerations.
     *
     * @param task - Regeneration task to append, normally a call to
     *   {@linkcode generator}.
     *
     * @returns The pending queue, settling after `task` has run.
     */
    const enqueue = (task: () => Promise<unknown>) => {
      queue = queue.then(task).catch(error => {
        console.error('[i18n-cli] Generation failed:', error);
      });
      return queue;
    };

    const watcher = nodeWatch(options.cwd, {
      recursive: true,
      delay: 300,
      filter: DEFAULT_REGEX,
    }).on('change', (_event, path) => {
      if (typeof path !== 'string') return;

      console.log(`\n[i18n-cli] Change detected: ${relative(options.cwd, path)}`);
      return enqueue(() => generator(options));
    });

    console.log(`\n[i18n-cli] Watching for changes in ${options.cwd}...`);
    console.log('Press Ctrl+C to stop.\n');

    process.on('SIGINT', () => {
      watcher.close();
      process.exit(0);
    });

    return watcher;
  },
});
