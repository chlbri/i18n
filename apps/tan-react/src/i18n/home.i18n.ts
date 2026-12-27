import { create } from '@bemedev/i18n';

export const homeMachine = create(
  'home',
  {
    hero: {
      zeroDeps: 'Zero runtime deps',
      tinyBundle: '< 10kb budget',
      hermesReady: 'Web · Node · Hermes',
      titleLead: 'Type-safe ',
      titleAccent1: 'i18n',
      titleJoin: ', from ',
      titleAccent2: 'config',
      titleTail: ' to registry.',
      descriptionLead: 'Meet ',
      descriptionBody:
        ': a zero-dependency internationalization runtime paired with a static CLI type generator. Define messages once with ',
      descriptionStrong1: 'exact parameter inference',
      descriptionMiddle: ', and pre-compute ',
      descriptionStrong2: 'instant IDE typings',
      descriptionTail: ' as your translation tree scales.',
      primaryCta: 'Try the Playground',
      secondaryCta: 'Explore CLI Studio',
      repository: 'GitHub',
      visualAria:
        'Architecture diagram showing *.i18n.ts flowing through i18n-cli into i18n.gen.ts and typed translate() calls',
    },
    quickStart: {
      kicker: 'Quick Start',
      title: 'From install to typed translations in four steps',
      installRuntime: 'Install the zero-dependency runtime',
      installCli: 'Add the pre-computed type generator (dev dependency)',
      steps: [
        'Define a named machine in a *.i18n.ts file with plain strings or dt() formatters.',
        'Run i18n-cli generate to pre-compute paths, params, and return values into i18n.gen.ts.',
        'Chain .provideTranslation() for each locale — partial nested objects fall back recursively.',
        'Call translate(key, args).to(locale) with full autocomplete and compile-time safety.',
      ],
      visualNote:
        'Named machines read pre-computed metadata from the Register augmentation instead of re-walking recursive types on every call.',
      footerLead: 'Want to test formatters and fallbacks live? Open the ',
      footerLink: 'interactive playground',
      footerTail: ' or inspect the ',
      footerCliLink: 'CLI studio',
      footerEnd: '.',
    },
    features: {
      kicker: 'Design Philosophy',
      title: 'Three pillars built for TypeScript teams',
      items: {
        formatters: {
          title: 'Typed Formatters',
          lead: 'Dates, numbers, plurals, lists, and enums — checked at compile time.',
          body: 'Declare plural, number, date, list, or enum markers right inside your messages. Missing or mismatched arguments fail tsc immediately.',
        },
        fallbacks: {
          title: 'Recursive Fallback',
          lead: 'Partial locales inherit cleanly at any depth.',
          body: 'Override only what differs in en-US or fr-CA. Nested objects, array indices (.[0]), and primitive number/boolean leaves resolve down your fallback chain automatically.',
        },
        registry: {
          title: 'Pre-computed Registry',
          lead: 'Zero IDE lag, even with thousands of keys.',
          body: '@bemedev/i18n-cli parses your *.i18n.ts files with ts-morph and emits a flat Register module augmentation so TypeScript stays fast everywhere.',
        },
      },
    },
    libraries: {
      kicker: 'The Two Libraries',
      title: 'One tiny runtime, one build-time type compiler',
      runtime: {
        badge: 'Runtime',
        tagline:
          'Fluent, composable i18n engine for browser, Node, and React Native.',
        highlights: [
          'create() fluent builder with lazy .translate().to() and direct .translateWithLocale()',
          'Intl-powered date, number, plural, list, and enum markers with Hermes fallbacks',
          'translation.fromMachine() for type-only split locale bundles (light mode)',
          '8 granular subpath exports with sideEffects: false and < 10kb size limit',
        ],
        cta: 'Open Runtime Playground',
      },
      cli: {
        badge: 'Build-Time CLI',
        tagline:
          'Static AST analyzer that pre-computes translation typings into i18n.gen.ts.',
        highlights: [
          'i18n-cli generate for one-shot CI/build registry emission',
          'i18n-cli watch (alias: dev) with serialized, debounced regeneration',
          'Flags for --cwd, --glob, --excludes, and --dry-run inspection',
          'Never bundled into client code — pure Node.js >= 24 dev tooling',
        ],
        cta: 'Open CLI Studio',
      },
      diagramAria:
        'Diagram connecting @bemedev/i18n runtime and @bemedev/i18n-cli generator through the Register module augmentation',
    },
    liveBanner: {
      kicker: 'Dogfooded Live',
      title: 'Switch the language picker in the header right now',
      body: 'Every heading, button, badge, and label on this site is powered by @bemedev/i18n named machines compiled with @bemedev/i18n-cli.',
      ctaPlayground: 'Launch Playground',
      ctaCli: 'Inspect CLI Output',
    },
  },
  'en',
)
  .provideTranslation('fr-FR', {
    hero: {
      zeroDeps: 'Zéro dépendance runtime',
      tinyBundle: 'Budget < 10kb',
      hermesReady: 'Web · Node · Hermes',
      titleLead: 'Une ',
      titleAccent1: 'i18n typée',
      titleJoin: ', de la ',
      titleAccent2: 'config',
      titleTail: ' au registre.',
      descriptionLead: 'Découvrez ',
      descriptionBody:
        ' : un moteur d’internationalisation sans dépendance couplé à un générateur CLI statique. Définissez vos messages une fois avec ',
      descriptionStrong1: 'une inférence exacte des paramètres',
      descriptionMiddle: ', et pré-calculez des ',
      descriptionStrong2: 'types IDE instantanés',
      descriptionTail: ' à mesure que votre arbre grandit.',
      primaryCta: 'Essayer le Bac à sable',
      secondaryCta: 'Explorer le Studio CLI',
      repository: 'GitHub',
      visualAria:
        'Schéma d’architecture montrant *.i18n.ts traversant i18n-cli vers i18n.gen.ts et les appels translate() typés',
    },
    quickStart: {
      kicker: 'Démarrage rapide',
      title: 'De l’installation aux traductions typées en quatre étapes',
      installRuntime: 'Installez le runtime sans dépendance',
      installCli: 'Ajoutez le générateur de types pré-calculés (dépendance dev)',
      steps: [
        'Définissez une machine nommée dans un fichier *.i18n.ts avec des chaînes simples ou dt().',
        'Lancez i18n-cli generate pour pré-calculer chemins, paramètres et valeurs dans i18n.gen.ts.',
        'Chaînez .provideTranslation() pour chaque locale — les objets partiels héritent récursivement.',
        'Appelez translate(key, args).to(locale) avec autocomplétion et sûreté à la compilation.',
      ],
      visualNote:
        'Les machines nommées lisent les métadonnées pré-calculées dans Register au lieu de reparcourir l’arbre récursif à chaque appel.',
      footerLead: 'Envie de tester les formateurs en direct ? Ouvrez le ',
      footerLink: 'bac à sable interactif',
      footerTail: ' ou inspectez le ',
      footerCliLink: 'studio CLI',
      footerEnd: '.',
    },
    features: {
      kicker: 'Philosophie',
      title: 'Trois piliers pensés pour les équipes TypeScript',
      items: {
        formatters: {
          title: 'Formateurs typés',
          lead: 'Dates, nombres, pluriels, listes et enums — vérifiés à la compilation.',
          body: 'Déclarez des marqueurs plural, number, date, list ou enum directement dans vos messages. Tout argument manquant échoue sous tsc.',
        },
        fallbacks: {
          title: 'Fallback récursif',
          lead: 'Les locales partielles héritent proprement à toute profondeur.',
          body: 'Ne surchargez que ce qui change en en-US ou fr-CA. Objets imbriqués, index de tableaux (.[0]) et feuilles primitives résolvent la chaîne automatiquement.',
        },
        registry: {
          title: 'Registre pré-calculé',
          lead: 'Zéro latence IDE, même avec des milliers de clés.',
          body: '@bemedev/i18n-cli analyse vos fichiers *.i18n.ts avec ts-morph et génère une augmentation Register plate pour garder TypeScript rapide.',
        },
      },
    },
    libraries: {
      kicker: 'Les deux bibliothèques',
      title: 'Un runtime minuscule, un compilateur de types au build',
      runtime: {
        badge: 'Runtime',
        tagline:
          'Moteur i18n fluide et composable pour navigateur, Node et React Native.',
        highlights: [
          'Builder fluide create() avec .translate().to(), style lazy, et .translateWithLocale() direct',
          'Marqueurs date, number, plural, list et enum via Intl avec fallbacks Hermes',
          'translation.fromMachine() pour découper les locales en fichiers type-only (mode light)',
          '8 exports granulaires avec sideEffects: false et limite < 10kb',
        ],
        cta: 'Ouvrir le Bac à sable',
      },
      cli: {
        badge: 'CLI Build-Time',
        tagline:
          'Analyseur AST statique qui pré-calcule les types dans i18n.gen.ts.',
        highlights: [
          'i18n-cli generate pour une génération unique en CI ou au build',
          'i18n-cli watch (alias : dev) avec régénération sérialisée et anti-rebond',
          'Options --cwd, --glob, --excludes et --dry-run',
          'Jamais inclus dans le bundle client — pur outil Node.js >= 24',
        ],
        cta: 'Ouvrir le Studio CLI',
      },
      diagramAria:
        'Diagramme reliant le runtime @bemedev/i18n et le générateur @bemedev/i18n-cli via Register',
    },
    liveBanner: {
      kicker: 'Démonstration en direct',
      title: 'Changez la langue dans l’en-tête dès maintenant',
      body: 'Chaque titre, bouton, badge et libellé de ce site est propulsé par des machines nommées @bemedev/i18n compilées avec @bemedev/i18n-cli.',
      ctaPlayground: 'Lancer le Bac à sable',
      ctaCli: 'Inspecter la sortie CLI',
    },
  })
  .provideTranslation('es-ES', {
    hero: {
      zeroDeps: 'Cero dependencias runtime',
      tinyBundle: 'Presupuesto < 10kb',
      hermesReady: 'Web · Node · Hermes',
      titleLead: 'i18n con ',
      titleAccent1: 'tipos seguros',
      titleJoin: ', de la ',
      titleAccent2: 'config',
      titleTail: ' al registro.',
      descriptionLead: 'Conoce ',
      descriptionBody:
        ': un motor de internacionalización sin dependencias junto con un generador CLI estático. Define tus mensajes una vez con ',
      descriptionStrong1: 'inferencia exacta de parámetros',
      descriptionMiddle: ', y precalcula ',
      descriptionStrong2: 'tipos IDE instantáneos',
      descriptionTail: ' mientras tu árbol crece.',
      primaryCta: 'Probar el Laboratorio',
      secondaryCta: 'Explorar Estudio CLI',
      repository: 'GitHub',
      visualAria:
        'Diagrama de arquitectura que muestra *.i18n.ts pasando por i18n-cli hacia i18n.gen.ts y llamadas translate() tipadas',
    },
    quickStart: {
      kicker: 'Inicio rápido',
      title: 'De la instalación a traducciones tipadas en cuatro pasos',
      installRuntime: 'Instala el runtime sin dependencias',
      installCli: 'Añade el generador de tipos precalculados (dependencia dev)',
      steps: [
        'Define una máquina nombrada en un archivo *.i18n.ts con cadenas simples o dt().',
        'Ejecuta i18n-cli generate para precalcular rutas, parámetros y valores en i18n.gen.ts.',
        'Encadena .provideTranslation() para cada idioma — los objetos parciales heredan recursivamente.',
        'Llama a translate(key, args).to(locale) con autocompletado y seguridad en compilación.',
      ],
      visualNote:
        'Las máquinas nombradas leen metadatos precalculados de Register en lugar de recorrer tipos recursivos en cada llamada.',
      footerLead: '¿Quieres probar los formateadores en vivo? Abre el ',
      footerLink: 'laboratorio interactivo',
      footerTail: ' o inspecciona el ',
      footerCliLink: 'estudio CLI',
      footerEnd: '.',
    },
    features: {
      kicker: 'Filosofía de diseño',
      title: 'Tres pilares pensados para equipos TypeScript',
      items: {
        formatters: {
          title: 'Formateadores tipados',
          lead: 'Fechas, números, plurales, listas y enums — verificados al compilar.',
          body: 'Declara marcadores plural, number, date, list o enum dentro de tus mensajes. Cualquier argumento faltante falla en tsc.',
        },
        fallbacks: {
          title: 'Fallback recursivo',
          lead: 'Los idiomas parciales heredan limpiamente a cualquier profundidad.',
          body: 'Sobrescribe solo lo que cambia en en-US o fr-CA. Objetos anidados, índices de arrays (.[0]) y hojas primitivas se resuelven automáticamente.',
        },
        registry: {
          title: 'Registro precalculado',
          lead: 'Cero lag en el IDE, incluso con miles de claves.',
          body: '@bemedev/i18n-cli analiza tus archivos *.i18n.ts con ts-morph y emite una aumentación Register plana para mantener TypeScript veloz.',
        },
      },
    },
    libraries: {
      kicker: 'Las dos librerías',
      title: 'Un runtime diminuto, un compilador de tipos en build',
      runtime: {
        badge: 'Runtime',
        tagline:
          'Motor i18n fluido y componible para navegador, Node y React Native.',
        highlights: [
          'Builder fluido create() con .translate().to() diferido y .translateWithLocale() directo',
          'Marcadores date, number, plural, list y enum con Intl y fallbacks para Hermes',
          'translation.fromMachine() para dividir idiomas en archivos type-only (modo light)',
          '8 exports granulares con sideEffects: false y límite < 10kb',
        ],
        cta: 'Abrir Laboratorio',
      },
      cli: {
        badge: 'CLI Build-Time',
        tagline: 'Analizador AST estático que precalcula los tipos en i18n.gen.ts.',
        highlights: [
          'i18n-cli generate para emisión única en CI o build',
          'i18n-cli watch (alias: dev) con regeneración serializada y debounce',
          'Opciones --cwd, --glob, --excludes y --dry-run',
          'Nunca se empaqueta en el cliente — pura herramienta Node.js >= 24',
        ],
        cta: 'Abrir Estudio CLI',
      },
      diagramAria:
        'Diagrama que conecta el runtime @bemedev/i18n y el generador @bemedev/i18n-cli mediante Register',
    },
    liveBanner: {
      kicker: 'Demostración en vivo',
      title: 'Cambia el selector de idioma en la cabecera ahora mismo',
      body: 'Cada título, botón, insignia y etiqueta de este sitio funciona con máquinas nombradas de @bemedev/i18n compiladas con @bemedev/i18n-cli.',
      ctaPlayground: 'Abrir Laboratorio',
      ctaCli: 'Inspeccionar salida CLI',
    },
  });

export const { translate } = homeMachine;
