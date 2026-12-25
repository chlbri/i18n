import { translate } from './deepFallback.i18n';

describe('#01 => deeply nested number leaf typings come from the CLI registry', () => {
  test('#01 => headcount is a number', () => {
    expectTypeOf(
      translate('organization.divisions.[0].departments.[0].teams.[0].headcount').to(
        'fr',
      ),
    ).toEqualTypeOf<number>();
  });

  test('#02 => level is a number', () => {
    expectTypeOf(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[1].level',
      ).to('fr-CA'),
    ).toEqualTypeOf<number>();
  });

  test('#03 => unknown number leaf path is rejected', () => {
    // @ts-expect-error unknown number leaf path
    translate('organization.divisions.[0].departments.[0].teams.[0].missing');
  });
});

describe('#02 => deeply nested boolean leaf typings come from the CLI registry', () => {
  test('#01 => remote is a boolean', () => {
    expectTypeOf(
      translate('organization.divisions.[0].departments.[0].teams.[0].remote').to(
        'fr',
      ),
    ).toEqualTypeOf<boolean>();
  });

  test('#02 => certified is a boolean', () => {
    expectTypeOf(
      translate(
        'organization.divisions.[0].departments.[0].teams.[0].members.[1].certified',
      ).to('fr-CA'),
    ).toEqualTypeOf<boolean>();
  });

  test('#03 => unknown boolean leaf path is rejected', () => {
    // @ts-expect-error unknown boolean leaf path
    translate('organization.divisions.[0].departments.[0].teams.[1].missing');
  });
});

describe('#03 => container typings include deeply nested number and boolean leaves', () => {
  const member = translate(
    'organization.divisions.[0].departments.[0].teams.[0].members.[1]',
    { bio: { alias: 'trinity' } },
  ).to('fr-CA');

  test('#01 => level is a number', () => {
    expectTypeOf(member.level).toEqualTypeOf<number>();
  });

  test('#02 => certified is a boolean', () => {
    expectTypeOf(member.certified).toEqualTypeOf<boolean>();
  });

  test('#03 => missing relative container arguments are rejected', () => {
    // @ts-expect-error missing relative container arguments
    translate('organization.divisions.[0].departments.[0].teams.[0].members.[1]');
  });
});

test('#04 => simple', () => {
  const value = translate('organization.name').to('en');
  expectTypeOf(value).toBeString();
});
