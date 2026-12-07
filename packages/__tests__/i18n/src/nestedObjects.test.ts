import {
  nestedMachine,
  translate,
  translateWithLocale,
} from './nestedObjects.fixtures';

describe('recursive translation objects', () => {
  test('#01 => translates a whole nested object', () => {
    const out = translate('user', {
      'user.greeting': { name: 'John' },
      'user.info.age': { age: 3 },
    }).to('en');

    expect(out).toEqual({ greeting: 'Hello John!', info: { age: '3 years old' } });
  });

  test('#02 => translates a whole array', () => {
    const out = translate('inbox', { 'inbox.[1]': { count: 2 } }).to('en');

    expect(out).toEqual(['One message', '2 messages']);
  });

  test('#03 => translates a nested leaf directly', () => {
    expect(translate('user.greeting', { name: 'Jane' }).to('es-ES')).toBe(
      '¡Hola Jane!',
    );

    expect(translate('inbox.[1]', { count: 4 }).to('es-ES')).toBe('4 mensajes');
  });

  test('#04 => translates a nested object without arguments', () => {
    expect(translate('labels').to('en')).toEqual({ title: 'Accounts' });
    expect(translate('labels').to('es-ES')).toEqual({ title: 'Cuentas' });
  });

  test('#05 => translateWithLocale supports container paths', () => {
    expect(
      translateWithLocale('es-ES', {
        key: 'user',
        args: { 'user.greeting': { name: 'Ana' }, 'user.info.age': { age: 4 } },
      }),
    ).toEqual({ greeting: '¡Hola Ana!', info: { age: '4 años' } });
  });

  test('#06 => nested machine config stays accessible', () => {
    expect(nestedMachine.config.user.greeting.translate).toBe('Hello {name}!');
    expect(nestedMachine.locales).toEqual(['en', 'es-ES']);
  });
});
