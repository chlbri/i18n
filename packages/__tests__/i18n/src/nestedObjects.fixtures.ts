import { create } from '@bemedev/i18n';

export const nestedMachine = create(
  dt => ({
    user: {
      greeting: dt('Hello {name}!'),
      info: { age: dt('{age:number} years old') },
    },
    inbox: [dt('One message'), dt('{count:number} messages')],
    labels: { title: 'Accounts' },
  }),
  'en',
).provideTranslation('es-ES', dt => ({
  user: { greeting: dt('¡Hola {name}!'), info: { age: dt('{age:number} años') } },
  inbox: [dt('Un mensaje'), dt('{count:number} mensajes')],
  labels: { title: 'Cuentas' },
}));

export const { translate, translateWithLocale } = nestedMachine;
