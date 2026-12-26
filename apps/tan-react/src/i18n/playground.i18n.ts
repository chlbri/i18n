import { create } from '@bemedev/i18n';

export const playgroundMachine = create(
  'playground',
  {
    kicker: 'Interactive Workbench',
    title: '@bemedev/i18n Live Playground',
    subtitle:
      'Edit inputs below and watch the real @bemedev/i18n engine format strings, plurals, currencies, dates, enums, lists, and recursive partial-locale fallbacks in real time.',
    controlsTitle: 'Runtime Inputs',
    targetLocale: 'Target Locale',
    partialHint:
      'Partial locale — missing keys fall back recursively to parent/base.',
    fields: {
      name: 'User name',
      count: 'Unread count',
      amount: 'Invoice amount',
      date: 'Sync date',
      status: 'Order status',
      names: 'Collaborators',
    },
    statuses: {
      pending: 'pending',
      packed: 'packed',
      shipped: 'shipped',
      delivered: 'delivered',
    },
    outputsTitle: 'Formatted Outputs',
    fallbackTitle: 'Recursive Container Resolution',
    fallbackSubtitle:
      'Translating the nested "account" object with relative args preserves number & boolean leaves and inherits missing keys.',
    codeTitle: 'Equivalent TypeScript Call',
    lazyMode: 'Lazy (.translate().to())',
    directMode: 'Direct (.translateWithLocale())',
    labels: {
      interpolation: 'Interpolation',
      plural: 'CLDR Plural',
      number: 'Intl Number',
      date: 'Intl Date',
      enum: 'Typed Enum',
      list: 'Intl List',
      arrayPath: 'Array Index (.[1])',
    },
  },
  'en',
)
  .provideTranslation('fr-FR', {
    kicker: 'Atelier interactif',
    title: 'Bac à sable @bemedev/i18n',
    subtitle:
      'Modifiez les entrées ci-dessous et observez le vrai moteur @bemedev/i18n formater chaînes, pluriels, devises, dates, enums, listes et fallbacks récursifs en temps réel.',
    controlsTitle: 'Paramètres runtime',
    targetLocale: 'Locale cible',
    partialHint:
      'Locale partielle — les clés absentes héritent récursivement du parent ou de la base.',
    fields: {
      name: 'Nom',
      count: 'Messages non lus',
      amount: 'Montant',
      date: 'Date de synchro',
      status: 'Statut commande',
      names: 'Collaborateurs',
    },
    statuses: {
      pending: 'pending',
      packed: 'packed',
      shipped: 'shipped',
      delivered: 'delivered',
    },
    outputsTitle: 'Sorties formatées',
    fallbackTitle: 'Résolution récursive de conteneur',
    fallbackSubtitle:
      'Traduire l’objet imbriqué « account » avec des arguments relatifs préserve les feuilles number/boolean et hérite des clés manquantes.',
    codeTitle: 'Appel TypeScript équivalent',
    lazyMode: 'Paresseux (.translate().to())',
    directMode: 'Direct (.translateWithLocale())',
    labels: {
      interpolation: 'Interpolation',
      plural: 'Pluriel CLDR',
      number: 'Nombre Intl',
      date: 'Date Intl',
      enum: 'Enum typé',
      list: 'Liste Intl',
      arrayPath: 'Index tableau (.[1])',
    },
  })
  .provideTranslation('es-ES', {
    kicker: 'Banco de pruebas',
    title: 'Laboratorio en vivo de @bemedev/i18n',
    subtitle:
      'Edita las entradas y observa al motor real @bemedev/i18n formatear cadenas, plurales, divisas, fechas, enums, listas y fallbacks recursivos en tiempo real.',
    controlsTitle: 'Entradas runtime',
    targetLocale: 'Idioma destino',
    partialHint:
      'Idioma parcial — las claves faltantes heredan recursivamente del padre o base.',
    fields: {
      name: 'Nombre',
      count: 'Mensajes sin leer',
      amount: 'Importe',
      date: 'Fecha de sincr.',
      status: 'Estado del pedido',
      names: 'Colaboradores',
    },
    statuses: {
      pending: 'pending',
      packed: 'packed',
      shipped: 'shipped',
      delivered: 'delivered',
    },
    outputsTitle: 'Salidas formateadas',
    fallbackTitle: 'Resolución recursiva de contenedor',
    fallbackSubtitle:
      'Traducir el objeto anidado "account" con argumentos relativos conserva hojas number/boolean y hereda claves faltantes.',
    codeTitle: 'Llamada TypeScript equivalente',
    lazyMode: 'Diferido (.translate().to())',
    directMode: 'Directo (.translateWithLocale())',
    labels: {
      interpolation: 'Interpolación',
      plural: 'Plural CLDR',
      number: 'Número Intl',
      date: 'Fecha Intl',
      enum: 'Enum tipado',
      list: 'Lista Intl',
      arrayPath: 'Índice array (.[1])',
    },
  });

export const { translate } = playgroundMachine;
