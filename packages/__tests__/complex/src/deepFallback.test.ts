import {
  deepFallbackMachine,
  translate,
  translateWithLocale,
} from './deepFallback.i18n';

const fullOrgArgs = {
  summary: { count: 2 },
  'divisions.[0].lead.greeting': { who: 'Marie' },
  'divisions.[0].departments.[0].budget': { amount: 1500 },
  'divisions.[0].departments.[0].teams.[0].status': { state: 'active' as const },
  'divisions.[0].departments.[0].teams.[0].members.[0].bio': { alias: 'neo' },
  'divisions.[0].departments.[0].teams.[0].members.[1].bio': { alias: 'trinity' },
  'divisions.[0].departments.[0].teams.[1].status': { state: 'paused' as const },
  'divisions.[0].departments.[0].teams.[1].members.[0].bio': { alias: 'morpheus' },
  'divisions.[0].departments.[1].budget': { amount: 800 },
  'divisions.[0].departments.[1].teams.[0].status': { state: 'active' as const },
  'divisions.[0].departments.[1].teams.[0].members.[0].bio': { alias: 'oracle' },
  'divisions.[1].lead.greeting': { who: 'Luc' },
  'divisions.[1].departments.[0].budget': { amount: 600 },
  'divisions.[1].departments.[0].teams.[0].status': { state: 'paused' as const },
  'divisions.[1].departments.[0].teams.[0].members.[0].bio': { alias: 'tank' },
};

describe('deep recursive fallback with CLI-generated registry', () => {
  const frCaOut = translate('organization', fullOrgArgs).to('fr-CA');
  const teams = translateWithLocale('fr-CA', {
    key: 'organization.divisions.[0].departments.[0].teams',
    args: {
      '[0].status': { state: 'active' },
      '[0].members.[0].bio': { alias: 'neo' },
      '[0].members.[1].bio': { alias: 'trinity' },
      '[1].status': { state: 'paused' },
      '[1].members.[0].bio': { alias: 'morpheus' },
    },
  });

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
                  headcount: 15,
                  remote: false,
                  status: 'Statut : Actif',
                  members: [
                    {
                      role: 'Ingénieur Staff',
                      bio: 'Member neo',
                      level: 5,
                      certified: false,
                      skills: ['TypeScript', 'Rust FR', 'SQL'],
                    },
                    {
                      role: 'Senior Engineer',
                      bio: 'Member trinity',
                      level: 2,
                      certified: true,
                      skills: ['Go', 'Docker'],
                    },
                  ],
                },
                {
                  label: 'Infra',
                  headcount: 5,
                  remote: false,
                  status: 'Status: Paused',
                  members: [
                    {
                      role: 'SRE',
                      bio: 'Member morpheus',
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
  });

  test('#03 => falls back omitted trailing elements in deep arrays', () => {
    const members = translate(
      'organization.divisions.[0].departments.[0].teams.[0].members',
      { '[0].bio': { alias: 'neo' }, '[1].bio': { alias: 'trinity' } },
    ).to('fr');

    expect(members).toEqual([
      {
        role: 'Ingénieur Staff',
        bio: 'Member neo',
        level: 5,
        certified: false,
        skills: ['TypeScript', 'Rust FR', 'SQL'],
      },
      {
        role: 'Senior Engineer',
        bio: 'Member trinity',
        level: 2,
        certified: true,
        skills: ['Go', 'Docker'],
      },
    ]);
  });

  test('#04 => merges the organization name across the locale chain', () => {
    expect(frCaOut.name).toBe('Acme Monde');
  });

  test('#05 => merges the organization summary across the locale chain', () => {
    expect(frCaOut.summary).toBe('2 divisions (QC)');
  });

  test('#06 => merges the first division title across the locale chain', () => {
    expect(frCaOut.divisions[0].title).toBe('Ingénierie');
  });

  test('#07 => merges the first division lead across the locale chain', () => {
    expect(frCaOut.divisions[0].lead).toEqual({
      name: 'Alice',
      greeting: 'Allô Marie !',
    });
  });

  test('#08 => merges the first department name across the locale chain', () => {
    expect(frCaOut.divisions[0].departments[0].name).toBe('Plateforme');
  });

  test('#09 => merges the first department budget across the locale chain', () => {
    expect(frCaOut.divisions[0].departments[0].budget).toContain('$ CA');
  });

  test('#10 => merges the first team across the locale chain', () => {
    expect(frCaOut.divisions[0].departments[0].teams[0]).toEqual({
      label: 'Noyau',
      headcount: 15,
      remote: true,
      status: 'Statut : Actif',
      members: [
        {
          role: 'Ingénieur Staff',
          bio: 'Membre neo',
          level: 5,
          certified: true,
          skills: ['TypeScript QC', 'Rust FR', 'SQL'],
        },
        {
          role: 'Senior Engineer',
          bio: 'Member trinity',
          level: 9,
          certified: true,
          skills: ['Go', 'Docker'],
        },
      ],
    });
  });

  test('#11 => merges the second team across the locale chain', () => {
    expect(frCaOut.divisions[0].departments[0].teams[1]).toEqual({
      label: 'Infra QC',
      headcount: 5,
      remote: false,
      status: 'Status: Paused',
      members: [
        {
          role: 'SRE',
          bio: 'Member morpheus',
          level: 3,
          certified: true,
          skills: ['Kubernetes', 'Terraform'],
        },
      ],
    });
  });

  test('#12 => falls back deeply nested empty objects and empty arrays to main translation', () => {
    const division1 = translate('organization.divisions.[1]', {
      'lead.greeting': { who: 'Luc' },
      'departments.[0].budget': { amount: 600 },
      'departments.[0].teams.[0].status': { state: 'paused' },
      'departments.[0].teams.[0].members.[0].bio': { alias: 'tank' },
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
  });

  test('#13 => falls back deeply nested empty arrays to main translation', () => {
    const securityTeams = translate(
      'organization.divisions.[0].departments.[1].teams',
      {
        '[0].status': { state: 'active' },
        '[0].members.[0].bio': { alias: 'oracle' },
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

  test('#14 => formats CustomMessage leaves for the fr summary', () => {
    expect(translate('organization.summary', { count: 1 }).to('fr')).toBe(
      '1 division',
    );
  });

  test('#15 => formats CustomMessage leaves for the fr-CA summary', () => {
    expect(translate('organization.summary', { count: 1 }).to('fr-CA')).toBe(
      '1 division (QC)',
    );
  });

  test('#16 => formats CustomMessage leaves for the fr budget', () => {
    expect(
      translate('organization.divisions.[0].departments.[0].budget', {
        amount: 1500,
      }).to('fr'),
    ).toBe('1,500 USD');
  });

  test('#17 => formats CustomMessage leaves for the fr-CA status', () => {
    expect(
      translate('organization.divisions.[0].departments.[0].teams.[0].status', {
        state: 'paused',
      }).to('fr-CA'),
    ).toBe('Statut : En pause');
  });

  test('#18 => translateWithLocale matches direct deep leaf resolution for skills[0]', () => {
    expect(teams[0].members[0].skills[0]).toBe(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].skills.[0]',
      ).to('fr-CA'),
    );
  });

  test('#19 => translateWithLocale matches direct deep leaf resolution for skills[1]', () => {
    expect(teams[0].members[0].skills[1]).toBe(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].skills.[1]',
      ).to('fr-CA'),
    );
  });

  test('#20 => translateWithLocale matches direct deep leaf resolution for skills[2]', () => {
    expect(teams[0].members[0].skills[2]).toBe(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].skills.[2]',
      ).to('fr-CA'),
    );
  });

  test('#21 => deepFallbackMachine.locales are en, fr and fr-CA', () => {
    expect(deepFallbackMachine.locales).toEqual(['en', 'fr', 'fr-CA']);
  });

  test('#22 => translates a deeply nested number leaf for the locale', () =>
    expect(
      translate('organization.divisions.[0].departments.[0].teams.[0].headcount').to(
        'fr',
      ),
    ).toBe(15));

  test('#23 => falls back a deeply nested number leaf to the master locale', () =>
    expect(
      translate('organization.divisions.[0].departments.[0].teams.[0].headcount').to(
        'en',
      ),
    ).toBe(12));

  test('#24 => merges a deeply nested number leaf from the locale chain', () =>
    expect(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[0].level',
      ).to('fr-CA'),
    ).toBe(5));

  test('#25 => overrides a deeply nested number leaf in a child locale', () =>
    expect(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[1].level',
      ).to('fr-CA'),
    ).toBe(9));

  test('#26 => translates a deeply nested boolean leaf for the locale', () =>
    expect(
      translate('organization.divisions.[0].departments.[0].teams.[0].remote').to(
        'fr',
      ),
    ).toBe(false));

  test('#27 => overrides a deeply nested boolean leaf in a child locale', () =>
    expect(
      translate('organization.divisions.[0].departments.[0].teams.[0].remote').to(
        'fr-CA',
      ),
    ).toBe(true));

  test('#28 => merges a deeply nested boolean leaf from the locale chain', () =>
    expect(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[1].certified',
      ).to('fr-CA'),
    ).toBe(true));

  test('#29 => falls back a deeply nested boolean leaf to the master locale', () =>
    expect(
      translate('organization.divisions.[0].departments.[0].teams.[1].remote').to(
        'fr',
      ),
    ).toBe(false));

  test('#30 => translates a deep container including number and boolean leaves', () =>
    expect(
      translate('organization.divisions.[0].departments.[0].teams.[0].members.[0]', {
        bio: { alias: 'neo' },
      }).to('fr'),
    ).toEqual({
      role: 'Ingénieur Staff',
      bio: 'Member neo',
      level: 5,
      certified: false,
      skills: ['TypeScript', 'Rust FR', 'SQL'],
    }));
});
