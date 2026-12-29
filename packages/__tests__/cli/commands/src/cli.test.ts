import { BIN, cli, generator } from '@bemedev/i18n-cli';
import { run } from 'cmd-ts';

vi.mock('@bemedev/i18n-cli/core/generator', () => ({
  generator: vi.fn(async () => undefined),
}));

afterEach(() => vi.clearAllMocks());

describe('#01 => cli', () => {
  test('#01 => name', () => expect(cli.name).toBe(BIN));

  test('#02 => description', () =>
    expect(cli.description).toContain('@bemedev/i18n'));

  test('#03 => runnable', () => expect(cli.run).toBeTypeOf('function'));

  test('#04 => registers the generate subcommand', async () => {
    await run(cli, ['generate', '--cwd', '/tmp/cli-generate']);
    expect(generator).toHaveBeenCalledWith(
      expect.objectContaining({ cwd: '/tmp/cli-generate' }),
    );
  });
});
