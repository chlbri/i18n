/**
 * Generates the large fixture machines used by the `complex` test package.
 *
 * The fixtures are plain, statically-evaluable TypeScript so that
 * `@bemedev/i18n-cli` can pre-compute their typings without executing them.
 *
 * Run with `node scripts/generate-fixtures.mjs` (or `vp run generate`).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', 'src');

const header = `import { create } from '@bemedev/i18n';\n`;

/**
 * Builds the small, hand-shaped machine (~100 translations).
 */
const complexSource = () => {
  const sections = [
    'overview',
    'analytics',
    'billing',
    'team',
    'security',
    'integrations',
    'notifications',
    'support',
    'audit',
    'exports',
  ];

  const sectionLines = sections.map((name, index) => {
    const label = name[0].toUpperCase() + name.slice(1);
    const lines = [
      `      ${name}: {`,
      `        title: '${label}',`,
      `        subtitle: dt('Welcome to ${label}, {name}!'),`,
      `        primary: dt('{value:number} records'),`,
      `        secondary: dt('{value:number} events'),`,
      `        status: 'Active',`,
      `        updated: dt('Updated {date:date}'),`,
      `        action: 'Open ${name}',`,
    ];

    if (index === 2) {
      lines.push(
        `        total: dt('{total:plural}', {`,
        `          plural: { total: { one: '1 invoice', other: '{?} invoices' } },`,
        `        }),`,
      );
    } else {
      lines.push(`        empty: 'No ${name} data',`);
    }

    lines.push(`      },`);
    return lines.join('\n');
  });

  return [
    header,
    `export const complexMachine = create(`,
    `  'complex',`,
    `  dt => ({`,
    `    meta: {`,
    `      localee: 'en',`,
    `      appName: 'Complex App',`,
    `      version: '1.0.0',`,
    `      build: dt('Build {build:number}'),`,
    `    },`,
    `    navigation: {`,
    `      home: 'Home',`,
    `      profile: 'Profile',`,
    `      settings: 'Settings',`,
    `      help: 'Help',`,
    `      logout: 'Log out',`,
    `      search: dt('Search {query}'),`,
    `      reports: 'Reports',`,
    `      account: 'Account',`,
    `    },`,
    `    sections: {`,
    sectionLines.join('\n'),
    `    },`,
    `    inbox: [`,
    `      dt('No new messages'),`,
    `      dt('One new message'),`,
    `      dt('{count:number} new messages'),`,
    `      dt('Message from {sender}'),`,
    `      'Archived',`,
    `      dt('Last sync {date:date}'),`,
    `    ],`,
    `    errors: {`,
    `      denied: dt('Access denied for {role:enum}', {`,
    `        enum: { role: { admin: 'administrator', member: 'member' } },`,
    `      }),`,
    `      failed: 'Something went wrong',`,
    `      timeout: dt('Timeout after {seconds:number}s'),`,
    `      offline: 'You are offline',`,
    `    },`,
    `  }),`,
    `  'en',`,
    `)`,
    `  .provideTranslation('fr-FR', dt => ({`,
    `    meta: {`,
    `      localee: 'fr-FR',`,
    `      appName: 'Application complexe',`,
    `      version: '1.0.0',`,
    `      build: dt('Build {build:number}'),`,
    `    },`,
    `    navigation: {`,
    `      home: 'Accueil',`,
    `      profile: 'Profil',`,
    `      settings: 'Parametres',`,
    `      help: 'Aide',`,
    `      logout: 'Deconnexion',`,
    `      search: dt('Rechercher {query}'),`,
    `      reports: 'Rapports',`,
    `      account: 'Compte',`,
    `    },`,
    `    inbox: [`,
    `      dt('Aucun nouveau message'),`,
    `      dt('Un nouveau message'),`,
    `      dt('{count:number} nouveaux messages'),`,
    `    ],`,
    `    errors: {`,
    `      denied: dt('Acces refuse pour {role:enum}', {`,
    `        enum: { role: { admin: 'administrateur', member: 'membre' } },`,
    `      }),`,
    `      failed: 'Une erreur est survenue',`,
    `      timeout: dt('Delai depasse apres {seconds:number}s'),`,
    `      offline: 'Vous etes hors ligne',`,
    `    },`,
    `  }))`,
    `  .provideTranslation('es-ES', dt => ({`,
    `    meta: {`,
    `      localee: 'es-ES',`,
    `      appName: 'App compleja',`,
    `      version: '1.0.0',`,
    `      build: dt('Build {build:number}'),`,
    `    },`,
    `    errors: {`,
    `      denied: dt('Acceso denegado para {role:enum}', {`,
    `        enum: { role: { admin: 'administrador', member: 'miembro' } },`,
    `      }),`,
    `      failed: 'Algo salio mal',`,
    `      timeout: dt('Tiempo agotado tras {seconds:number}s'),`,
    `      offline: 'Sin conexion',`,
    `    },`,
    `  }));`,
    ``,
    `export const { translate, translateWithLocale } = complexMachine;`,
    ``,
  ].join('\n');
};

/**
 * Builds a catalog machine (~1000 translations) with arrays of groups, items
 * and tag arrays.
 */
const catalogSource = () => {
  const groups = 24;
  const itemsPerGroup = 8;

  const groupLines = Array.from({ length: groups }, (_, group) => {
    const itemLines = Array.from({ length: itemsPerGroup }, (_, item) => {
      return [
        `          {`,
        `            name: dt('Item ${group}-${item}'),`,
        `            description: 'Description ${group}-${item}',`,
        `            price: dt('{price:number} EUR'),`,
        `            tags: ['group-${group}', 'item-${item}'],`,
        `          },`,
      ].join('\n');
    });

    return [
      `      {`,
      `        title: 'Group ${group}',`,
      `        code: dt('Code {code:number}'),`,
      `        items: [`,
      itemLines.join('\n'),
      `        ],`,
      `      },`,
    ].join('\n');
  });

  return [
    header,
    `export const catalogMachine = create(`,
    `  'catalog',`,
    `  dt => ({`,
    `    meta: {`,
    `      localee: 'en',`,
    `      title: 'Catalog',`,
    `      updated: dt('Updated {date:date}'),`,
    `    },`,
    `    groups: [`,
    groupLines.join('\n'),
    `    ],`,
    `  }),`,
    `  'en',`,
    `)`,
    `  .provideTranslation('fr-FR', dt => ({`,
    `    meta: {`,
    `      localee: 'fr-FR',`,
    `      title: 'Catalogue',`,
    `      updated: dt('Mis a jour {date:date}'),`,
    `    },`,
    `  }));`,
    ``,
    `export const { translate, translateWithLocale } = catalogMachine;`,
    ``,
  ].join('\n');
};

/**
 * Builds an atlas machine (~1000 translations) with four levels of nested
 * arrays: regions -> zones -> metrics -> history.
 */
const atlasSource = () => {
  const regions = 10;
  const zonesPerRegion = 5;
  const metricsPerZone = 4;
  const historyLength = 2;

  const regionLines = Array.from({ length: regions }, (_, region) => {
    const zoneLines = Array.from({ length: zonesPerRegion }, (_, zone) => {
      const metricLines = Array.from({ length: metricsPerZone }, (_, metric) => {
        const history = Array.from(
          { length: historyLength },
          (_, index) => `'h-${region}-${zone}-${metric}-${index}'`,
        ).join(', ');

        return [
          `            {`,
          `              label: 'Metric ${region}-${zone}-${metric}',`,
          `              value: dt('{value:number}'),`,
          `              unit: 'ms',`,
          `              history: [${history}],`,
          `            },`,
        ].join('\n');
      });

      return [
        `        {`,
        `          title: 'Zone ${region}-${zone}',`,
        `          metrics: [`,
        metricLines.join('\n'),
        `          ],`,
        `        },`,
      ].join('\n');
    });

    return [
      `      {`,
      `        name: 'Region ${region}',`,
      `        code: dt('Code {code:number}'),`,
      `        stats: {`,
      `          population: dt('{count:number} people'),`,
      `          area: dt('{size:number} km2'),`,
      `          active: 'Yes',`,
      `        },`,
      `        zones: [`,
      zoneLines.join('\n'),
      `        ],`,
      `      },`,
    ].join('\n');
  });

  return [
    header,
    `export const atlasMachine = create(`,
    `  'atlas',`,
    `  dt => ({`,
    `    meta: {`,
    `      localee: 'en',`,
    `      appName: 'Atlas',`,
    `      version: '2.0.0',`,
    `    },`,
    `    regions: [`,
    regionLines.join('\n'),
    `    ],`,
    `  }),`,
    `  'en',`,
    `)`,
    `  .provideTranslation('fr-FR', () => ({`,
    `    meta: {`,
    `      localee: 'fr-FR',`,
    `      appName: 'Atlas FR',`,
    `      version: '2.0.0',`,
    `    },`,
    `  }));`,
    ``,
    `export const { translate, translateWithLocale } = atlasMachine;`,
    ``,
  ].join('\n');
};

await mkdir(src, { recursive: true });
await writeFile(join(src, 'complex.i18n.ts'), complexSource(), 'utf-8');
await writeFile(join(src, 'catalog.i18n.ts'), catalogSource(), 'utf-8');
await writeFile(join(src, 'atlas.i18n.ts'), atlasSource(), 'utf-8');

console.log('[complex-tests] Fixtures written.');
