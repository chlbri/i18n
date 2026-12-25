import {
  deepFallbackMachine,
  translate,
  translateWithLocale,
} from './deepFallback.i18n';

const fullOrgArgs = {
  'organization.summary': { count: 2 },
  'organization.divisions.[0].lead.greeting': { who: 'Marie' },
  'organization.divisions.[0].departments.[0].budget': { amount: 1500 },
  'organization.divisions.[0].departments.[0].teams.[0].status': {
    state: 'active' as const,
  },
  'organization.divisions.[0].departments.[0].teams.[0].members.[0].bio': {
    alias: 'neo',
  },
  'organization.divisions.[0].departments.[0].teams.[0].members.[1].bio': {
    alias: 'trinity',
  },
  'organization.divisions.[0].departments.[0].teams.[1].status': {
    state: 'paused' as const,
  },
  'organization.divisions.[0].departments.[0].teams.[1].members.[0].bio': {
    alias: 'morpheus',
  },
  'organization.divisions.[0].departments.[1].budget': { amount: 800 },
  'organization.divisions.[0].departments.[1].teams.[0].status': {
    state: 'active' as const,
  },
  'organization.divisions.[0].departments.[1].teams.[0].members.[0].bio': {
    alias: 'oracle',
  },
  'organization.divisions.[1].lead.greeting': { who: 'Luc' },
  'organization.divisions.[1].departments.[0].budget': { amount: 600 },
  'organization.divisions.[1].departments.[0].teams.[0].status': {
    state: 'paused' as const,
  },
  'organization.divisions.[1].departments.[0].teams.[0].members.[0].bio': {
    alias: 'tank',
  },
};

describe('deep recursive fallback with CLI-generated registry', () => {
  test('#01 => falls back untranslated props across 6 levels of nested objects and arrays', () => {
    const out = translate('organization', fullOrgArgs).to('fr');

    expect(out).toEqual({
      name: 'Acme Monde',
      summary: '2 divisions',
      divisions: [
        {
          title: 'Ingénierie',
          lead: { name: 'Alice', greeting: 'Bonjour Marie !' },
          departments: [
            {
              name: 'Plateforme',
              budget: '1,500 USD',
              teams: [
                {
                  label: 'Noyau',
                  status: 'Statut : Actif',
                  members: [
                    {
                      role: 'Ingénieur Staff',
                      bio: 'Member neo',
                      skills: ['TypeScript', 'Rust FR', 'SQL'],
                    },
                    {
                      role: 'Senior Engineer',
                      bio: 'Member trinity',
                      skills: ['Go', 'Docker'],
                    },
                  ],
                },
                {
                  label: 'Infra',
                  status: 'Status: Paused',
                  members: [
                    {
                      role: 'SRE',
                      bio: 'Member morpheus',
                      skills: ['Kubernetes', 'Terraform'],
                    },
                  ],
                },
              ],
            },
            {
              name: 'Security',
              budget: '800 USD',
              teams: [
                {
                  label: 'AppSec',
                  status: 'Status: Active',
                  members: [
                    {
                      role: 'Analyst',
                      bio: 'Member oracle',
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
          lead: { name: 'Bob', greeting: 'Welcome Luc!' },
          departments: [
            {
              name: 'Logistics',
              budget: '600 USD',
              teams: [
                {
                  label: 'Supply',
                  status: 'Status: Paused',
                  members: [
                    {
                      role: 'Coordinator',
                      bio: 'Member tank',
                      skills: ['Planning', 'Routing'],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    });
  });

  test('#02 => falls back undefined holes and omitted trailing elements in deep arrays', () => {
    const skills = translate(
      'organization.divisions.[0].departments.[0].teams.[0].members.[0].skills',
    ).to('fr');

    expect(skills).toEqual(['TypeScript', 'Rust FR', 'SQL']);

    const members = translate(
      'organization.divisions.[0].departments.[0].teams.[0].members',
      {
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].bio': {
          alias: 'neo',
        },
        'organization.divisions.[0].departments.[0].teams.[0].members.[1].bio': {
          alias: 'trinity',
        },
      },
    ).to('fr');

    expect(members).toEqual([
      {
        role: 'Ingénieur Staff',
        bio: 'Member neo',
        skills: ['TypeScript', 'Rust FR', 'SQL'],
      },
      { role: 'Senior Engineer', bio: 'Member trinity', skills: ['Go', 'Docker'] },
    ]);
  });

  test('#03 => merges recursively across 3-tier locale chain (fr-CA -> fr -> en) 6 levels deep', () => {
    const out = translate('organization', fullOrgArgs).to('fr-CA');

    expect(out.name).toBe('Acme Monde');
    expect(out.summary).toBe('2 divisions (QC)');
    expect(out.divisions[0].title).toBe('Ingénierie');
    expect(out.divisions[0].lead).toEqual({
      name: 'Alice',
      greeting: 'Allô Marie !',
    });
    expect(out.divisions[0].departments[0].name).toBe('Plateforme');
    expect(out.divisions[0].departments[0].budget).toContain('$ CA');
    expect(out.divisions[0].departments[0].teams[0]).toEqual({
      label: 'Noyau',
      status: 'Statut : Actif',
      members: [
        {
          role: 'Ingénieur Staff',
          bio: 'Membre neo',
          skills: ['TypeScript QC', 'Rust FR', 'SQL'],
        },
        { role: 'Senior Engineer', bio: 'Member trinity', skills: ['Go', 'Docker'] },
      ],
    });
    expect(out.divisions[0].departments[0].teams[1]).toEqual({
      label: 'Infra QC',
      status: 'Status: Paused',
      members: [
        { role: 'SRE', bio: 'Member morpheus', skills: ['Kubernetes', 'Terraform'] },
      ],
    });
  });

  test('#04 => falls back deeply nested empty objects and empty arrays to main translation', () => {
    const division1 = translate('organization.divisions.[1]', {
      'organization.divisions.[1].lead.greeting': { who: 'Luc' },
      'organization.divisions.[1].departments.[0].budget': { amount: 600 },
      'organization.divisions.[1].departments.[0].teams.[0].status': {
        state: 'paused',
      },
      'organization.divisions.[1].departments.[0].teams.[0].members.[0].bio': {
        alias: 'tank',
      },
    }).to('fr');

    expect(division1).toEqual({
      title: 'Operations',
      lead: { name: 'Bob', greeting: 'Welcome Luc!' },
      departments: [
        {
          name: 'Logistics',
          budget: '600 USD',
          teams: [
            {
              label: 'Supply',
              status: 'Status: Paused',
              members: [
                {
                  role: 'Coordinator',
                  bio: 'Member tank',
                  skills: ['Planning', 'Routing'],
                },
              ],
            },
          ],
        },
      ],
    });

    const securityTeams = translate(
      'organization.divisions.[0].departments.[1].teams',
      {
        'organization.divisions.[0].departments.[1].teams.[0].status': {
          state: 'active',
        },
        'organization.divisions.[0].departments.[1].teams.[0].members.[0].bio': {
          alias: 'oracle',
        },
      },
    ).to('fr');

    expect(securityTeams).toEqual([
      {
        label: 'AppSec',
        status: 'Status: Active',
        members: [
          {
            role: 'Analyst',
            bio: 'Member oracle',
            skills: ['Auditing', 'Threat Modeling'],
          },
        ],
      },
    ]);
  });

  test('#05 => formats CustomMessage leaves with the locale that provided each fallback', () => {
    expect(translate('organization.summary', { count: 1 }).to('fr')).toBe(
      '1 division',
    );
    expect(translate('organization.summary', { count: 1 }).to('fr-CA')).toBe(
      '1 division (QC)',
    );
    expect(
      translate('organization.divisions.[0].departments.[0].budget', {
        amount: 1500,
      }).to('fr'),
    ).toBe('1,500 USD');
    expect(
      translate('organization.divisions.[0].departments.[0].teams.[0].status', {
        state: 'paused',
      }).to('fr-CA'),
    ).toBe('Statut : En pause');
  });

  test('#06 => translateWithLocale matches direct deep leaf resolution', () => {
    const teams = translateWithLocale('fr-CA', {
      key: 'organization.divisions.[0].departments.[0].teams',
      args: {
        'organization.divisions.[0].departments.[0].teams.[0].status': {
          state: 'active',
        },
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].bio': {
          alias: 'neo',
        },
        'organization.divisions.[0].departments.[0].teams.[0].members.[1].bio': {
          alias: 'trinity',
        },
        'organization.divisions.[0].departments.[0].teams.[1].status': {
          state: 'paused',
        },
        'organization.divisions.[0].departments.[0].teams.[1].members.[0].bio': {
          alias: 'morpheus',
        },
      },
    });

    expect(teams[0].members[0].skills[0]).toBe(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].skills.[0]',
      ).to('fr-CA'),
    );
    expect(teams[0].members[0].skills[1]).toBe(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].skills.[1]',
      ).to('fr-CA'),
    );
    expect(teams[0].members[0].skills[2]).toBe(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].skills.[2]',
      ).to('fr-CA'),
    );
    expect(deepFallbackMachine.locales).toEqual(['en', 'fr', 'fr-CA']);
  });
});
