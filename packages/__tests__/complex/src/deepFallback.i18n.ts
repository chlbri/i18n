import { create } from '@bemedev/i18n';

export const deepFallbackMachine = create(
  'deepFallback',
  dt => ({
    organization: {
      name: 'Acme Global',
      summary: dt('{count:plural}', {
        plural: { count: { one: '1 division', other: '{?} divisions' } },
      }),
      divisions: [
        {
          title: 'Engineering',
          lead: { name: 'Alice', greeting: dt('Hello {who}!') },
          departments: [
            {
              name: 'Platform',
              budget: dt('{amount:number} USD'),
              teams: [
                {
                  label: 'Core',
                  headcount: 12,
                  remote: true,
                  status: dt('Status: {state:enum}', {
                    enum: { state: { active: 'Active', paused: 'Paused' } },
                  }),
                  members: [
                    {
                      role: 'Staff Engineer',
                      bio: 'Member {alias}',
                      level: 4,
                      certified: true,
                      skills: ['TypeScript', 'Rust', 'SQL'],
                    },
                    {
                      role: 'Senior Engineer',
                      bio: 'Member {alias}',
                      level: 2,
                      certified: false,
                      skills: ['Go', 'Docker'],
                    },
                  ],
                },
                {
                  label: 'Infra',
                  headcount: 5,
                  remote: false,
                  status: dt('Status: {state:enum}', {
                    enum: { state: { active: 'Active', paused: 'Paused' } },
                  }),
                  members: [
                    {
                      role: 'SRE',
                      bio: 'Member {alias}',
                      level: 3,
                      certified: true,
                      skills: ['Kubernetes', 'Terraform'],
                    },
                  ],
                },
              ],
            },
            {
              name: 'Security',
              budget: dt('{amount:number} USD'),
              teams: [
                {
                  label: 'AppSec',
                  status: dt('Status: {state:enum}', {
                    enum: { state: { active: 'Active', paused: 'Paused' } },
                  }),
                  members: [
                    {
                      role: 'Analyst',
                      bio: 'Member {alias}',
                      skills: ['Auditing', 'Threat Modeling'],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          title: 'Operations',
          lead: { name: 'Bob', greeting: dt('Welcome {who}!') },
          departments: [
            {
              name: 'Logistics',
              budget: dt('{amount:number} USD'),
              teams: [
                {
                  label: 'Supply',
                  status: dt('Status: {state:enum}', {
                    enum: { state: { active: 'Active', paused: 'Paused' } },
                  }),
                  members: [
                    {
                      role: 'Coordinator',
                      bio: 'Member {alias}',
                      skills: ['Planning', 'Routing'],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  }),
  'en',
)
  .provideTranslation('fr', dt => ({
    organization: {
      name: 'Acme Monde',
      divisions: [
        {
          title: 'Ingénierie',
          lead: { greeting: dt('Bonjour {who} !') },
          departments: [
            {
              name: 'Plateforme',
              teams: [
                {
                  label: 'Noyau',
                  headcount: 15,
                  remote: false,
                  status: dt('Statut : {state:enum}', {
                    enum: { state: { active: 'Actif', paused: 'En pause' } },
                  }),
                  members: [
                    {
                      role: 'Ingénieur Staff',
                      level: 5,
                      certified: false,
                      skills: [undefined, 'Rust FR'],
                    },
                    { certified: true },
                  ],
                },
              ],
            },
            { teams: [] },
          ],
        },
        { lead: {}, departments: [] },
      ],
    },
  }))
  .provideTranslation('fr-CA', dt => ({
    organization: {
      summary: dt('{count:plural}', {
        plural: { count: { one: '1 division (QC)', other: '{?} divisions (QC)' } },
      }),
      divisions: [
        {
          lead: { greeting: dt('Allô {who} !') },
          departments: [
            {
              budget: dt('{amount:number} $ CA'),
              teams: [
                {
                  remote: true,
                  members: [
                    {
                      bio: 'Membre {alias}',
                      certified: true,
                      skills: ['TypeScript QC'],
                    },
                    { level: 9 },
                  ],
                },
                { label: 'Infra QC' },
              ],
            },
          ],
        },
      ],
    },
  }));

export const { translate, translateWithLocale } = deepFallbackMachine;
