import { run } from 'cmd-ts';

import { generate } from '../../../../cli/src/commands/generate';
import { generator } from '../../../../cli/src/core/generator';

vi.mock('../../../../cli/src/core/generator', () => ({
  generator: vi.fn(async () => undefined),
}));

afterEach(() => vi.clearAllMocks());

describe('#01 => generate command', () => {
  test('#01 => name', () => expect(generate.name).toBe('generate'));

  test('#02 => description', () =>
    expect(generate.description).toContain('Generate i18n.gen.ts'));

  test('#03 => handler', () => expect(generate.handler).toBe(generator));

  test('#04 => parses the default options', async () => {
    await run(generate, []);
    expect(generator).toHaveBeenCalledWith({
      cwd: process.cwd(),
      glob: '**/*.i18n.ts',
      excludes: [],
      dryRun: false,
    });
  });

  test('#05 => parses long options', async () => {
    await run(generate, [
      '--cwd',
      '/tmp/work',
      '--glob',
      '**/*.custom.ts',
      '--dry-run',
      '--excludes',
      'lib/**',
    ]);
    expect(generator).toHaveBeenCalledWith({
      cwd: '/tmp/work',
      glob: '**/*.custom.ts',
      excludes: ['lib/**'],
      dryRun: true,
    });
  });

  test('#06 => parses short options', async () => {
    await run(generate, ['-c', '/tmp/short', '-g', '**/*.other.ts', '-d']);
    expect(generator).toHaveBeenCalledWith({
      cwd: '/tmp/short',
      glob: '**/*.other.ts',
      excludes: [],
      dryRun: true,
    });
  });

  test('#07 => parses multiple excludes', async () => {
    await run(generate, ['-e', 'lib/**', '-e', 'dist/**']);
    expect(generator).toHaveBeenCalledWith(
      expect.objectContaining({ excludes: ['lib/**', 'dist/**'] }),
    );
  });
});
