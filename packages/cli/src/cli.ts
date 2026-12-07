import { subcommands } from 'cmd-ts';

import { generate } from './commands/generate';
import { watch } from './commands/watch';
import { BIN, LIB } from './core/constants';

/**
 * Main CLI entry point built with {@linkcode subcommands}, registering the
 * {@linkcode generate} and {@linkcode watch} commands for i18n type generation.
 *
 * Named after {@linkcode BIN} and described in terms of {@linkcode LIB}.
 */
export const cli = subcommands({
  name: BIN,
  description: `CLI tool for ${LIB} type generation`,
  cmds: { generate, watch },
});
