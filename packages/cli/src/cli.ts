import { subcommands } from 'cmd-ts';

import { generate } from './commands/generate';
import { watch } from './commands/watch';
import { BIN, LIB } from './core/constants';

/**
 * Main CLI entry point registering the `generate` and `watch` subcommands for
 * i18n type generation.
 */
export const cli = subcommands({
  name: BIN,
  description: `CLI tool for ${LIB} type generation`,
  cmds: { generate, watch },
});
