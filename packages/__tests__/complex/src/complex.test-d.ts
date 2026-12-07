import { atlasMachine } from './atlas.i18n';
import { catalogMachine } from './catalog.i18n';
import { complexMachine } from './complex.i18n';

test('complex machine typings come from the CLI registry', () => {
  expectTypeOf(
    complexMachine.translate('meta.appName').to('en'),
  ).toEqualTypeOf<string>();

  expectTypeOf(
    complexMachine.translate('sections.overview.title').to('en'),
  ).toEqualTypeOf<string>();

  expectTypeOf(
    complexMachine.translate('meta.build', { build: 1 }).to('en'),
  ).toEqualTypeOf<string>();

  // @ts-expect-error unknown path is rejected by the registry
  complexMachine.translate('meta.missing');

  // @ts-expect-error missing required arguments
  complexMachine.translate('meta.build');

  // @ts-expect-error wrong argument type
  complexMachine.translate('meta.build', { build: 'one' });
});

test('catalog machine typings resolve nested arrays', () => {
  expectTypeOf(
    catalogMachine.translate('groups.[0].items.[3].name').to('en'),
  ).toEqualTypeOf<string>();

  const item = catalogMachine
    .translate('groups.[0].items.[0]', {
      'groups.[0].items.[0].price': { price: 1 },
    })
    .to('en');

  expectTypeOf(item).toEqualTypeOf<{
    name: string;
    description: string;
    price: string;
    tags: string[];
  }>();

  // @ts-expect-error missing the nested price argument
  catalogMachine.translate('groups.[0].items.[0]');

  // @ts-expect-error unknown nested path
  catalogMachine.translate('groups.[0].missing');
});

test('atlas machine typings resolve four nested arrays', () => {
  expectTypeOf(
    atlasMachine
      .translate('regions.[0].zones.[1].metrics.[2].value', { value: 1 })
      .to('en'),
  ).toEqualTypeOf<string>();

  const metric = atlasMachine
    .translate('regions.[0].zones.[1].metrics.[2]', {
      'regions.[0].zones.[1].metrics.[2].value': { value: 1 },
    })
    .to('en');

  expectTypeOf(metric).toEqualTypeOf<{
    label: string;
    value: string;
    unit: string;
    history: string[];
  }>();

  // @ts-expect-error missing the metric value argument
  atlasMachine.translate('regions.[0].zones.[1].metrics.[2]');
});
