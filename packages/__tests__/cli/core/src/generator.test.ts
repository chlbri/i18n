import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { DEFAULT_OUTPUT } from '../../../../cli/src/core/constants';
import { generator } from '../../../../cli/src/core/generator';
import { makeCwd, removeCwd, writeSource } from './helpers';

const machine = (name: string) =>
  `export const m = create('${name}', dt => ({ hello: dt('Hello {name}') }), 'en');`;

let cwd: string;

beforeEach(async () => {
  cwd = await makeCwd();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
});

afterEach(async () => {
  await removeCwd(cwd);
  vi.restoreAllMocks();
});

describe('#01 => no i18n files', () => {
  test('#01 => returns undefined', () =>
    expect(generator({ cwd })).resolves.toBeUndefined());

  test('#02 => warns', async () => {
    await generator({ cwd });
    expect(console.warn).toHaveBeenCalledWith('[i18n-cli] No i18n files found.');
  });

  test('#03 => does not create the output', async () => {
    await generator({ cwd });
    expect(existsSync(join(cwd, DEFAULT_OUTPUT))).toBe(false);
  });

  describe('#04 => default excludes', () => {
    beforeEach(async () => {
      for (const dir of ['node_modules', 'lib', 'dist', 'temp']) {
        await writeSource(cwd, `${dir}/skip.i18n.ts`, machine('skip'));
      }
    });

    test('#01 => skips all excluded directories', async () => {
      await generator({ cwd });
      expect(console.warn).toHaveBeenCalledWith('[i18n-cli] No i18n files found.');
    });
  });

  describe('#05 => stale output', () => {
    beforeEach(() => writeSource(cwd, DEFAULT_OUTPUT, 'stale'));

    test('#01 => removes the stale output', async () => {
      await generator({ cwd });
      expect(existsSync(join(cwd, DEFAULT_OUTPUT))).toBe(false);
    });

    test('#02 => warns about the removal', async () => {
      await generator({ cwd });
      expect(console.warn).toHaveBeenCalledWith(
        `[i18n-cli] Removed ${DEFAULT_OUTPUT} because no i18n files were found.`,
      );
    });
  });
});

describe('#02 => discovered files', () => {
  beforeEach(() => writeSource(cwd, 'alpha.i18n.ts', machine('alpha')));

  test('#01 => writes the output file', async () => {
    await generator({ cwd });
    expect(existsSync(join(cwd, DEFAULT_OUTPUT))).toBe(true);
  });

  test('#02 => returns undefined when writing', () =>
    expect(generator({ cwd })).resolves.toBeUndefined());

  test('#03 => warns about the output', async () => {
    await generator({ cwd });
    expect(console.warn).toHaveBeenCalledWith(
      `[i18n-cli] Written: ${DEFAULT_OUTPUT} (1 machine(s))`,
    );
  });

  test('#04 => writes the registry content', async () => {
    await generator({ cwd });
    expect(await readFile(join(cwd, DEFAULT_OUTPUT), 'utf-8')).toContain(
      `'alpha': {`,
    );
  });

  describe('#05 => dry run', () => {
    test('#01 => returns the generated content', () =>
      expect(generator({ cwd, dryRun: true })).resolves.toContain(
        `declare module '@bemedev/i18n'`,
      ));

    test('#02 => writes to stdout', async () => {
      await generator({ cwd, dryRun: true });
      expect(process.stdout.write).toHaveBeenCalledWith(
        expect.stringContaining(`'alpha': {`),
      );
    });
    test('#03 => does not write the output file', async () => {
      await generator({ cwd, dryRun: true });
      expect(existsSync(join(cwd, DEFAULT_OUTPUT))).toBe(false);
    });
  });

  describe('#06 => multiple machines', () => {
    beforeEach(async () => {
      await writeSource(cwd, 'zeta.i18n.ts', machine('zeta'));
    });

    test('#01 => sorts entries by name', async () => {
      const content = await generator({ cwd, dryRun: true });
      expect(content!.indexOf("'alpha'")).toBeLessThan(content!.indexOf("'zeta'"));
    });

    test('#02 => counts every machine', async () => {
      await generator({ cwd });
      expect(console.warn).toHaveBeenCalledWith(
        `[i18n-cli] Written: ${DEFAULT_OUTPUT} (2 machine(s))`,
      );
    });
  });
});

describe('#03 => custom discovery', () => {
  test('#01 => uses a custom glob', async () => {
    await writeSource(cwd, 'machine.custom.ts', machine('custom'));
    expect(await generator({ cwd, glob: '**/*.custom.ts', dryRun: true })).toContain(
      `'custom': {`,
    );
  });
  test('#02 => includes dot files', async () => {
    await writeSource(cwd, '.hidden/machine.i18n.ts', machine('hidden'));
    expect(await generator({ cwd, dryRun: true })).toContain(`'hidden': {`);
  });
  test('#03 => ignores excluded files', async () => {
    await writeSource(cwd, 'skip.i18n.ts', machine('skip'));
    await writeSource(cwd, 'keep.i18n.ts', machine('keep'));
    expect(
      await generator({ cwd, excludes: ['skip.i18n.ts'], dryRun: true }),
    ).not.toContain(`'skip': {`);
  });
  test('#04 => filters empty exclude patterns', async () => {
    await writeSource(cwd, 'skip.i18n.ts', machine('skip'));
    await writeSource(cwd, 'keep.i18n.ts', machine('keep'));
    expect(
      await generator({ cwd, excludes: ['', 'skip.i18n.ts'], dryRun: true }),
    ).toContain(`'keep': {`);
  });
  test('#05 => accepts a tsconfig', async () => {
    await writeSource(cwd, 'tsconfig.json', '{ "compilerOptions": {} }');
    await writeSource(cwd, 'machine.i18n.ts', machine('base'));
    expect(await generator({ cwd, dryRun: true })).toContain(`'base': {`);
  });
});

describe('#04 => duplicate machines', () => {
  let content: string | undefined;

  beforeEach(async () => {
    await writeSource(cwd, 'a.i18n.ts', machine('alpha'));
    await writeSource(cwd, 'b.i18n.ts', machine('alpha'));
    content = await generator({ cwd, dryRun: true });
  });

  test('#01 => keeps a single entry', () =>
    expect(content?.match(/'alpha': \{/g)).toHaveLength(1));
  test('#02 => warns about the duplicate', () =>
    expect(console.warn).toHaveBeenCalledWith(
      `[i18n-cli] Duplicate machine 'alpha' in b.i18n.ts. Skipping.`,
    ));
});

describe('#05 => no valid entries', () => {
  beforeEach(() =>
    writeSource(
      cwd,
      'machine.i18n.ts',
      'export const m = create({ hello: "Hi" }, "en");',
    ),
  );

  test('#01 => returns undefined', () =>
    expect(generator({ cwd })).resolves.toBeUndefined());

  test('#02 => warns', async () => {
    await generator({ cwd });
    expect(console.warn).toHaveBeenCalledWith(
      '[i18n-cli] No valid machine entries were found.',
    );
  });

  describe('#06 => stale output', () => {
    beforeEach(() => writeSource(cwd, DEFAULT_OUTPUT, 'stale'));

    test('#01 => removes the stale output', async () => {
      await generator({ cwd });
      expect(existsSync(join(cwd, DEFAULT_OUTPUT))).toBe(false);
    });

    test('#02 => warns about the removal', async () => {
      await generator({ cwd });
      expect(console.warn).toHaveBeenCalledWith(
        `[i18n-cli] Removed ${DEFAULT_OUTPUT} because no valid machine entries were generated.`,
      );
    });
  });
});
