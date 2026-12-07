import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { Project } from 'ts-morph';

import { evaluateNode, type EvalContext } from '../../../../cli/src/core/evaluate';
import { extractMachines } from '../../../../cli/src/core/extract';

let count = 0;

export const sourceProject = (code: string, filePath = '/fixture.ts') => {
  const project = new Project({ useInMemoryFileSystem: true });
  const sourceFile = project.createSourceFile(filePath, code);
  return { project, sourceFile };
};

export const evaluate = (
  code: string,
  context: Partial<EvalContext> = {},
  variable = 'value',
) => {
  const { sourceFile } = sourceProject(code);
  const node = sourceFile
    .getVariableDeclarationOrThrow(variable)
    .getInitializerOrThrow();
  return evaluateNode(node, { sourceFile, ...context });
};

export const extract = (code: string) => {
  const { project, sourceFile } = sourceProject(code, '/fixture.i18n.ts');
  return extractMachines(sourceFile.getFilePath(), project);
};

export const makeCwd = () => mkdtemp(join(tmpdir(), `i18n-cli-tests-${++count}-`));

export const removeCwd = (cwd: string) => rm(cwd, { recursive: true, force: true });

export const writeSource = async (
  cwd: string,
  relativePath: string,
  code: string,
) => {
  const filePath = join(cwd, relativePath);
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, code, 'utf-8');
  return filePath;
};

export const nextProject = () => new Project({ useInMemoryFileSystem: true });
