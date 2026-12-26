import { create } from '@bemedev/i18n';

/**
 * Live interactive showcase machine demonstrating every @bemedev/i18n feature:
 * interpolation, plural, number/currency, date, enum, list, nested objects,
 * arrays, primitive leaves, and partial secondary locales (en-US, fr-CA).
 */
export const demoMachine = create(
  'demo',
  dt => ({
    localeTag: 'en',
    greeting: dt('Welcome back, {name}!'),
    inbox: dt('You have {count:plural}.', {
      plural: {
        count: {
          zero: 'no unread messages',
          one: '1 unread message',
          other: '{?} unread messages',
        },
      },
    }),
    invoice: dt('Total due: {amount:number}', {
      number: { amount: { style: 'currency', currency: 'USD' } },
    }),
    lastSync: dt('Last synced on {date:date}', {
      date: { date: { dateStyle: 'long' } },
    }),
    orderStatus: dt('Shipment status: {status:enum}', {
      enum: {
        status: {
          pending: 'Pending review',
          packed: 'Packed at warehouse',
          shipped: 'Out for delivery',
          delivered: 'Delivered',
        },
      },
    }),
    collaborators: dt('Shared with {names:list}.', {
      list: { names: { style: 'long', type: 'conjunction' } },
    }),
    account: {
      badge: 'Standard workspace',
      greeting: dt('Signed in as {name}'),
      limits: { seats: 5, ssoEnabled: false },
      tags: ['typescript', 'zero-deps', 'hermes'],
    },
  }),
  'en',
)
  .provideTranslation('en-US', dt => ({
    localeTag: 'en-US',
    // Partial override: only customizes account.badge and invoice format;
    // every other key falls back recursively to 'en'.
    invoice: dt('Order total: {amount:number}', {
      number: {
        amount: { style: 'currency', currency: 'USD', currencyDisplay: 'symbol' },
      },
    }),
    account: { badge: 'US Enterprise workspace' },
  }))
  .provideTranslation('fr-FR', dt => ({
    localeTag: 'fr-FR',
    greeting: dt('Bon retour, {name} !'),
    inbox: dt('Vous avez {count:plural}.', {
      plural: {
        count: {
          zero: 'aucun message non lu',
          one: '1 message non lu',
          other: '{?} messages non lus',
        },
      },
    }),
    invoice: dt('Montant dû : {amount:number}', {
      number: { amount: { style: 'currency', currency: 'EUR' } },
    }),
    lastSync: dt('Dernière synchronisation le {date:date}', {
      date: { date: { dateStyle: 'long' } },
    }),
    orderStatus: dt('Statut du colis : {status:enum}', {
      enum: {
        status: {
          pending: 'En attente de validation',
          packed: 'Préparé en entrepôt',
          shipped: 'En cours de livraison',
          delivered: 'Livré',
        },
      },
    }),
    collaborators: dt('Partagé avec {names:list}.', {
      list: { names: { style: 'long', type: 'conjunction' } },
    }),
    account: {
      badge: 'Espace standard',
      greeting: dt('Connecté en tant que {name}'),
      limits: { seats: 5, ssoEnabled: false },
      tags: ['typescript', 'zéro-dep', 'hermes'],
    },
  }))
  .provideTranslation('fr-CA', dt => ({
    localeTag: 'fr-CA',
    // Partial override on top of French/English fallback chain
    greeting: dt('Rebonjour, {name} !'),
    invoice: dt('Total à payer : {amount:number}', {
      number: { amount: { style: 'currency', currency: 'CAD' } },
    }),
    account: { badge: 'Espace Québec' },
  }))
  .provideTranslation('es-ES', dt => ({
    localeTag: 'es-ES',
    greeting: dt('¡Bienvenido de nuevo, {name}!'),
    inbox: dt('Tienes {count:plural}.', {
      plural: {
        count: {
          zero: 'ningún mensaje sin leer',
          one: '1 mensaje sin leer',
          other: '{?} mensajes sin leer',
        },
      },
    }),
    invoice: dt('Total a pagar: {amount:number}', {
      number: { amount: { style: 'currency', currency: 'EUR' } },
    }),
    lastSync: dt('Última sincronización el {date:date}', {
      date: { date: { dateStyle: 'long' } },
    }),
    orderStatus: dt('Estado del envío: {status:enum}', {
      enum: {
        status: {
          pending: 'Pendiente de revisión',
          packed: 'Empaquetado en almacén',
          shipped: 'En reparto',
          delivered: 'Entregado',
        },
      },
    }),
    collaborators: dt('Compartido con {names:list}.', {
      list: { names: { style: 'long', type: 'conjunction' } },
    }),
    account: {
      badge: 'Espacio estándar',
      greeting: dt('Conectado como {name}'),
      limits: { seats: 5, ssoEnabled: false },
      tags: ['typescript', 'cero-deps', 'hermes'],
    },
  }));

export type DemoLocale = (typeof demoMachine)['locales'][number];
