import { create } from '@bemedev/i18n';

export const atlasMachine = create(
  'atlas',
  dt => ({
    meta: { localee: 'en', appName: 'Atlas', version: '2.0.0' },
    regions: [
      {
        name: 'Region 0',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 0-0',
            metrics: [
              {
                label: 'Metric 0-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-0-0-0', 'h-0-0-0-1'],
              },
              {
                label: 'Metric 0-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-0-1-0', 'h-0-0-1-1'],
              },
              {
                label: 'Metric 0-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-0-2-0', 'h-0-0-2-1'],
              },
              {
                label: 'Metric 0-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-0-3-0', 'h-0-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 0-1',
            metrics: [
              {
                label: 'Metric 0-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-1-0-0', 'h-0-1-0-1'],
              },
              {
                label: 'Metric 0-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-1-1-0', 'h-0-1-1-1'],
              },
              {
                label: 'Metric 0-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-1-2-0', 'h-0-1-2-1'],
              },
              {
                label: 'Metric 0-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-1-3-0', 'h-0-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 0-2',
            metrics: [
              {
                label: 'Metric 0-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-2-0-0', 'h-0-2-0-1'],
              },
              {
                label: 'Metric 0-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-2-1-0', 'h-0-2-1-1'],
              },
              {
                label: 'Metric 0-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-2-2-0', 'h-0-2-2-1'],
              },
              {
                label: 'Metric 0-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-2-3-0', 'h-0-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 0-3',
            metrics: [
              {
                label: 'Metric 0-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-3-0-0', 'h-0-3-0-1'],
              },
              {
                label: 'Metric 0-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-3-1-0', 'h-0-3-1-1'],
              },
              {
                label: 'Metric 0-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-3-2-0', 'h-0-3-2-1'],
              },
              {
                label: 'Metric 0-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-3-3-0', 'h-0-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 0-4',
            metrics: [
              {
                label: 'Metric 0-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-4-0-0', 'h-0-4-0-1'],
              },
              {
                label: 'Metric 0-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-4-1-0', 'h-0-4-1-1'],
              },
              {
                label: 'Metric 0-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-4-2-0', 'h-0-4-2-1'],
              },
              {
                label: 'Metric 0-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-0-4-3-0', 'h-0-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 1',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 1-0',
            metrics: [
              {
                label: 'Metric 1-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-0-0-0', 'h-1-0-0-1'],
              },
              {
                label: 'Metric 1-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-0-1-0', 'h-1-0-1-1'],
              },
              {
                label: 'Metric 1-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-0-2-0', 'h-1-0-2-1'],
              },
              {
                label: 'Metric 1-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-0-3-0', 'h-1-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 1-1',
            metrics: [
              {
                label: 'Metric 1-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-1-0-0', 'h-1-1-0-1'],
              },
              {
                label: 'Metric 1-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-1-1-0', 'h-1-1-1-1'],
              },
              {
                label: 'Metric 1-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-1-2-0', 'h-1-1-2-1'],
              },
              {
                label: 'Metric 1-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-1-3-0', 'h-1-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 1-2',
            metrics: [
              {
                label: 'Metric 1-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-2-0-0', 'h-1-2-0-1'],
              },
              {
                label: 'Metric 1-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-2-1-0', 'h-1-2-1-1'],
              },
              {
                label: 'Metric 1-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-2-2-0', 'h-1-2-2-1'],
              },
              {
                label: 'Metric 1-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-2-3-0', 'h-1-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 1-3',
            metrics: [
              {
                label: 'Metric 1-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-3-0-0', 'h-1-3-0-1'],
              },
              {
                label: 'Metric 1-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-3-1-0', 'h-1-3-1-1'],
              },
              {
                label: 'Metric 1-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-3-2-0', 'h-1-3-2-1'],
              },
              {
                label: 'Metric 1-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-3-3-0', 'h-1-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 1-4',
            metrics: [
              {
                label: 'Metric 1-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-4-0-0', 'h-1-4-0-1'],
              },
              {
                label: 'Metric 1-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-4-1-0', 'h-1-4-1-1'],
              },
              {
                label: 'Metric 1-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-4-2-0', 'h-1-4-2-1'],
              },
              {
                label: 'Metric 1-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-1-4-3-0', 'h-1-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 2',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 2-0',
            metrics: [
              {
                label: 'Metric 2-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-0-0-0', 'h-2-0-0-1'],
              },
              {
                label: 'Metric 2-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-0-1-0', 'h-2-0-1-1'],
              },
              {
                label: 'Metric 2-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-0-2-0', 'h-2-0-2-1'],
              },
              {
                label: 'Metric 2-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-0-3-0', 'h-2-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 2-1',
            metrics: [
              {
                label: 'Metric 2-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-1-0-0', 'h-2-1-0-1'],
              },
              {
                label: 'Metric 2-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-1-1-0', 'h-2-1-1-1'],
              },
              {
                label: 'Metric 2-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-1-2-0', 'h-2-1-2-1'],
              },
              {
                label: 'Metric 2-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-1-3-0', 'h-2-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 2-2',
            metrics: [
              {
                label: 'Metric 2-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-2-0-0', 'h-2-2-0-1'],
              },
              {
                label: 'Metric 2-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-2-1-0', 'h-2-2-1-1'],
              },
              {
                label: 'Metric 2-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-2-2-0', 'h-2-2-2-1'],
              },
              {
                label: 'Metric 2-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-2-3-0', 'h-2-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 2-3',
            metrics: [
              {
                label: 'Metric 2-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-3-0-0', 'h-2-3-0-1'],
              },
              {
                label: 'Metric 2-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-3-1-0', 'h-2-3-1-1'],
              },
              {
                label: 'Metric 2-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-3-2-0', 'h-2-3-2-1'],
              },
              {
                label: 'Metric 2-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-3-3-0', 'h-2-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 2-4',
            metrics: [
              {
                label: 'Metric 2-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-4-0-0', 'h-2-4-0-1'],
              },
              {
                label: 'Metric 2-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-4-1-0', 'h-2-4-1-1'],
              },
              {
                label: 'Metric 2-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-4-2-0', 'h-2-4-2-1'],
              },
              {
                label: 'Metric 2-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-2-4-3-0', 'h-2-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 3',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 3-0',
            metrics: [
              {
                label: 'Metric 3-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-0-0-0', 'h-3-0-0-1'],
              },
              {
                label: 'Metric 3-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-0-1-0', 'h-3-0-1-1'],
              },
              {
                label: 'Metric 3-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-0-2-0', 'h-3-0-2-1'],
              },
              {
                label: 'Metric 3-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-0-3-0', 'h-3-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 3-1',
            metrics: [
              {
                label: 'Metric 3-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-1-0-0', 'h-3-1-0-1'],
              },
              {
                label: 'Metric 3-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-1-1-0', 'h-3-1-1-1'],
              },
              {
                label: 'Metric 3-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-1-2-0', 'h-3-1-2-1'],
              },
              {
                label: 'Metric 3-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-1-3-0', 'h-3-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 3-2',
            metrics: [
              {
                label: 'Metric 3-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-2-0-0', 'h-3-2-0-1'],
              },
              {
                label: 'Metric 3-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-2-1-0', 'h-3-2-1-1'],
              },
              {
                label: 'Metric 3-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-2-2-0', 'h-3-2-2-1'],
              },
              {
                label: 'Metric 3-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-2-3-0', 'h-3-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 3-3',
            metrics: [
              {
                label: 'Metric 3-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-3-0-0', 'h-3-3-0-1'],
              },
              {
                label: 'Metric 3-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-3-1-0', 'h-3-3-1-1'],
              },
              {
                label: 'Metric 3-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-3-2-0', 'h-3-3-2-1'],
              },
              {
                label: 'Metric 3-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-3-3-0', 'h-3-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 3-4',
            metrics: [
              {
                label: 'Metric 3-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-4-0-0', 'h-3-4-0-1'],
              },
              {
                label: 'Metric 3-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-4-1-0', 'h-3-4-1-1'],
              },
              {
                label: 'Metric 3-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-4-2-0', 'h-3-4-2-1'],
              },
              {
                label: 'Metric 3-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-3-4-3-0', 'h-3-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 4',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 4-0',
            metrics: [
              {
                label: 'Metric 4-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-0-0-0', 'h-4-0-0-1'],
              },
              {
                label: 'Metric 4-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-0-1-0', 'h-4-0-1-1'],
              },
              {
                label: 'Metric 4-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-0-2-0', 'h-4-0-2-1'],
              },
              {
                label: 'Metric 4-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-0-3-0', 'h-4-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 4-1',
            metrics: [
              {
                label: 'Metric 4-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-1-0-0', 'h-4-1-0-1'],
              },
              {
                label: 'Metric 4-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-1-1-0', 'h-4-1-1-1'],
              },
              {
                label: 'Metric 4-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-1-2-0', 'h-4-1-2-1'],
              },
              {
                label: 'Metric 4-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-1-3-0', 'h-4-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 4-2',
            metrics: [
              {
                label: 'Metric 4-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-2-0-0', 'h-4-2-0-1'],
              },
              {
                label: 'Metric 4-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-2-1-0', 'h-4-2-1-1'],
              },
              {
                label: 'Metric 4-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-2-2-0', 'h-4-2-2-1'],
              },
              {
                label: 'Metric 4-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-2-3-0', 'h-4-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 4-3',
            metrics: [
              {
                label: 'Metric 4-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-3-0-0', 'h-4-3-0-1'],
              },
              {
                label: 'Metric 4-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-3-1-0', 'h-4-3-1-1'],
              },
              {
                label: 'Metric 4-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-3-2-0', 'h-4-3-2-1'],
              },
              {
                label: 'Metric 4-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-3-3-0', 'h-4-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 4-4',
            metrics: [
              {
                label: 'Metric 4-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-4-0-0', 'h-4-4-0-1'],
              },
              {
                label: 'Metric 4-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-4-1-0', 'h-4-4-1-1'],
              },
              {
                label: 'Metric 4-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-4-2-0', 'h-4-4-2-1'],
              },
              {
                label: 'Metric 4-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-4-4-3-0', 'h-4-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 5',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 5-0',
            metrics: [
              {
                label: 'Metric 5-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-0-0-0', 'h-5-0-0-1'],
              },
              {
                label: 'Metric 5-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-0-1-0', 'h-5-0-1-1'],
              },
              {
                label: 'Metric 5-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-0-2-0', 'h-5-0-2-1'],
              },
              {
                label: 'Metric 5-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-0-3-0', 'h-5-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 5-1',
            metrics: [
              {
                label: 'Metric 5-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-1-0-0', 'h-5-1-0-1'],
              },
              {
                label: 'Metric 5-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-1-1-0', 'h-5-1-1-1'],
              },
              {
                label: 'Metric 5-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-1-2-0', 'h-5-1-2-1'],
              },
              {
                label: 'Metric 5-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-1-3-0', 'h-5-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 5-2',
            metrics: [
              {
                label: 'Metric 5-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-2-0-0', 'h-5-2-0-1'],
              },
              {
                label: 'Metric 5-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-2-1-0', 'h-5-2-1-1'],
              },
              {
                label: 'Metric 5-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-2-2-0', 'h-5-2-2-1'],
              },
              {
                label: 'Metric 5-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-2-3-0', 'h-5-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 5-3',
            metrics: [
              {
                label: 'Metric 5-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-3-0-0', 'h-5-3-0-1'],
              },
              {
                label: 'Metric 5-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-3-1-0', 'h-5-3-1-1'],
              },
              {
                label: 'Metric 5-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-3-2-0', 'h-5-3-2-1'],
              },
              {
                label: 'Metric 5-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-3-3-0', 'h-5-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 5-4',
            metrics: [
              {
                label: 'Metric 5-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-4-0-0', 'h-5-4-0-1'],
              },
              {
                label: 'Metric 5-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-4-1-0', 'h-5-4-1-1'],
              },
              {
                label: 'Metric 5-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-4-2-0', 'h-5-4-2-1'],
              },
              {
                label: 'Metric 5-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-5-4-3-0', 'h-5-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 6',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 6-0',
            metrics: [
              {
                label: 'Metric 6-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-0-0-0', 'h-6-0-0-1'],
              },
              {
                label: 'Metric 6-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-0-1-0', 'h-6-0-1-1'],
              },
              {
                label: 'Metric 6-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-0-2-0', 'h-6-0-2-1'],
              },
              {
                label: 'Metric 6-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-0-3-0', 'h-6-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 6-1',
            metrics: [
              {
                label: 'Metric 6-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-1-0-0', 'h-6-1-0-1'],
              },
              {
                label: 'Metric 6-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-1-1-0', 'h-6-1-1-1'],
              },
              {
                label: 'Metric 6-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-1-2-0', 'h-6-1-2-1'],
              },
              {
                label: 'Metric 6-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-1-3-0', 'h-6-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 6-2',
            metrics: [
              {
                label: 'Metric 6-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-2-0-0', 'h-6-2-0-1'],
              },
              {
                label: 'Metric 6-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-2-1-0', 'h-6-2-1-1'],
              },
              {
                label: 'Metric 6-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-2-2-0', 'h-6-2-2-1'],
              },
              {
                label: 'Metric 6-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-2-3-0', 'h-6-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 6-3',
            metrics: [
              {
                label: 'Metric 6-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-3-0-0', 'h-6-3-0-1'],
              },
              {
                label: 'Metric 6-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-3-1-0', 'h-6-3-1-1'],
              },
              {
                label: 'Metric 6-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-3-2-0', 'h-6-3-2-1'],
              },
              {
                label: 'Metric 6-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-3-3-0', 'h-6-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 6-4',
            metrics: [
              {
                label: 'Metric 6-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-4-0-0', 'h-6-4-0-1'],
              },
              {
                label: 'Metric 6-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-4-1-0', 'h-6-4-1-1'],
              },
              {
                label: 'Metric 6-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-4-2-0', 'h-6-4-2-1'],
              },
              {
                label: 'Metric 6-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-6-4-3-0', 'h-6-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 7',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 7-0',
            metrics: [
              {
                label: 'Metric 7-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-0-0-0', 'h-7-0-0-1'],
              },
              {
                label: 'Metric 7-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-0-1-0', 'h-7-0-1-1'],
              },
              {
                label: 'Metric 7-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-0-2-0', 'h-7-0-2-1'],
              },
              {
                label: 'Metric 7-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-0-3-0', 'h-7-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 7-1',
            metrics: [
              {
                label: 'Metric 7-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-1-0-0', 'h-7-1-0-1'],
              },
              {
                label: 'Metric 7-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-1-1-0', 'h-7-1-1-1'],
              },
              {
                label: 'Metric 7-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-1-2-0', 'h-7-1-2-1'],
              },
              {
                label: 'Metric 7-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-1-3-0', 'h-7-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 7-2',
            metrics: [
              {
                label: 'Metric 7-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-2-0-0', 'h-7-2-0-1'],
              },
              {
                label: 'Metric 7-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-2-1-0', 'h-7-2-1-1'],
              },
              {
                label: 'Metric 7-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-2-2-0', 'h-7-2-2-1'],
              },
              {
                label: 'Metric 7-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-2-3-0', 'h-7-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 7-3',
            metrics: [
              {
                label: 'Metric 7-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-3-0-0', 'h-7-3-0-1'],
              },
              {
                label: 'Metric 7-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-3-1-0', 'h-7-3-1-1'],
              },
              {
                label: 'Metric 7-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-3-2-0', 'h-7-3-2-1'],
              },
              {
                label: 'Metric 7-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-3-3-0', 'h-7-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 7-4',
            metrics: [
              {
                label: 'Metric 7-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-4-0-0', 'h-7-4-0-1'],
              },
              {
                label: 'Metric 7-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-4-1-0', 'h-7-4-1-1'],
              },
              {
                label: 'Metric 7-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-4-2-0', 'h-7-4-2-1'],
              },
              {
                label: 'Metric 7-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-7-4-3-0', 'h-7-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 8',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 8-0',
            metrics: [
              {
                label: 'Metric 8-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-0-0-0', 'h-8-0-0-1'],
              },
              {
                label: 'Metric 8-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-0-1-0', 'h-8-0-1-1'],
              },
              {
                label: 'Metric 8-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-0-2-0', 'h-8-0-2-1'],
              },
              {
                label: 'Metric 8-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-0-3-0', 'h-8-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 8-1',
            metrics: [
              {
                label: 'Metric 8-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-1-0-0', 'h-8-1-0-1'],
              },
              {
                label: 'Metric 8-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-1-1-0', 'h-8-1-1-1'],
              },
              {
                label: 'Metric 8-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-1-2-0', 'h-8-1-2-1'],
              },
              {
                label: 'Metric 8-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-1-3-0', 'h-8-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 8-2',
            metrics: [
              {
                label: 'Metric 8-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-2-0-0', 'h-8-2-0-1'],
              },
              {
                label: 'Metric 8-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-2-1-0', 'h-8-2-1-1'],
              },
              {
                label: 'Metric 8-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-2-2-0', 'h-8-2-2-1'],
              },
              {
                label: 'Metric 8-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-2-3-0', 'h-8-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 8-3',
            metrics: [
              {
                label: 'Metric 8-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-3-0-0', 'h-8-3-0-1'],
              },
              {
                label: 'Metric 8-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-3-1-0', 'h-8-3-1-1'],
              },
              {
                label: 'Metric 8-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-3-2-0', 'h-8-3-2-1'],
              },
              {
                label: 'Metric 8-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-3-3-0', 'h-8-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 8-4',
            metrics: [
              {
                label: 'Metric 8-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-4-0-0', 'h-8-4-0-1'],
              },
              {
                label: 'Metric 8-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-4-1-0', 'h-8-4-1-1'],
              },
              {
                label: 'Metric 8-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-4-2-0', 'h-8-4-2-1'],
              },
              {
                label: 'Metric 8-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-8-4-3-0', 'h-8-4-3-1'],
              },
            ],
          },
        ],
      },
      {
        name: 'Region 9',
        code: dt('Code {code:number}'),
        stats: {
          population: dt('{count:number} people'),
          area: dt('{size:number} km2'),
          active: 'Yes',
        },
        zones: [
          {
            title: 'Zone 9-0',
            metrics: [
              {
                label: 'Metric 9-0-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-0-0-0', 'h-9-0-0-1'],
              },
              {
                label: 'Metric 9-0-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-0-1-0', 'h-9-0-1-1'],
              },
              {
                label: 'Metric 9-0-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-0-2-0', 'h-9-0-2-1'],
              },
              {
                label: 'Metric 9-0-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-0-3-0', 'h-9-0-3-1'],
              },
            ],
          },
          {
            title: 'Zone 9-1',
            metrics: [
              {
                label: 'Metric 9-1-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-1-0-0', 'h-9-1-0-1'],
              },
              {
                label: 'Metric 9-1-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-1-1-0', 'h-9-1-1-1'],
              },
              {
                label: 'Metric 9-1-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-1-2-0', 'h-9-1-2-1'],
              },
              {
                label: 'Metric 9-1-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-1-3-0', 'h-9-1-3-1'],
              },
            ],
          },
          {
            title: 'Zone 9-2',
            metrics: [
              {
                label: 'Metric 9-2-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-2-0-0', 'h-9-2-0-1'],
              },
              {
                label: 'Metric 9-2-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-2-1-0', 'h-9-2-1-1'],
              },
              {
                label: 'Metric 9-2-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-2-2-0', 'h-9-2-2-1'],
              },
              {
                label: 'Metric 9-2-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-2-3-0', 'h-9-2-3-1'],
              },
            ],
          },
          {
            title: 'Zone 9-3',
            metrics: [
              {
                label: 'Metric 9-3-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-3-0-0', 'h-9-3-0-1'],
              },
              {
                label: 'Metric 9-3-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-3-1-0', 'h-9-3-1-1'],
              },
              {
                label: 'Metric 9-3-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-3-2-0', 'h-9-3-2-1'],
              },
              {
                label: 'Metric 9-3-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-3-3-0', 'h-9-3-3-1'],
              },
            ],
          },
          {
            title: 'Zone 9-4',
            metrics: [
              {
                label: 'Metric 9-4-0',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-4-0-0', 'h-9-4-0-1'],
              },
              {
                label: 'Metric 9-4-1',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-4-1-0', 'h-9-4-1-1'],
              },
              {
                label: 'Metric 9-4-2',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-4-2-0', 'h-9-4-2-1'],
              },
              {
                label: 'Metric 9-4-3',
                value: dt('{value:number}'),
                unit: 'ms',
                history: ['h-9-4-3-0', 'h-9-4-3-1'],
              },
            ],
          },
        ],
      },
    ],
  }),
  'en',
).provideTranslation('fr-FR', () => ({
  meta: { localee: 'fr-FR', appName: 'Atlas FR', version: '2.0.0' },
}));

export const { translate, translateWithLocale } = atlasMachine;
