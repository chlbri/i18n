import { create } from '@bemedev/i18n';

export const sharedMachine = create(
  'shared',
  {
    header: {
      navAria: 'Primary navigation',
      tagline: 'Type-safe i18n',
      nav: { home: 'Overview', playground: 'Playground', cli: 'CLI Studio' },
      repository: 'GitHub',
    },
    footer: {
      copyrightLead: 'Built for ',
      copyrightTail: ' — MIT License.',
      playground: 'Playground',
      cli: 'CLI Studio',
      repository: 'GitHub',
      builtWith: 'Dogfooding @bemedev/i18n + @bemedev/i18n-cli',
    },
    language: { label: 'Select language' },
    install: { packageManager: 'Package manager' },
    code: { copy: 'Copy', copied: 'Copied' },
    skipLink: 'Skip to content',
  },
  'en',
)
  .provideTranslation('fr-FR', {
    header: {
      navAria: 'Navigation principale',
      tagline: 'i18n typé',
      nav: { home: 'Aperçu', playground: 'Bac à sable', cli: 'Studio CLI' },
      repository: 'GitHub',
    },
    footer: {
      copyrightLead: 'Conçu pour ',
      copyrightTail: ' — Licence MIT.',
      playground: 'Bac à sable',
      cli: 'Studio CLI',
      repository: 'GitHub',
      builtWith: 'Propulsé par @bemedev/i18n + @bemedev/i18n-cli',
    },
    language: { label: 'Choisir la langue' },
    install: { packageManager: 'Gestionnaire de paquets' },
    code: { copy: 'Copier', copied: 'Copié' },
    skipLink: 'Aller au contenu',
  })
  .provideTranslation('es-ES', {
    header: {
      navAria: 'Navegación principal',
      tagline: 'i18n tipado',
      nav: { home: 'Resumen', playground: 'Laboratorio', cli: 'Estudio CLI' },
      repository: 'GitHub',
    },
    footer: {
      copyrightLead: 'Creado para ',
      copyrightTail: ' — Licencia MIT.',
      playground: 'Laboratorio',
      cli: 'Estudio CLI',
      repository: 'GitHub',
      builtWith: 'Impulsado por @bemedev/i18n + @bemedev/i18n-cli',
    },
    language: { label: 'Seleccionar idioma' },
    install: { packageManager: 'Gestor de paquetes' },
    code: { copy: 'Copiar', copied: 'Copiado' },
    skipLink: 'Saltar al contenido',
  });

export const { translate } = sharedMachine;
