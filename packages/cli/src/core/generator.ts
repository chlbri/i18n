import { existsSync, unlinkSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';

import fg from 'fast-glob';
import { Project } from 'ts-morph';

import { DEFAULT_EXCLUDES, DEFAULT_OUTPUT, I18N_GLOB } from './constants';
import { emitRegistry, type EmittedEntry } from './emit';
import { extractMachines } from './extract';
import { buildMetadata } from './metadata';

/** Options accepted by the generator. */
export type GeneratorOptions = {
  /** Directory the glob is applied to and where the output is written. */
  cwd: string;
  /** Extra glob patterns to exclude. */
  excludes?: string[];
  /** Custom glob for i18n machine files. */
  glob?: string;
  /** Print the result to stdout instead of writing it. */
  dryRun?: boolean;
};

/**
 * Generates the `i18n.gen.ts` registry from every named i18n machine.
 *
 * Pipeline:
 * 1. **Discovery** — glob `*.i18n.ts` files (or a custom `glob`).
 * 2. **Extraction** — use ts-morph to find `create('name', config, ...)`
 *    calls and statically evaluate their config.
 * 3. **Analysis** — pre-compute paths, parameters and translated values.
 * 4. **Emission** — write one `declare module '@bemedev/i18n'` augmentation.
 *
 * Generation is hermetic (no runtime imports) and deterministic (entries are
 * sorted by name).
 *
 * @param options - Generator options of type {@linkcode GeneratorOptions}.
 *
 * @returns The generated content when `dryRun` is enabled, otherwise `void`.
 *
 * @see {@linkcode extractMachines}, {@linkcode buildMetadata},
 *   {@linkcode emitRegistry}
 */
export const generator = async (
  options: GeneratorOptions,
): Promise<string | undefined> => {
  const cwd = options.cwd;
  const excludes = (options.excludes ?? []).filter(Boolean);
  const outputPath = resolve(cwd, DEFAULT_OUTPUT);

  const files = await fg.async(options.glob ?? I18N_GLOB, {
    cwd,
    ignore: [...excludes, ...DEFAULT_EXCLUDES],
    dot: true,
    absolute: true,
  });

  if (files.length === 0) {
    if (existsSync(outputPath)) {
      unlinkSync(outputPath);
      console.warn(
        `[i18n-cli] Removed ${relative(cwd, outputPath)} because no i18n files were found.`,
      );
    } else {
      console.warn('[i18n-cli] No i18n files found.');
    }
    return;
  }

  const tsconfigPath = resolve(cwd, 'tsconfig.json');
  const project = new Project({
    tsConfigFilePath: existsSync(tsconfigPath) ? tsconfigPath : undefined,
    skipAddingFilesFromTsConfig: true,
  });

  const sources = files.filter(file => project.addSourceFileAtPathIfExists(file));

  const entries: EmittedEntry[] = [];
  const seen = new Set<string>();

  for (const file of sources.sort()) {
    for (const machine of extractMachines(file, project)) {
      if (seen.has(machine.name)) {
        console.warn(
          `[i18n-cli] Duplicate machine '${machine.name}' in ${relative(cwd, file)}. Skipping.`,
        );
        continue;
      }

      seen.add(machine.name);
      entries.push({ name: machine.name, meta: buildMetadata(machine.config) });
    }
  }

  if (entries.length === 0) {
    if (existsSync(outputPath)) {
      unlinkSync(outputPath);
      console.warn(
        `[i18n-cli] Removed ${relative(cwd, outputPath)} because no valid machine entries were generated.`,
      );
    } else {
      console.warn('[i18n-cli] No valid machine entries were found.');
    }
    return;
  }

  entries.sort((a, b) => a.name.localeCompare(b.name));
  const content = emitRegistry(entries);

  if (options.dryRun) {
    process.stdout.write(content);
    return content;
  }

  await writeFile(outputPath, content, 'utf-8');
  console.warn(
    `[i18n-cli] Written: ${relative(cwd, outputPath)} (${entries.length} machine(s))`,
  );

  return undefined;
};
