import { create } from '@bemedev/i18n';

export const cliMachine = create(
  'cli',
  {
    kicker: 'Build-Time Type Compiler',
    title: '@bemedev/i18n-cli Studio',
    subtitle:
      'Explore how @bemedev/i18n-cli scans *.i18n.ts machines with ts-morph and emits a flat Register module augmentation so TypeScript stays fast at any scale.',
    inspectorTitle: 'Source Machine → Generated Registry',
    inspectorSubtitle:
      'Pick a pattern below to compare the authored machine against the exact i18n.gen.ts output produced by i18n-cli generate.',
    presets: {
      basic: 'Named Machine',
      formatters: 'Formatters & Plurals',
      nested: 'Nested & Arrays',
      light: 'Light Mode (Split Files)',
    },
    sourcePane: 'Input (*.i18n.ts)',
    outputPane: 'Generated (i18n.gen.ts)',
    builderTitle: 'Interactive Command Builder',
    builderSubtitle:
      'Toggle commands and flags to build the exact CLI invocation for your project scripts.',
    commandLabel: 'Command',
    flagsLabel: 'Options',
    dryRunDesc: 'Print generated output to stdout without writing i18n.gen.ts',
    cwdLabel: 'Working directory (--cwd)',
    globLabel: 'Discovery glob (--glob)',
    excludesLabel: 'Exclude pattern (--excludes)',
    terminalTitle: 'Simulated CLI Output',
    referenceTitle: 'CLI Reference',
    tableHeaders: {
      flag: 'Command / Option',
      short: 'Alias',
      defaultVal: 'Default',
      description: 'Description',
    },
    rows: {
      generate: 'Scan *.i18n.ts files once and write i18n.gen.ts.',
      watch:
        'Generate on startup, then regenerate on every change (serialized & debounced).',
      cwd: 'Directory the glob runs in and where i18n.gen.ts is written.',
      glob: 'Glob pattern used to discover named i18n machines.',
      excludes: 'Extra glob patterns or directories to exclude (repeatable).',
      dryRun: 'Print the generated registry to stdout instead of writing the file.',
    },
  },
  'en',
)
  .provideTranslation('fr-FR', {
    kicker: 'Compilateur de types au build',
    title: 'Studio @bemedev/i18n-cli',
    subtitle:
      'Découvrez comment @bemedev/i18n-cli analyse vos machines *.i18n.ts avec ts-morph et génère une augmentation Register plate pour garder TypeScript rapide.',
    inspectorTitle: 'Machine source → Registre généré',
    inspectorSubtitle:
      'Choisissez un motif ci-dessous pour comparer la machine source et la sortie exacte de i18n.gen.ts.',
    presets: {
      basic: 'Machine nommée',
      formatters: 'Formateurs & Pluriels',
      nested: 'Objets & Tableaux',
      light: 'Mode Light (Fichiers séparés)',
    },
    sourcePane: 'Entrée (*.i18n.ts)',
    outputPane: 'Généré (i18n.gen.ts)',
    builderTitle: 'Constructeur de commande interactif',
    builderSubtitle:
      'Combinez commandes et options pour générer la commande exacte pour vos scripts.',
    commandLabel: 'Commande',
    flagsLabel: 'Options',
    dryRunDesc: 'Affiche la sortie sur stdout sans écrire i18n.gen.ts',
    cwdLabel: 'Répertoire de travail (--cwd)',
    globLabel: 'Glob de découverte (--glob)',
    excludesLabel: 'Motif d’exclusion (--excludes)',
    terminalTitle: 'Sortie CLI simulée',
    referenceTitle: 'Référence CLI',
    tableHeaders: {
      flag: 'Commande / Option',
      short: 'Alias',
      defaultVal: 'Par défaut',
      description: 'Description',
    },
    rows: {
      generate: 'Analyse les fichiers *.i18n.ts une fois et écrit i18n.gen.ts.',
      watch: 'Génère au démarrage puis régénère à chaque modification (sérialisé).',
      cwd: 'Répertoire analysé et destination de i18n.gen.ts.',
      glob: 'Motif glob utilisé pour trouver les machines nommées.',
      excludes: 'Motifs ou dossiers supplémentaires à exclure (répétable).',
      dryRun: 'Affiche le registre généré dans stdout sans écrire le fichier.',
    },
  })
  .provideTranslation('es-ES', {
    kicker: 'Compilador de tipos en build',
    title: 'Estudio @bemedev/i18n-cli',
    subtitle:
      'Explora cómo @bemedev/i18n-cli analiza máquinas *.i18n.ts con ts-morph y emite una aumentación Register plana para mantener TypeScript rápido.',
    inspectorTitle: 'Máquina fuente → Registro generado',
    inspectorSubtitle:
      'Elige un patrón para comparar la máquina escrita frente a la salida exacta de i18n.gen.ts.',
    presets: {
      basic: 'Máquina nombrada',
      formatters: 'Formateadores y Plurales',
      nested: 'Anidados y Arrays',
      light: 'Modo Light (Archivos separados)',
    },
    sourcePane: 'Entrada (*.i18n.ts)',
    outputPane: 'Generado (i18n.gen.ts)',
    builderTitle: 'Constructor interactivo de comandos',
    builderSubtitle:
      'Activa comandos y opciones para construir la invocación exacta para tus scripts.',
    commandLabel: 'Comando',
    flagsLabel: 'Opciones',
    dryRunDesc: 'Imprime la salida en stdout sin escribir i18n.gen.ts',
    cwdLabel: 'Directorio de trabajo (--cwd)',
    globLabel: 'Glob de búsqueda (--glob)',
    excludesLabel: 'Patrón de exclusión (--excludes)',
    terminalTitle: 'Salida CLI simulada',
    referenceTitle: 'Referencia CLI',
    tableHeaders: {
      flag: 'Comando / Opción',
      short: 'Alias',
      defaultVal: 'Por defecto',
      description: 'Descripción',
    },
    rows: {
      generate: 'Escanea archivos *.i18n.ts una vez y escribe i18n.gen.ts.',
      watch:
        'Genera al inicio y regenera en cada cambio (serializado y con debounce).',
      cwd: 'Directorio donde se aplica el glob y se escribe i18n.gen.ts.',
      glob: 'Patrón glob usado para descubrir máquinas nombradas.',
      excludes: 'Patrones o directorios extra a excluir (repetible).',
      dryRun:
        'Imprime el registro generado en stdout en lugar de escribir el archivo.',
    },
  });

export const { translate } = cliMachine;
