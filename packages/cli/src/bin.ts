#!/usr/bin/env node

/**
 * Executable entry point of the `i18n-cli` binary, which pre-computes
 * translation typings for the @bemedev/i18n registry.
 *
 * Command parsing and dispatch are delegated to {@linkcode cli}.
 */

import { run } from 'cmd-ts';

import { cli } from './cli';

run(cli, process.argv.slice(2));
