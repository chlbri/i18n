/**
 * Generates `src/accountings.i18n.ts` from the accounting data in
 * `packages/__tests__/i18n/src/long.test.ts`.
 *
 * The flat account-number map is regrouped by:
 * - the 1-digit class (`10` -> `1`),
 * - the 2-digit account group (`1011` -> `10`).
 *
 * This keeps every account addressable as `<class>.<group>.<account>` and lets
 * the CLI pre-compute the typings for the whole machine.
 */
import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Project, SyntaxKind } from 'ts-morph';

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = resolve(here, '../../i18n/src/long.test.ts');
const outPath = resolve(here, '../src/accountings.i18n.ts');

const project = new Project({ skipAddingFilesFromTsConfig: true });
const source = project.addSourceFileAtPath(sourcePath);

/**
 * Statically evaluates the subset of syntax used by `long.test.ts`: strings,
 * numbers, object literals, parenthesised expressions and arrow bodies.
 */
const evaluate = node => {
  const kind = node.getKindName();

  switch (kind) {
    case 'StringLiteral':
    case 'NoSubstitutionTemplateLiteral':
      return node.getLiteralValue();

    case 'NumericLiteral':
      return Number(node.getLiteralValue());

    case 'ParenthesizedExpression':
      return evaluate(node.getExpression());

    case 'ObjectLiteralExpression': {
      const out = {};

      for (const property of node.getProperties()) {
        if (property.getKindName() !== 'PropertyAssignment') {
          throw new Error(`Unsupported property kind: ${property.getKindName()}`);
        }

        const nameNode = property.getNameNode();
        const nameKind = nameNode.getKindName();
        const key =
          nameKind === 'NumericLiteral'
            ? String(nameNode.getLiteralValue())
            : nameKind === 'StringLiteral' ||
                nameKind === 'NoSubstitutionTemplateLiteral'
              ? nameNode.getLiteralValue()
              : property.getName();

        out[key] = evaluate(property.getInitializer());
      }

      return out;
    }

    case 'ArrowFunction':
    case 'FunctionExpression':
      return evaluate(node.getBody());

    case 'Block': {
      const statement = node
        .getStatements()
        .find(item => item.getKindName() === 'ReturnStatement');

      if (!statement) throw new Error('Missing return statement');
      return evaluate(statement.getExpression());
    }

    default:
      throw new Error(`Unsupported node kind: ${kind}`);
  }
};

const calls = source.getDescendantsOfKind(SyntaxKind.CallExpression);

const createCall = calls.find(call => {
  const callee = call.getExpression();
  return callee.getKindName() === 'Identifier' && callee.getText() === 'create';
});

if (!createCall) throw new Error('create(...) call not found in long.test.ts');

const en = evaluate(createCall.getArguments()[0]);

const providers = calls.filter(call => {
  const callee = call.getExpression();
  return (
    callee.getKindName() === 'PropertyAccessExpression' &&
    callee.getName() === 'provideTranslation'
  );
});

const translations = { en };

for (const call of providers) {
  const [localeNode, valueNode] = call.getArguments();
  const locale = evaluate(localeNode);
  translations[locale] = evaluate(valueNode);
}

const numericSort = (a, b) => Number(a) - Number(b);

/**
 * Groups a flat account map by 1-digit class and 2-digit group.
 */
const group = flat => {
  const classes = new Map();

  for (const [key, value] of Object.entries(flat)) {
    if (!/^\d+$/.test(key)) continue;

    const className = key.slice(0, 1);
    const groupName = key.slice(0, 2);

    if (!classes.has(className)) classes.set(className, new Map());
    const groups = classes.get(className);

    if (!groups.has(groupName)) groups.set(groupName, new Map());
    groups.get(groupName).set(key, value);
  }

  return classes;
};

/**
 * Emits a grouped language object with numeric keys.
 */
const emitLanguage = (flat, indent) => {
  const pad = ' '.repeat(indent);
  const classes = group(flat);
  const lines = [];

  for (const className of [...classes.keys()].sort(numericSort)) {
    const groups = classes.get(className);
    lines.push(`${pad}${className}: {`);

    for (const groupName of [...groups.keys()].sort(numericSort)) {
      const accounts = groups.get(groupName);
      lines.push(`${pad}  ${groupName}: {`);

      for (const account of [...accounts.keys()].sort(numericSort)) {
        lines.push(
          `${pad}    ${account}: ${JSON.stringify(accounts.get(account))},`,
        );
      }

      lines.push(`${pad}  },`);
    }

    lines.push(`${pad}},`);
  }

  return lines.join('\n');
};

const content = `import { create } from '@bemedev/i18n';

export const accountings = {
  en: {
${emitLanguage(translations.en, 4)}
  },
  fr: {
${emitLanguage(translations.fr, 4)}
  },
  es: {
${emitLanguage(translations.es, 4)}
  },
};

export const accountingMachine = create('accountings', accountings.en, 'en')
  .provideTranslation('fr', accountings.fr)
  .provideTranslation('es', accountings.es);

export const { translate, translateWithLocale } = accountingMachine;
`;

await writeFile(outPath, content, 'utf-8');

const count = flat => Object.keys(flat).length;
console.log(
  `[complex-tests] Accountings: en=${count(translations.en)}, fr=${count(
    translations.fr,
  )}, es=${count(translations.es)}`,
);
