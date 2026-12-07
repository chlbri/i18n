import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { generator } from './generator';

const fixture = `
import { create } from '@bemedev/i18n';

export const machine = create(
  'accounts',
  dt => ({
    localee: 'en',
    greetings: dt('Hello {name}! Your last login was {lastLoginDate:date}.'),
    inbox: dt('You have {messages:plural}.', {
      plural: { messages: { one: '1 message', other: '{?} messages' } },
    }),
    hobby: dt('You chose {hobby:enum}.', {
      enum: { hobby: { runner: 'runner', developer: 'developer' } },
    }),
    nested: {
      greeting: dt('Hello {name}!'),
      list: ['first', 'second'],
    },
  }),
  'en',
);
`;

describe('generator', () => {
  const withFixture = async (func: (cwd: string) => Promise<void>) => {
    const cwd = await mkdtemp(join(tmpdir(), 'i18n-cli-'));
    try {
      await writeFile(join(cwd, 'accounts.i18n.ts'), fixture, 'utf-8');
      await func(cwd);
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  };

  test('emits the pre-computed registry', async () => {
    await withFixture(async cwd => {
      const content = await generator({ cwd, dryRun: true });

      expect(content).toContain(
        `import type { _I18nMessage } from '@bemedev/i18n';`,
      );
      expect(content).toContain(`interface Register {`);
      expect(content).toContain(`'accounts': {`);

      // Container and nested paths are addressable.
      expect(content).toContain(`'nested'`);
      expect(content).toContain(`'nested.greeting'`);
      expect(content).toContain(`'nested.list.[0]'`);

      // Parameters are resolved from the message templates.
      expect(content).toContain(
        `'greetings': { 'name': string; 'lastLoginDate': Date }`,
      );
      expect(content).toContain(`'inbox': { 'messages': number }`);
      expect(content).toContain(`'hobby': { 'hobby': 'runner' | 'developer' }`);

      // Values are resolved to their translated shape.
      expect(content).toContain(
        `'nested': { 'greeting': string; 'list': Array<string> }`,
      );
    });
  });

  test('writes i18n.gen.ts', async () => {
    await withFixture(async cwd => {
      await generator({ cwd });

      const { readFile } = await import('node:fs/promises');
      const content = await readFile(join(cwd, 'i18n.gen.ts'), 'utf-8');

      expect(content).toContain(`declare module '@bemedev/i18n'`);
      expect(content).not.toContain(`export {};`);
    });
  });
});
