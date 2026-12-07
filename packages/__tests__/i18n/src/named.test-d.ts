import type { _I18nMessage } from '@bemedev/i18n';
import { create } from '@bemedev/i18n';

/**
 * Simulates the module augmentation emitted by `i18n-cli generate`.
 *
 * The `paths`, `params` and `values` members are what the CLI pre-computes, so
 * the whole point of this test is to prove that `create('name', ...)` reads the
 * registry instead of re-inferring the recursive config tree.
 */
declare module '@bemedev/i18n' {
  interface Register {
    named: {
      paths: 'hello' | 'user' | 'user.name';
      params: { hello: { name: string }; 'user.name': { name: string } };
      values: { hello: string; user: { name: string }; 'user.name': string };
      translation: Partial<{ hello: _I18nMessage; user: { name: _I18nMessage } }>;
    };
  }
}

test('named create is typed from the registry', () => {
  const machine = create(
    'named',
    { hello: 'Hi {name}', user: { name: 'Hello {name}' } },
    'en',
    'fr',
  );

  expectTypeOf(machine.name).toEqualTypeOf<'named'>();

  expectTypeOf(
    machine.translate('hello', { name: 'John' }).to('en'),
  ).toEqualTypeOf<string>();

  // `user` exists in the pre-computed registry, not necessarily in the config.
  expectTypeOf(
    machine.translate('user', { 'user.name': { name: 'A' } }).to('fr'),
  ).toEqualTypeOf<{ name: string }>();

  expectTypeOf(
    machine.translateWithLocale('en', { key: 'user.name', args: { name: 'John' } }),
  ).toEqualTypeOf<string>();

  // @ts-expect-error unknown path is rejected by the registry
  machine.translate('missing');

  // @ts-expect-error missing required arguments
  machine.translate('hello');

  // @ts-expect-error invalid enum-agnostic argument shape
  machine.translate('hello', { name: 42 });
});
