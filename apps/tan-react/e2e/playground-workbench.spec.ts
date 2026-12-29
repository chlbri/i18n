import { expect, test } from '@playwright/test';

import {
  CURSOR_ACTIONS,
  SHOW_CURSOR,
  SLOW_MO,
  VIDEO,
  fillSource,
  openPlayground,
  outputPanel,
  pageShot,
  selectPart,
  shot,
  sliceIntoThreeParts,
  toggleMode,
  typeInto,
  workbench,
} from './helpers';

test.use({ reuseContext: true, video: 'off', launchOptions: { slowMo: SLOW_MO } });

test.beforeEach(async ({ page }, testInfo) => {
  await page.screencast.start({ path: testInfo.outputPath('video.webm'), ...VIDEO });
  if (SHOW_CURSOR) await page.screencast.showActions(CURSOR_ACTIONS);
});

test.afterEach(async ({ page }, testInfo) => {
  await page.screencast.stop();
  if (SHOW_CURSOR) await page.screencast.hideActions();
  await testInfo.attach('video', {
    path: testInfo.outputPath('video.webm'),
    contentType: 'video/webm',
  });
});

test.describe('PlaygroundWorkbench', () => {
  test('01 - edit mode, base language dropdown and empty mode states', async ({
    page,
  }) => {
    await openPlayground(page);
    const editor = workbench(page);

    await pageShot(page, '00-playground-page.png');

    await expect(page.getByLabel('Source text')).toHaveValue('');
    await expect(page.getByLabel('Source text')).toHaveAttribute(
      'placeholder',
      'Write or paste your text here… then use Slice, Select, or Translate above.',
    );
    await expect(editor).toContainText('Edit');
    await expect(
      editor.getByRole('button', { name: 'Slice', exact: true }),
    ).toHaveAttribute('aria-pressed', 'false');
    await expect(
      editor.getByRole('button', { name: 'Select', exact: true }),
    ).toHaveAttribute('aria-pressed', 'false');
    await expect(
      editor.getByRole('button', { name: 'Translate', exact: true }),
    ).toHaveAttribute('aria-pressed', 'false');
    await expect(editor.getByRole('button', { name: /Rewind/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expect(editor.getByRole('button', { name: /Forward/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expect(
      editor.getByRole('button', { name: 'Output', exact: true }),
    ).toHaveCount(0);

    await shot(page, '01-empty-edit-state.png');

    const baseLang = editor.getByRole('button', { name: 'Starting language' });
    await baseLang.click();
    await expect(baseLang).toHaveAttribute('aria-expanded', 'true');
    const listbox = page.getByRole('listbox', { name: 'Starting language' });
    await expect(listbox).toBeVisible();
    await expect(listbox.getByRole('option')).toHaveCount(9);
    await expect(
      listbox.getByRole('option', { name: 'en', exact: true }),
    ).toHaveAttribute('aria-selected', 'true');

    await shot(page, '02-base-language-dropdown.png');

    await page.keyboard.press('Escape');
    await expect(listbox).toHaveCount(0);
    await expect(baseLang).toHaveAttribute('aria-expanded', 'false');

    await baseLang.click();
    await expect(listbox).toBeVisible();
    await page.getByRole('heading', { level: 1 }).click();
    await expect(listbox).toHaveCount(0);

    await baseLang.click();
    await page.getByRole('option', { name: 'fr-FR', exact: true }).click();
    await expect(baseLang).toContainText('fr-FR');
    await expect(baseLang).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByText('account (fr-FR).json')).toBeVisible();

    await shot(page, '03-base-language-fr-FR.png');

    await toggleMode(page, 'Slice');
    await expect(
      editor.getByRole('button', { name: 'Slice', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      editor.getByText(
        'Type some text first, then toggle Slice to divide it on spaces.',
      ),
    ).toBeVisible();
    await shot(page, '04-empty-slice-hint.png');

    await toggleMode(page, 'Select');
    await expect(
      editor.getByRole('button', { name: 'Select', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      editor.getByText(
        'Type some text first, then toggle Select to pick a part and configure options.',
      ),
    ).toBeVisible();
    await shot(page, '05-empty-select-hint.png');

    await toggleMode(page, 'Translate');
    await expect(
      editor.getByRole('button', { name: 'Translate', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      editor.getByText(
        'Type your text first before translating parts into other languages.',
      ),
    ).toBeVisible();
    await shot(page, '06-empty-translate-hint.png');

    await toggleMode(page, 'Translate');
    await expect(editor).toContainText('Edit');
  });

  test('02 - typing text reveals live output, generated code and copy', async ({
    page,
  }) => {
    await openPlayground(page);
    const editor = workbench(page);

    await fillSource(page, 'Hello Tanjiro');

    const output = outputPanel(page);
    await expect(output).toBeVisible();
    await expect(output).toContainText(/live @bemedev\/i18n result/i);
    await expect(output).toContainText('Hello Tanjiro');
    await expect(
      editor.getByRole('button', { name: 'Output', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      editor.getByRole('button', { name: 'create()', exact: true }),
    ).toHaveAttribute('aria-pressed', 'false');
    await shot(page, '07-live-output.png');

    await editor.getByRole('button', { name: 'create()', exact: true }).click();
    const codeRegion = output.getByRole('region', { name: 'custom.i18n.ts' });
    await expect(codeRegion).toBeVisible();
    await expect(codeRegion).toContainText(
      "import { create } from '@bemedev/i18n';",
    );
    await expect(codeRegion).toContainText('part_1: "Hello Tanjiro",');
    await expect(codeRegion).toContainText("custom.translate('part_1').to('en');");
    await shot(page, '08-code-output.png');

    const codeBlock = codeRegion.locator('..');
    await codeBlock.getByRole('button', { name: 'Copy', exact: true }).click();
    await expect(
      codeBlock.getByRole('button', { name: 'Copied', exact: true }),
    ).toBeVisible();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toContain("import { create } from '@bemedev/i18n';");
    expect(clipboard).toContain('part_1: "Hello Tanjiro"');
    await shot(page, '09-code-copied.png');

    const baseLang = editor.getByRole('button', { name: 'Starting language' });
    await baseLang.click();
    await page.getByRole('option', { name: 'fr-FR', exact: true }).click();
    await expect(codeRegion).toContainText(
      "custom.translate('part_1').to('fr-FR');",
    );
    await expect(codeRegion).toContainText("'fr-FR'");

    await editor.getByRole('button', { name: 'Output', exact: true }).click();
    await expect(output).toContainText('Hello Tanjiro');

    await fillSource(page, '');
    await expect(
      page.getByRole('heading', { name: /live @bemedev\/i18n result/i }),
    ).toHaveCount(0);
  });

  test('03 - slice text into parts and merge them back', async ({ page }) => {
    await openPlayground(page);
    const editor = workbench(page);

    await fillSource(page, 'Hello Tanjiro You have 3 Total 149.95');
    await toggleMode(page, 'Slice');

    const slices = page.getByRole('button', { name: /^Slice .* at space$/ });
    await expect(slices).toHaveCount(6);
    await slices.nth(1).hover();
    await shot(page, '10-slice-mode-spaces.png');

    await slices.nth(1).click();
    await expect(page.getByRole('status')).toContainText('Sliced new part "part_2"');
    await expect(editor).toContainText('2 parts');
    await expect(slices).toHaveCount(5);

    await slices.nth(3).click();
    await expect(page.getByRole('status')).toContainText('Sliced new part "part_3"');
    await expect(editor).toContainText('3 parts');
    await shot(page, '11-three-sliced-parts.png');

    await page.getByRole('button', { name: 'Merge cut before part_3' }).click();
    await expect(page.getByRole('status')).toContainText(
      'Merged back into "part_2"',
    );
    await expect(editor).toContainText('2 parts');
    await expect(
      page.getByRole('button', { name: 'Merge cut before part_3' }),
    ).toHaveCount(0);
    await shot(page, '12-parts-merged.png');

    await toggleMode(page, 'Slice');
    await fillSource(page, 'Hello');
    await toggleMode(page, 'Slice');
    await expect(slices).toHaveCount(0);
  });

  test('04 - select parts, rename keys and validate keys', async ({ page }) => {
    await openPlayground(page);
    await sliceIntoThreeParts(page);
    await toggleMode(page, 'Select');
    const editor = workbench(page);

    await expect(editor).toContainText(
      'Click a part to select it · Pick an option type below, then click in the part to place it.',
    );
    await expect(
      page.getByRole('button', { name: 'part_1', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');

    const keyInput = page.getByLabel('Key');
    await expect(keyInput).toHaveValue('part_1');
    await shot(page, '13-select-mode-part-selected.png');

    await typeInto(keyInput, 'greeting');
    await expect(keyInput).toHaveValue('greeting');
    await expect(editor).toContainText('greeting');
    await shot(page, '14-key-renamed-greeting.png');

    await typeInto(keyInput, 'bad key');
    await expect(
      page.getByText('Use flat or dotted string keys like "part_1" or "data.id".'),
    ).toBeVisible();
    await expect(keyInput).toHaveAttribute('aria-invalid', 'true');
    await shot(page, '15-key-validation-error.png');

    await typeInto(keyInput, '');
    await expect(page.getByText('Key is required.')).toBeVisible();
    await typeInto(keyInput, 'items[0]');
    await expect(
      page.getByText(
        'Array indices like [0] are not allowed — use string keys only.',
      ),
    ).toBeVisible();
    await typeInto(keyInput, '123');
    await expect(
      page.getByText(
        'Pure numeric segments are not allowed — use string keys only.',
      ),
    ).toBeVisible();

    await typeInto(keyInput, 'greeting');
    await selectPart(page, 'part_2');
    await typeInto(page.getByLabel('Key'), 'greeting');
    await expect(page.getByText('Duplicate key "greeting".')).toBeVisible();
    await shot(page, '16-duplicate-key-error.png');

    await typeInto(page.getByLabel('Key'), 'greeting.detail');
    await expect(
      page.getByText('Conflicts with nested key "greeting".'),
    ).toBeVisible();
    await typeInto(page.getByLabel('Key'), 'messages');
    await expect(page.getByText('Duplicate key "greeting".')).toHaveCount(0);
    await expect(
      page.getByText('Conflicts with nested key "greeting".'),
    ).toHaveCount(0);

    await selectPart(page, 'part_3');
    await typeInto(page.getByLabel('Key'), 'invoice');
    await expect(page.getByLabel('Key')).toHaveValue('invoice');
  });

  test('05 - plain placeholders, option menu rename and removal', async ({
    page,
  }) => {
    await openPlayground(page);
    await fillSource(page, 'Hello {name}');
    await toggleMode(page, 'Select');
    const editor = workbench(page);
    const output = outputPanel(page);

    await expect(output).toContainText('Hello Tanjiro');
    await expect(
      editor.getByRole('button', { name: 'name', exact: true }),
    ).toBeVisible();

    await editor.getByRole('button', { name: 'name', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-label', 'Options: name');
    await expect(dialog.getByLabel('Test value')).toHaveValue('Tanjiro');
    await shot(page, '17-plain-param-options.png');

    await typeInto(dialog.getByLabel('Test value'), 'Zenitsu');
    await expect(output).toContainText('Hello Zenitsu');

    await typeInto(dialog.getByLabel('Param name'), '1bad');
    await dialog.getByLabel('Param name').press('Enter');
    await expect(
      dialog.getByText('Use letters, digits, _ or - (start with a letter).'),
    ).toBeVisible();
    await shot(page, '18-param-rename-invalid.png');

    await typeInto(dialog.getByLabel('Param name'), 'person');
    await dialog.getByLabel('Param name').press('Enter');
    await expect(dialog).toHaveAttribute('aria-label', 'Options: person');
    await expect(editor).toContainText('{person}');
    await expect(output).toContainText('Hello Zenitsu');

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await editor.getByRole('button', { name: 'person', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Remove placeholder person' })
      .click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(editor).not.toContainText('{person}');
    await expect(output).toContainText('Hello');

    await toggleMode(page, 'Select');
    await fillSource(page, 'Hello {bad:unknown}');
    await toggleMode(page, 'Select');

    const invalidPlaceholder = editor.getByRole('button', {
      name: '{bad:unknown}',
      exact: true,
    });
    await expect(invalidPlaceholder).toBeVisible();
    await invalidPlaceholder.click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(output).toContainText('Hello {bad:unknown}');
    await shot(page, '19-invalid-placeholder.png');
  });

  test('06 - place and configure a number option', async ({ page }) => {
    await openPlayground(page);
    await fillSource(page, 'Total 149.95');
    await toggleMode(page, 'Select');
    const editor = workbench(page);
    const output = outputPanel(page);

    await editor.getByRole('button', { name: 'number', exact: true }).click();
    await expect(editor).toContainText(
      'Click a slot or word inside part_1 to place number',
    );
    await expect(
      page.getByRole('button', { name: 'Insert number here', exact: true }).first(),
    ).toBeVisible();
    const replaceWord = page.getByRole('button', {
      name: 'Replace 149.95 with number',
      exact: true,
    });
    await replaceWord.hover();
    await shot(page, '20-number-armed-slots.png');
    await replaceWord.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-label', 'Options: amount');
    await expect(output).toContainText('Total $149.95');
    await shot(page, '21-number-options-menu.png');

    await typeInto(dialog.getByLabel('Test value'), '2.5');
    await dialog.getByLabel('Style').selectOption('unit');
    await dialog.getByLabel('Unit').selectOption('kilogram');
    await expect(output).toContainText('Total 2.5 kg');
    await shot(page, '22-number-configured-unit.png');

    await dialog.getByLabel('Style').selectOption('currency');
    await typeInto(dialog.getByLabel('Currency (ISO)'), 'eur');
    await dialog.getByLabel('Currency display').selectOption('code');
    await expect(output).toContainText(/Total EUR\s2\.50/);

    await dialog.getByRole('button', { name: 'date', exact: true }).click();
    await expect(editor).toContainText('{amount:date}');
    await expect(dialog.getByLabel('dateStyle')).toBeVisible();
    await expect(output).toContainText('Total December 26, 2026');
    await dialog.getByRole('button', { name: 'number', exact: true }).click();
    await expect(editor).toContainText('{amount:number}');
    await expect(dialog.getByLabel('Style')).toBeVisible();

    await dialog
      .getByRole('button', { name: 'Close options menu', exact: true })
      .click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await editor.getByRole('button', { name: 'amount', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('heading', { level: 1 }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('07 - place and configure a plural option', async ({ page }) => {
    await openPlayground(page);
    await fillSource(page, 'You have 3');
    await toggleMode(page, 'Select');
    const editor = workbench(page);
    const output = outputPanel(page);

    await editor.getByRole('button', { name: 'plural', exact: true }).click();
    await page
      .getByRole('button', { name: 'Replace 3 with plural', exact: true })
      .click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-label', 'Options: count');
    await typeInto(dialog.getByLabel('other (required)'), '{?} messages');
    await typeInto(dialog.getByLabel('one', { exact: true }), '1 message');
    await typeInto(dialog.getByLabel('zero'), 'no messages');
    await expect(output).toContainText('You have 3 messages');
    await shot(page, '23-plural-options-menu.png');

    await dialog.getByRole('button', { name: '0', exact: true }).click();
    await expect(output).toContainText('You have 0 messages');
    await dialog.getByRole('button', { name: '1', exact: true }).click();
    await expect(output).toContainText('You have 1 message');
    await dialog.getByRole('button', { name: '5', exact: true }).click();
    await expect(output).toContainText('You have 5 messages');

    await dialog.getByLabel('Count formatter').check();
    await expect(dialog.getByLabel('Notation')).toBeVisible();
    await expect(dialog.getByLabel('Group digits')).toBeVisible();
    await dialog.getByLabel('Group digits').scrollIntoViewIfNeeded();
    await shot(page, '24-plural-formatter-options.png');

    await dialog.getByRole('button', { name: 'ordinal', exact: true }).click();
    await expect(
      dialog.getByRole('button', { name: 'ordinal', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');

    await typeInto(dialog.getByLabel('other (required)'), 'items');
    await expect(
      dialog.getByText('Include {?} in "other" so the count is formatted.'),
    ).toBeVisible();
    await expect(dialog.getByLabel('other (required)')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await shot(page, '25-plural-missing-token-warning.png');
  });

  test('08 - place and configure a date option in preset and granular modes', async ({
    page,
  }) => {
    await openPlayground(page);
    await fillSource(page, 'Ship on 2026-12-26');
    await toggleMode(page, 'Select');
    const editor = workbench(page);
    const output = outputPanel(page);

    await editor.getByRole('button', { name: 'date', exact: true }).click();
    await page
      .getByRole('button', { name: 'Replace 2026-12-26 with date', exact: true })
      .click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-label', 'Options: date');
    await expect(output).toContainText('Ship on December 26, 2026');
    await shot(page, '26-date-preset-options.png');

    await dialog.getByLabel('dateStyle').selectOption('medium');
    await expect(output).toContainText('Ship on Dec 26, 2026');
    await dialog.getByLabel('dateStyle').selectOption('short');
    await expect(output).toContainText('Ship on 12/26/26');

    await dialog
      .getByRole('button', { name: 'Granular fields', exact: true })
      .click();
    await expect(dialog.getByLabel('weekday')).toBeVisible();
    await dialog.getByLabel('weekday').selectOption('long');
    await expect(output).toContainText('Ship on Saturday, December 26, 2026');
    await shot(page, '27-date-granular-options.png');
  });

  test('09 - place and configure a list option', async ({ page }) => {
    await openPlayground(page);
    await fillSource(page, 'Team Tanjiro');
    await toggleMode(page, 'Select');
    const editor = workbench(page);
    const output = outputPanel(page);

    await editor.getByRole('button', { name: 'list', exact: true }).click();
    await page
      .getByRole('button', { name: 'Replace Tanjiro with list', exact: true })
      .click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-label', 'Options: items');
    await typeInto(dialog.getByLabel('Test value'), 'Tanjiro, Nezuko, Zenitsu');
    await expect(output).toContainText('Team Tanjiro, Nezuko, and Zenitsu');

    await dialog.getByLabel('List type').selectOption('disjunction');
    await expect(output).toContainText('Team Tanjiro, Nezuko, or Zenitsu');
    await shot(page, '28-list-options-menu.png');

    await dialog.getByLabel('Style').selectOption('narrow');
    await dialog.getByLabel('Locale matcher').selectOption('lookup');
    await expect(dialog.getByLabel('Locale matcher')).toHaveValue('lookup');
  });

  test('10 - place and configure an enum option', async ({ page }) => {
    await openPlayground(page);
    await fillSource(page, 'Status: shipped');
    await toggleMode(page, 'Select');
    const editor = workbench(page);
    const output = outputPanel(page);

    await editor.getByRole('button', { name: 'enum', exact: true }).click();
    await page
      .getByRole('button', { name: 'Replace shipped with enum', exact: true })
      .click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-label', 'Options: status');
    await expect(output).toContainText('Status: Out for delivery');
    await shot(page, '29-enum-options-menu.png');

    await dialog.getByRole('button', { name: 'Add variant', exact: true }).click();
    const keyInputs = dialog.getByLabel('Enum variant key');
    const valueInputs = dialog.getByLabel('Enum variant display text');
    await expect(keyInputs).toHaveCount(4);
    await typeInto(keyInputs.nth(3), 'processing');
    await typeInto(valueInputs.nth(3), 'Being prepared');
    await dialog.getByLabel('Test value').selectOption('processing');
    await expect(output).toContainText('Status: Being prepared');
    await shot(page, '30-enum-custom-variant.png');

    await dialog.getByRole('button', { name: 'Remove variant delivered' }).click();
    await expect(dialog.getByLabel('Enum variant key')).toHaveCount(3);
    await expect(
      dialog.getByRole('button', { name: 'Remove variant delivered' }),
    ).toHaveCount(0);
  });

  test('11 - translate mode key dropdown, language validation and overlays', async ({
    page,
  }) => {
    await openPlayground(page);
    await fillSource(page, 'Hello Tanjiro Total 149.95');
    await toggleMode(page, 'Slice');
    await page
      .getByRole('button', { name: /^Slice .* at space$/ })
      .nth(1)
      .click();
    await expect(workbench(page)).toContainText('2 parts');
    await toggleMode(page, 'Translate');

    const editor = workbench(page);
    const readOnlyHint =
      'Base text is read-only in Translate mode. Add or pick another language to translate each part.';
    await expect(editor).toContainText(readOnlyHint);
    await expect(page.locator('textarea')).toHaveCount(0);
    await shot(page, '31-translate-base-readonly.png');

    const keyButton = page.getByRole('button', { name: 'Select key to translate' });
    await expect(keyButton).toContainText('part_1');
    await expect(keyButton).toContainText('1/2');
    await keyButton.click();

    const keyListbox = page.getByRole('listbox', {
      name: 'Select key to translate',
    });
    await expect(keyListbox).toBeVisible();
    await expect(keyListbox.getByRole('option')).toHaveCount(2);
    await expect(keyListbox.getByRole('option', { name: /part_1/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await shot(page, '32-translate-key-dropdown.png');

    await keyListbox.getByRole('option', { name: /part_2/ }).click();
    await expect(keyListbox).toHaveCount(0);
    await expect(keyButton).toContainText('part_2');
    await expect(keyButton).toContainText('2/2');
    await expect(editor).toContainText('Total 149.95');

    await page.getByRole('button', { name: 'Add language', exact: true }).click();
    const langInput = page.getByLabel('Language code (BCP 47)');
    await expect(langInput).toBeVisible();
    await typeInto(langInput, 'bad tag');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(
      page.getByText('Enter a valid BCP 47 tag like fr-FR, es-ES, or ja-JP.'),
    ).toBeVisible();
    await shot(page, '33-translate-add-language-invalid.png');

    await typeInto(langInput, 'en');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByText('This language is already added.')).toBeVisible();

    await typeInto(langInput, 'fr-FR');
    await langInput.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Added language "fr-FR"');
    await expect(
      page.getByText('Enter a valid BCP 47 tag like fr-FR, es-ES, or ja-JP.'),
    ).toHaveCount(0);
    await expect(editor.getByText('fallback', { exact: true })).toBeVisible();
    await expect(editor.getByLabel('Translation for part_2 in fr-FR')).toBeVisible();
    await expect(page.getByText('account (fr-FR).json')).toBeVisible();
    await shot(page, '34-translate-fr-FR-added.png');

    await page.getByRole('button', { name: 'Add language', exact: true }).click();
    await expect(langInput).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(langInput).toHaveCount(0);

    await keyButton.click();
    await expect(keyListbox).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(keyListbox).toHaveCount(0);
  });

  test('12 - translate text with token insertion, switch language and code', async ({
    page,
  }) => {
    await openPlayground(page);
    await fillSource(page, 'Total 149.95');
    await toggleMode(page, 'Select');

    const editor = workbench(page);
    await editor.getByRole('button', { name: 'number', exact: true }).click();
    await page
      .getByRole('button', { name: 'Replace 149.95 with number', exact: true })
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await toggleMode(page, 'Translate');
    await page.getByRole('button', { name: 'Add language', exact: true }).click();
    const langInput = page.getByLabel('Language code (BCP 47)');
    await typeInto(langInput, 'fr-FR');
    await langInput.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Added language "fr-FR"');

    const tokenButton = page.getByRole('button', {
      name: '{amount:number}',
      exact: true,
    });
    await expect(tokenButton).toBeVisible();
    await tokenButton.click();

    const translation = page.getByLabel('Translation for part_1 in fr-FR');
    await expect(translation).toHaveValue('{amount:number}');
    await typeInto(translation, 'Montant {amount:number}');
    await expect(outputPanel(page)).toContainText(/Montant\s149,95\s\$US/);
    await expect(page.getByText('fallback', { exact: true })).toHaveCount(0);
    await shot(page, '35-translate-token-translation.png');

    const output = outputPanel(page);
    await output.getByRole('button', { name: 'en', exact: true }).click();
    await expect(editor).toContainText(
      'Base text is read-only in Translate mode. Add or pick another language to translate each part.',
    );
    await expect(page.locator('textarea')).toHaveCount(0);
    await expect(output).toContainText('Total $149.95');
    await shot(page, '36-translate-base-after-switch.png');

    await output.getByRole('button', { name: 'fr-FR', exact: true }).click();
    await expect(page.getByLabel('Translation for part_1 in fr-FR')).toHaveValue(
      'Montant {amount:number}',
    );

    await editor.getByRole('button', { name: 'create()', exact: true }).click();
    const codeRegion = output.getByRole('region', { name: 'custom.i18n.ts' });
    await expect(codeRegion).toContainText("provideTranslation('fr-FR'");
    await expect(codeRegion).toContainText('Montant {amount:number}');
    await shot(page, '37-translate-generated-code.png');
  });

  test('13 - history undo/redo, keyboard shortcuts, toolbar navigation and video', async ({
    page,
  }) => {
    await openPlayground(page);
    const source = page.getByLabel('Source text');
    const undo = page.getByRole('button', { name: /Rewind/ });
    const redo = page.getByRole('button', { name: /Forward/ });

    await source.fill('First');
    await source.fill('Second');
    await expect(undo).toHaveAttribute('aria-disabled', 'false');
    await expect(redo).toHaveAttribute('aria-disabled', 'true');

    await undo.click();
    await expect(source).toHaveValue('First');
    await expect(redo).toHaveAttribute('aria-disabled', 'false');
    await shot(page, '38-history-after-undo.png');

    await redo.click();
    await expect(source).toHaveValue('Second');

    await source.focus();
    await page.keyboard.press('ControlOrMeta+z');
    await expect(source).toHaveValue('First');
    await page.keyboard.press('ControlOrMeta+Shift+z');
    await expect(source).toHaveValue('Second');

    await page.keyboard.press('ControlOrMeta+z');
    await source.fill('Branched');
    await expect(redo).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('ControlOrMeta+Shift+z');
    await expect(source).toHaveValue('Branched');

    const baseLang = page.getByRole('button', { name: 'Starting language' });
    await baseLang.focus();
    await page.keyboard.press('ArrowRight');
    await expect(
      page.getByRole('button', { name: 'Slice', exact: true }),
    ).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(
      page.getByRole('button', { name: 'Select', exact: true }),
    ).toBeFocused();
    await page.keyboard.press('End');
    await expect(redo).toBeFocused();
    await page.keyboard.press('Home');
    await expect(baseLang).toBeFocused();

    await page
      .getByRole('button', { name: 'Youtube explanation', exact: true })
      .click();
    await expect(page.locator('dialog[open]')).toHaveCount(1);
    await expect(
      page.getByRole('button', { name: 'Close video', exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Close video', exact: true }).click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });
});
