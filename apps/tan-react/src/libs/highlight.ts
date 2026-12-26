export type CodeLanguage = 'ts' | 'tsx' | 'json' | 'bash' | 'text';

export interface SyntaxToken {
  text: string;
  className?: string;
}

const COMMENT = /\/\/[^\n]*|\/\*[\s\S]*?\*\//.source;
const STRING = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\\n]|\\.)*`/.source;
const JSON_STRING = /"(?:[^"\\\n]|\\.)*"/.source;
const PACKAGE = /@[\w.-]+\/[\w./-]+/.source;
const TYPE_NAME = /\b[A-Z][A-Za-z0-9_]*\b/.source;
const FUNCTION_CALL = /\b[a-zA-Z_$][\w$]*(?=\s*\()/.source;
const NUMBER = /\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?\b/.source;

const TS_KEYWORDS = [
  'abstract',
  'any',
  'as',
  'asserts',
  'async',
  'await',
  'bigint',
  'boolean',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'declare',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'from',
  'function',
  'get',
  'if',
  'implements',
  'import',
  'in',
  'infer',
  'instanceof',
  'interface',
  'is',
  'keyof',
  'let',
  'module',
  'namespace',
  'never',
  'new',
  'null',
  'number',
  'object',
  'of',
  'out',
  'private',
  'protected',
  'public',
  'readonly',
  'return',
  'satisfies',
  'set',
  'static',
  'string',
  'super',
  'switch',
  'symbol',
  'this',
  'throw',
  'true',
  'try',
  'type',
  'typeof',
  'undefined',
  'unique',
  'unknown',
  'var',
  'void',
  'while',
  'with',
  'yield',
];

const TS_KEYWORD = new RegExp(`\\b(?:${TS_KEYWORDS.join('|')})\\b`).source;

const BASH_COMMANDS = [
  'add',
  'bun',
  'bunx',
  'cat',
  'cd',
  'dev',
  'echo',
  'exec',
  'export',
  'generate',
  'git',
  'i18n-cli',
  'init',
  'install',
  'mkdir',
  'node',
  'npm',
  'npx',
  'pnpm',
  'run',
  'vp',
  'vpx',
  'watch',
  'yarn',
];

const BASH_COMMAND = new RegExp(`\\b(?:${BASH_COMMANDS.join('|')})\\b`).source;

const TS_PATTERN = new RegExp(
  [
    `(${COMMENT})`,
    `(${STRING})`,
    `(${PACKAGE})`,
    `(${TS_KEYWORD})`,
    `(${TYPE_NAME})`,
    `(${NUMBER})`,
    `(${FUNCTION_CALL})`,
  ].join('|'),
  'g',
);

const JSON_PATTERN = new RegExp(
  [
    `(${COMMENT})`,
    `(${JSON_STRING})(?=\\s*:)`,
    `(${JSON_STRING})`,
    `(${NUMBER})`,
    `(\\b(?:true|false|null)\\b)`,
  ].join('|'),
  'g',
);

const BASH_PATTERN = new RegExp(
  [
    `(#[^\\n]*)`,
    `(${STRING})`,
    `(${PACKAGE})`,
    `(${BASH_COMMAND})`,
    `(--?[a-zA-Z][a-zA-Z0-9-]*)`,
    `(&&|\\|\\||[|;])`,
  ].join('|'),
  'g',
);

interface Tokenizer {
  pattern: RegExp;
  classes: readonly string[];
}

const TOKENIZERS: Record<Exclude<CodeLanguage, 'text'>, Tokenizer> = {
  ts: {
    pattern: TS_PATTERN,
    classes: [
      'tok-comment',
      'tok-string',
      'tok-package',
      'tok-keyword',
      'tok-type',
      'tok-number',
      'tok-function',
    ],
  },
  tsx: {
    pattern: TS_PATTERN,
    classes: [
      'tok-comment',
      'tok-string',
      'tok-package',
      'tok-keyword',
      'tok-type',
      'tok-number',
      'tok-function',
    ],
  },
  json: {
    pattern: JSON_PATTERN,
    classes: [
      'tok-comment',
      'tok-property',
      'tok-string',
      'tok-number',
      'tok-keyword',
    ],
  },
  bash: {
    pattern: BASH_PATTERN,
    classes: [
      'tok-comment',
      'tok-string',
      'tok-package',
      'tok-command',
      'tok-flag',
      'tok-operator',
    ],
  },
};

export const tokenizeLine = (
  line: string,
  language: CodeLanguage = 'ts',
): SyntaxToken[] => {
  if (language === 'text') return [{ text: line }];

  const { pattern, classes } = TOKENIZERS[language];
  pattern.lastIndex = 0;

  const tokens: SyntaxToken[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (!match[0]) {
      pattern.lastIndex += 1;
      continue;
    }

    if (match.index > last) {
      tokens.push({ text: line.slice(last, match.index) });
    }

    const groupIndex = match.slice(1).findIndex(value => value !== undefined);

    tokens.push({
      text: match[0],
      className: groupIndex >= 0 ? classes[groupIndex] : undefined,
    });

    last = match.index + match[0].length;
  }

  if (last < line.length) {
    tokens.push({ text: line.slice(last) });
  }

  return tokens;
};
