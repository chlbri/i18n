import { run } from 'cmd-ts';

import { watch } from '../../../../cli/src/commands/watch';

const { watcher, nodeWatch, generate } = vi.hoisted(() => {
  const watcher = { on: vi.fn(), close: vi.fn() };
  return {
    watcher,
    nodeWatch: vi.fn(() => watcher),
    generate: vi.fn(async () => undefined),
  };
});

vi.mock('node-watch', () => ({ default: nodeWatch }));
vi.mock('../../../../cli/src/core/generator', () => ({ generator: generate }));

const options = {
  cwd: '/tmp/project',
  glob: '**/*.i18n.ts',
  excludes: [] as string[],
  dryRun: false,
};

const initialSigint = process.listeners('SIGINT');

let onChange: (event: string, path: string | undefined) => unknown;
let sigint: () => void;

beforeEach(() => {
  onChange = () => undefined;
  sigint = () => undefined;
  vi.mocked(watcher.on).mockImplementation((event: string, listener: any) => {
    if (event === 'change') onChange = listener;
    return watcher;
  });
  vi.mocked(nodeWatch).mockImplementation(() => watcher as any);
  vi.mocked(generate).mockResolvedValue(undefined);
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(process, 'on').mockImplementation((event: any, listener: any) => {
    if (event === 'SIGINT') sigint = listener;
    return process;
  });
  vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  nodeWatch.mockImplementation(() => watcher as any);
  generate.mockResolvedValue(undefined);
});

const start = async () => (watch.handler as any)(options);

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('#01 => watch command', () => {
  test('#01 => name', () => expect(watch.name).toBe('watch'));
  test('#02 => aliases', () => expect(watch.aliases).toEqual(['dev']));
  test('#03 => description', () => expect(watch.description).toContain('Watch'));

  test('#04 => parses a custom cwd', async () => {
    await run(watch, ['--cwd', '/tmp/other']);
    expect(nodeWatch).toHaveBeenCalledWith(
      '/tmp/other',
      expect.objectContaining({ recursive: true }),
    );
  });

  test('#05 => defaults to the current directory', async () => {
    await run(watch, []);
    expect(nodeWatch).toHaveBeenCalledWith(
      process.cwd(),
      expect.objectContaining({ recursive: true }),
    );
  });
});

describe('#02 => handler startup', () => {
  beforeEach(async () => {
    await start();
  });

  test('#01 => generates once', () =>
    expect(generate).toHaveBeenCalledWith(options));

  test('#02 => watches the cwd', () =>
    expect(nodeWatch).toHaveBeenCalledWith('/tmp/project', {
      recursive: true,
      delay: 300,
      filter: /\.i18n\.ts$/,
    }));

  test('#03 => registers a change listener', () =>
    expect(watcher.on).toHaveBeenCalledWith('change', expect.any(Function)));

  test('#04 => registers SIGINT', () => expect(sigint).toBeTypeOf('function'));
  test('#05 => returns the watcher', () => expect(start()).resolves.toBe(watcher));

  test('#06 => logs the watched directory', () =>
    expect(console.log).toHaveBeenCalledWith(
      '\n[i18n-cli] Watching for changes in /tmp/project...',
    ));

  test('#07 => logs how to stop', () =>
    expect(console.log).toHaveBeenCalledWith('Press Ctrl+C to stop.\n'));
});

describe('#03 => change events', () => {
  beforeEach(async () => {
    await start();
  });

  test('#01 => logs the changed file', () => {
    onChange('update', '/tmp/project/machine.i18n.ts');
    expect(console.log).toHaveBeenCalledWith(
      '\n[i18n-cli] Change detected: machine.i18n.ts',
    );
  });

  test('#02 => regenerates', async () => {
    onChange('update', '/tmp/project/machine.i18n.ts');
    await flush();
    expect(generate).toHaveBeenCalledTimes(2);
  });

  test('#03 => serializes overlapping changes', async () => {
    onChange('update', '/tmp/project/a.i18n.ts');
    onChange('update', '/tmp/project/b.i18n.ts');
    await flush();
    expect(generate).toHaveBeenCalledTimes(3);
  });

  test('#04 => ignores non-string paths', async () => {
    onChange('update', undefined);
    await flush();
    expect(generate).toHaveBeenCalledTimes(1);
  });

  test('#05 => logs generation failures', async () => {
    generate.mockRejectedValueOnce(new Error('boom'));
    onChange('update', '/tmp/project/machine.i18n.ts');
    await flush();
    expect(console.error).toHaveBeenCalledWith(
      '[i18n-cli] Generation failed:',
      expect.any(Error),
    );
  });
});

describe('#04 => shutdown', () => {
  beforeEach(async () => {
    await start();
  });

  test('#01 => closes the watcher on SIGINT', () => {
    sigint();
    expect(watcher.close).toHaveBeenCalledTimes(1);
  });

  test('#02 => exits on SIGINT', () => {
    sigint();
    expect(process.exit).toHaveBeenCalledWith(0);
  });
});

afterEach(() => {
  for (const listener of process.listeners('SIGINT')) {
    if (!initialSigint.includes(listener))
      process.removeListener('SIGINT', listener);
  }
});
