import {
  create,
  defineTranslation,
  type LanguageMessages,
  type ListFormatOptions,
  type ParamOptions,
  type PluralRule,
} from '@bemedev/i18n';

import type {
  DateOptionConfig,
  EnumOptionConfig,
  EvaluatedPart,
  KeyValidationIssue,
  ListOptionConfig,
  LocaleTranslationsMap,
  NumberOptionConfig,
  ParamKind,
  ParamSpec,
  ParsedPlaceholder,
  PluralOptionConfig,
  SliceToken,
  TextPart,
  TypedParamKind,
} from './types';

export const PLURAL_RULES: readonly PluralRule[] = [
  'zero',
  'one',
  'two',
  'few',
  'many',
  'other',
];

export const TYPED_PARAM_KINDS: readonly TypedParamKind[] = [
  'number',
  'plural',
  'date',
  'list',
  'enum',
];

export const ALL_PARAM_KINDS: readonly ParamKind[] = ['plain', ...TYPED_PARAM_KINDS];

const KEY_SEGMENT_RE = /^[a-zA-Z_$][a-zA-Z0-9_$-]*$/;
const PARAM_NAME_RE = /^[a-zA-Z_$][a-zA-Z0-9_-]*$/;
const PLACEHOLDER_RE = /\{([^{}]+)\}/g;
const LOCALE_TAG_RE = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/;

let idCounter = 0;

export function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${idCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function isTypedParamKind(value: string): value is TypedParamKind {
  return (TYPED_PARAM_KINDS as readonly string[]).includes(value);
}

export function isValidLocaleTag(tag: string): boolean {
  return LOCALE_TAG_RE.test(tag.trim());
}

/**
 * Replaces the base language (`languages[0]`) without creating duplicates.
 */
export function replaceBaseLanguage(
  languages: readonly string[],
  nextBase: string,
): string[] {
  const cleaned = nextBase.trim();
  if (!cleaned) return [...languages];
  const rest = languages
    .slice(1)
    .filter(lang => lang.toLowerCase() !== cleaned.toLowerCase());
  return [cleaned, ...rest];
}

export function createDefaultNumberConfig(): NumberOptionConfig {
  return {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'symbol',
    unit: 'kilometer',
    notation: 'standard',
    minimumFractionDigits: '',
    maximumFractionDigits: '',
    useGrouping: true,
  };
}

export function createDefaultPluralConfig(): PluralOptionConfig {
  return {
    type: 'cardinal',
    forms: {
      zero: 'no items',
      one: '1 item',
      two: '',
      few: '',
      many: '',
      other: '{?} items',
    },
    useFormatter: false,
    formatterNotation: 'standard',
    formatterUseGrouping: true,
  };
}

export function createDefaultDateConfig(): DateOptionConfig {
  return {
    mode: 'preset',
    dateStyle: 'long',
    timeStyle: '',
    weekday: '',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '',
    minute: '',
    hour12: 'auto',
  };
}

export function createDefaultListConfig(): ListOptionConfig {
  return { type: 'conjunction', style: 'long', localeMatcher: 'best fit' };
}

export function createDefaultEnumConfig(): EnumOptionConfig {
  return {
    entries: [
      { id: makeId('enum'), key: 'pending', value: 'Pending review' },
      { id: makeId('enum'), key: 'shipped', value: 'Out for delivery' },
      { id: makeId('enum'), key: 'delivered', value: 'Delivered' },
    ],
  };
}

export function createDefaultParamSpec(
  name: string,
  kind: ParamKind = 'plain',
): ParamSpec {
  const enumCfg = createDefaultEnumConfig();
  return {
    name,
    kind,
    number: createDefaultNumberConfig(),
    plural: createDefaultPluralConfig(),
    date: createDefaultDateConfig(),
    list: createDefaultListConfig(),
    enum: enumCfg,
    samples: {
      plain: 'Tanjiro',
      number: 149.95,
      plural: 3,
      date: '2026-12-26',
      list: 'Tanjiro, Nezuko, Zenitsu',
      enum: enumCfg.entries[1]?.key ?? enumCfg.entries[0]?.key ?? 'shipped',
    },
  };
}

/**
 * Starts with a single clean, empty `part_1` — the user supplies their own text.
 */
export function createEmptyParts(): TextPart[] {
  return [
    { id: makeId('part'), key: 'part_1', text: '', trailingSpace: '', params: {} },
  ];
}

/**
 * Joins all slices back into the continuous plain text shown in Edit mode.
 */
export function joinPartsText(parts: readonly TextPart[]): string {
  return parts.map(p => `${p.text}${p.trailingSpace}`).join('');
}

/**
 * Reconciles a direct edit of the full text in Edit mode back onto the existing
 * slices, preserving unaffected slice keys, options, and boundaries whenever
 * possible.
 */
export function applyFullTextEdit(
  parts: readonly TextPart[],
  nextFullText: string,
): TextPart[] {
  if (parts.length === 0) {
    return [
      syncPartParams({
        id: makeId('part'),
        key: 'part_1',
        text: nextFullText,
        trailingSpace: '',
        params: {},
      }),
    ];
  }

  if (nextFullText.length === 0) {
    return [{ ...parts[0], text: '', trailingSpace: '', params: {} }];
  }

  if (parts.length === 1) {
    return [syncPartParams({ ...parts[0], text: nextFullText, trailingSpace: '' })];
  }

  const oldFull = joinPartsText(parts);
  if (oldFull === nextFullText) return [...parts];

  // Common prefix & suffix diff
  const minLen = Math.min(oldFull.length, nextFullText.length);
  let prefix = 0;
  while (prefix < minLen && oldFull[prefix] === nextFullText[prefix]) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < minLen - prefix &&
    oldFull[oldFull.length - 1 - suffix] ===
      nextFullText[nextFullText.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  const editStart = prefix;
  const editEnd = oldFull.length - suffix;
  const inserted = nextFullText.slice(prefix, nextFullText.length - suffix);

  // Compute each part's character range in oldFull
  const spans: Array<{ textStart: number; textEnd: number; totalEnd: number }> = [];
  let cursor = 0;
  for (const part of parts) {
    const textStart = cursor;
    const textEnd = textStart + part.text.length;
    const totalEnd = textEnd + part.trailingSpace.length;
    spans.push({ textStart, textEnd, totalEnd });
    cursor = totalEnd;
  }

  // Case 1: Edit falls entirely inside one part's text range
  for (let i = 0; i < parts.length; i++) {
    const sp = spans[i];
    if (editStart >= sp.textStart && editEnd <= sp.textEnd) {
      const localStart = editStart - sp.textStart;
      const localEnd = editEnd - sp.textStart;
      const part = parts[i];
      const nextText = `${part.text.slice(0, localStart)}${inserted}${part.text.slice(localEnd)}`;

      if (nextText.length === 0 && parts.length > 1) {
        // Drop empty slice and absorb trailing space into neighbor
        const next = parts.filter((_, idx) => idx !== i);
        if (i > 0 && part.trailingSpace) {
          next[i - 1] = {
            ...next[i - 1],
            trailingSpace: next[i - 1].trailingSpace || part.trailingSpace,
          };
        }
        return next;
      }

      const updated = syncPartParams({ ...part, text: nextText });
      return parts.map((p, idx) => (idx === i ? updated : p));
    }
  }

  // Case 2: Edit crosses one or more slice boundaries — merge touched parts
  let firstIdx = spans.findIndex(sp => editStart <= sp.totalEnd);
  if (firstIdx === -1) firstIdx = parts.length - 1;

  let lastIdx = spans.length - 1;
  for (let i = firstIdx; i < spans.length; i++) {
    if (editEnd <= spans[i].totalEnd) {
      lastIdx = i;
      break;
    }
  }

  const mergedStart = spans[firstIdx].textStart;
  const mergedEnd = spans[lastIdx].textEnd;
  const before = oldFull.slice(mergedStart, editStart);
  const after = oldFull.slice(editEnd, mergedEnd);
  const combinedText = `${before}${inserted}${after}`;

  const mergedParams: Record<string, ParamSpec> = {};
  for (let i = lastIdx; i >= firstIdx; i--) {
    Object.assign(mergedParams, parts[i].params);
  }

  const mergedPart = syncPartParams({
    ...parts[firstIdx],
    text: combinedText,
    trailingSpace: parts[lastIdx].trailingSpace,
    params: mergedParams,
  });

  const next = [...parts];
  next.splice(firstIdx, lastIdx - firstIdx + 1, mergedPart);
  return next;
}

/**
 * Computes the next incrementing `part_#` default name that does not collide
 * with any existing part key.
 */
export function nextPartKey(
  existingKeys: readonly string[],
  nextNumberHint: number,
): { key: string; nextCounter: number } {
  const taken = new Set(existingKeys.map(k => k.trim()).filter(Boolean));
  let n = Math.max(1, nextNumberHint);
  while (taken.has(`part_${n}`) || hasKeyConflict(`part_${n}`, taken)) {
    n += 1;
  }
  return { key: `part_${n}`, nextCounter: n + 1 };
}

function hasKeyConflict(candidate: string, taken: Set<string>): boolean {
  for (const key of taken) {
    if (
      key === candidate ||
      key.startsWith(`${candidate}.`) ||
      candidate.startsWith(`${key}.`)
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Validates all part keys strictly as flat or dotted string keys
 * (e.g. `"part_1"`, `"name"`, `"data.id"`). Rejects array indices, numeric
 * segments, malformed dots, duplicates, and nested path collisions.
 */
export function validatePartKeys(
  parts: readonly TextPart[],
): Record<string, KeyValidationIssue> {
  const issues: Record<string, KeyValidationIssue> = {};
  const trimmedById = new Map<string, string>();
  const firstByKey = new Map<string, string>();

  for (const part of parts) {
    const key = part.key.trim();
    trimmedById.set(part.id, key);

    if (!key) {
      issues[part.id] = { code: 'empty' };
      continue;
    }

    if (key.includes('[') || key.includes(']')) {
      issues[part.id] = { code: 'array' };
      continue;
    }

    const segments = key.split('.');
    if (segments.some(seg => seg.length === 0)) {
      issues[part.id] = { code: 'format' };
      continue;
    }

    if (segments.some(seg => /^\d+$/.test(seg))) {
      issues[part.id] = { code: 'numeric' };
      continue;
    }

    if (segments.some(seg => !KEY_SEGMENT_RE.test(seg))) {
      issues[part.id] = { code: 'format' };
      continue;
    }

    const existing = firstByKey.get(key);
    if (existing) {
      issues[part.id] = { code: 'duplicate', conflictWith: key };
      if (!issues[existing]) {
        issues[existing] = { code: 'duplicate', conflictWith: key };
      }
    } else {
      firstByKey.set(key, part.id);
    }
  }

  const validEntries = parts
    .filter(p => !issues[p.id])
    .map(p => ({ id: p.id, key: trimmedById.get(p.id) ?? '' }));

  for (let i = 0; i < validEntries.length; i++) {
    const a = validEntries[i];
    for (let j = i + 1; j < validEntries.length; j++) {
      const b = validEntries[j];
      if (b.key.startsWith(`${a.key}.`)) {
        issues[a.id] ??= { code: 'conflict', conflictWith: b.key };
        issues[b.id] ??= { code: 'conflict', conflictWith: a.key };
      } else if (a.key.startsWith(`${b.key}.`)) {
        issues[a.id] ??= { code: 'conflict', conflictWith: b.key };
        issues[b.id] ??= { code: 'conflict', conflictWith: a.key };
      }
    }
  }

  return issues;
}

/**
 * Parses `{name}` and `{name:type}` placeholders in a message template.
 */
export function parsePlaceholders(text: string): ParsedPlaceholder[] {
  const found: ParsedPlaceholder[] = [];
  PLACEHOLDER_RE.lastIndex = 0;

  let match: RegExpExecArray | null = PLACEHOLDER_RE.exec(text);
  while (match !== null) {
    const raw = match[0];
    const inner = match[1];
    const start = match.index;
    const end = start + raw.length;
    const colonIdx = inner.indexOf(':');

    if (colonIdx === -1) {
      const name = inner.trim();
      const validName = PARAM_NAME_RE.test(name);
      found.push({
        raw,
        name: validName ? name : inner,
        kind: validName ? 'plain' : 'invalid',
        start,
        end,
      });
    } else {
      const name = inner.slice(0, colonIdx).trim();
      const rawType = inner.slice(colonIdx + 1).trim();
      const validName = PARAM_NAME_RE.test(name);
      const kind: ParamKind | 'invalid' =
        validName && isTypedParamKind(rawType) ? rawType : 'invalid';
      found.push({
        raw,
        name: validName ? name : inner.slice(0, colonIdx),
        rawType,
        kind,
        start,
        end,
      });
    }

    match = PLACEHOLDER_RE.exec(text);
  }

  return found;
}

/**
 * Tokenizes a slice's text into atomic words, placeholders, and whitespace runs.
 * Only whitespace runs that have non-empty content on BOTH sides are marked
 * `sliceable: true` — guaranteeing users can never slice inside a word.
 */
export function tokenizeForSlicing(text: string): SliceToken[] {
  const placeholders = parsePlaceholders(text);
  const rawTokens: Array<
    | { type: 'word'; value: string; start: number; end: number }
    | { type: 'space'; value: string; start: number; end: number }
    | {
        type: 'placeholder';
        value: string;
        name: string;
        kind: ParamKind | 'invalid';
        start: number;
        end: number;
      }
  > = [];

  const pushPlainRun = (chunk: string, baseOffset: number) => {
    const re = /(\s+|\S+)/g;
    let m: RegExpExecArray | null = re.exec(chunk);
    while (m !== null) {
      const value = m[0];
      const start = baseOffset + m.index;
      const end = start + value.length;
      if (/^\s+$/.test(value)) {
        rawTokens.push({ type: 'space', value, start, end });
      } else {
        rawTokens.push({ type: 'word', value, start, end });
      }
      m = re.exec(chunk);
    }
  };

  let cursor = 0;
  for (const ph of placeholders) {
    if (ph.start > cursor) {
      pushPlainRun(text.slice(cursor, ph.start), cursor);
    }
    rawTokens.push({
      type: 'placeholder',
      value: ph.raw,
      name: ph.name,
      kind: ph.kind,
      start: ph.start,
      end: ph.end,
    });
    cursor = ph.end;
  }

  if (cursor < text.length) {
    pushPlainRun(text.slice(cursor), cursor);
  }

  return rawTokens.map(tok => {
    if (tok.type !== 'space') return tok;
    const hasLeftContent = text.slice(0, tok.start).trim().length > 0;
    const hasRightContent = text.slice(tok.end).trim().length > 0;
    return { ...tok, sliceable: hasLeftContent && hasRightContent };
  });
}

/**
 * Synchronizes a part's `params` record with all valid placeholders currently
 * present in `part.text`.
 */
export function syncPartParams(part: TextPart): TextPart {
  const placeholders = parsePlaceholders(part.text);
  const nextParams: Record<string, ParamSpec> = {};
  let changed = false;

  for (const ph of placeholders) {
    if (ph.kind === 'invalid') continue;
    const existing = part.params[ph.name];
    if (existing) {
      if (existing.kind !== ph.kind) {
        nextParams[ph.name] = { ...existing, kind: ph.kind };
        changed = true;
      } else {
        nextParams[ph.name] = existing;
      }
    } else {
      nextParams[ph.name] = createDefaultParamSpec(ph.name, ph.kind);
      changed = true;
    }
  }

  if (
    !changed &&
    Object.keys(nextParams).length === Object.keys(part.params).length
  ) {
    return part;
  }

  return { ...part, params: nextParams };
}

/**
 * Slices a part strictly at a whitespace span `[spaceStart, spaceEnd)`.
 * Refuses to slice inside a word or when either side would be empty.
 * New slices are named `part_#` using the incrementing counter.
 */
export function slicePartAtSpace(
  parts: readonly TextPart[],
  partId: string,
  spaceStart: number,
  spaceEnd: number,
  counter: number,
): { parts: TextPart[]; newPartId: string; nextCounter: number } | null {
  const index = parts.findIndex(p => p.id === partId);
  if (index === -1) return null;

  const target = parts[index];
  if (spaceStart <= 0 || spaceEnd >= target.text.length || spaceStart >= spaceEnd) {
    return null;
  }

  const spaceText = target.text.slice(spaceStart, spaceEnd);
  if (!/^\s+$/.test(spaceText)) return null;

  const leftText = target.text.slice(0, spaceStart);
  const rightText = target.text.slice(spaceEnd);
  if (leftText.trim().length === 0 || rightText.trim().length === 0) {
    return null;
  }

  const { key: newKey, nextCounter } = nextPartKey(
    parts.map(p => p.key),
    counter,
  );
  const newPartId = makeId('part');

  const leftPart = syncPartParams({
    ...target,
    text: leftText,
    trailingSpace: spaceText,
    params: { ...target.params },
  });

  const rightPart = syncPartParams({
    id: newPartId,
    key: newKey,
    text: rightText,
    trailingSpace: target.trailingSpace,
    params: { ...target.params },
  });

  const next = [...parts];
  next.splice(index, 1, leftPart, rightPart);
  return { parts: next, newPartId, nextCounter };
}

/**
 * Merges a sliced part back into the previous part, restoring the exact
 * whitespace separator between them and combining their param options.
 */
export function mergePartWithPrevious(
  parts: readonly TextPart[],
  partId: string,
): { parts: TextPart[]; mergedPartId: string } | null {
  const index = parts.findIndex(p => p.id === partId);
  if (index <= 0) return null;

  const prev = parts[index - 1];
  const curr = parts[index];

  const merged = syncPartParams({
    ...prev,
    text: `${prev.text}${prev.trailingSpace}${curr.text}`,
    trailingSpace: curr.trailingSpace,
    params: { ...curr.params, ...prev.params },
  });

  const next = [...parts];
  next.splice(index - 1, 2, merged);
  return { parts: next, mergedPartId: merged.id };
}

const DEFAULT_PARAM_NAMES: Record<ParamKind, string> = {
  plain: 'name',
  number: 'amount',
  plural: 'count',
  date: 'date',
  list: 'items',
  enum: 'status',
};

function makeUniqueParamName(base: string, existing: Set<string>): string {
  const safeBase = PARAM_NAME_RE.test(base) ? base : 'param';
  if (!existing.has(safeBase)) return safeBase;
  let n = 2;
  while (existing.has(`${safeBase}${n}`)) n += 1;
  return `${safeBase}${n}`;
}

/**
 * Places a typed `ParseOptionType` placeholder at `[start, end)` inside a part.
 * When `start < end` (e.g. clicking a word), replaces that word and seeds the
 * sample/options from the replaced text. When `start === end` (clicking a
 * cursor slot), inserts the placeholder cleanly with sensible spacing.
 */
export function placeOptionInPart(
  part: TextPart,
  start: number,
  end: number,
  kind: ParamKind,
): { part: TextPart; paramName: string } {
  const safeStart = Math.max(0, Math.min(start, part.text.length));
  const safeEnd = Math.max(safeStart, Math.min(end, part.text.length));
  const replaced = part.text.slice(safeStart, safeEnd).trim();

  const existingNames = new Set(Object.keys(part.params));
  const paramName = makeUniqueParamName(DEFAULT_PARAM_NAMES[kind], existingNames);
  const spec = createDefaultParamSpec(paramName, kind);

  if (replaced.length > 0) {
    if (kind === 'plain') {
      spec.samples.plain = replaced;
    } else if (kind === 'number') {
      const cleaned = replaced.replace(/[^\d.-]/g, '');
      const parsed = Number(cleaned);
      if (cleaned.length > 0 && Number.isFinite(parsed)) {
        spec.samples.number = parsed;
      }
      if (replaced.includes('€')) {
        spec.number.style = 'currency';
        spec.number.currency = 'EUR';
      } else if (replaced.includes('$')) {
        spec.number.style = 'currency';
        spec.number.currency = 'USD';
      } else if (replaced.includes('%')) {
        spec.number.style = 'percent';
        if (cleaned.length > 0 && Number.isFinite(parsed)) {
          spec.samples.number = parsed > 1 ? parsed / 100 : parsed;
        }
      }
    } else if (kind === 'plural') {
      const numMatch = /-?\d+/.exec(replaced);
      if (numMatch) {
        spec.samples.plural = Math.max(0, Number(numMatch[0]));
      }
      const word = replaced.replace(/^-?\d+\s*/, '').trim();
      if (word) {
        spec.plural.forms.other = `{?} ${word}`;
        spec.plural.forms.one = `1 ${word.replace(/s$/i, '') || word}`;
        spec.plural.forms.zero = `no ${word}`;
      }
    } else if (kind === 'date') {
      const parsedDate = new Date(replaced);
      if (!Number.isNaN(parsedDate.getTime())) {
        spec.samples.date = parsedDate.toISOString().slice(0, 10);
      }
    } else if (kind === 'list') {
      const normalized = replaced
        .replace(/\s+(and|or|et|ou|y|o)\s+/gi, ', ')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      if (normalized.length > 0) {
        spec.samples.list = normalized.join(', ');
      }
    } else if (kind === 'enum') {
      const slug =
        replaced
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '') || 'custom';
      const existingKeys = new Set(spec.enum.entries.map(e => e.key));
      if (!existingKeys.has(slug)) {
        spec.enum.entries = [
          { id: makeId('enum'), key: slug, value: replaced },
          ...spec.enum.entries,
        ];
      }
      spec.samples.enum = slug;
    }
  }

  const token = kind === 'plain' ? `{${paramName}}` : `{${paramName}:${kind}}`;

  let nextText: string;
  if (safeStart === safeEnd) {
    const before = part.text.slice(0, safeStart);
    const after = part.text.slice(safeEnd);
    const padLeft = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
    const padRight = after.length > 0 && !/^\s/.test(after) ? ' ' : '';
    nextText = `${before}${padLeft}${token}${padRight}${after}`;
  } else {
    nextText = `${part.text.slice(0, safeStart)}${token}${part.text.slice(safeEnd)}`;
  }

  const updated = syncPartParams({
    ...part,
    text: nextText,
    params: { ...part.params, [paramName]: spec },
  });

  return { part: updated, paramName };
}

export function changeParamKindInPart(
  part: TextPart,
  paramName: string,
  nextKind: ParamKind,
): TextPart {
  const placeholders = parsePlaceholders(part.text);
  let nextText = '';
  let cursor = 0;

  for (const ph of placeholders) {
    if (ph.kind !== 'invalid' && ph.name === paramName) {
      nextText += part.text.slice(cursor, ph.start);
      nextText +=
        nextKind === 'plain' ? `{${paramName}}` : `{${paramName}:${nextKind}}`;
      cursor = ph.end;
    }
  }
  nextText += part.text.slice(cursor);

  const existing =
    part.params[paramName] ?? createDefaultParamSpec(paramName, nextKind);
  return syncPartParams({
    ...part,
    text: nextText,
    params: { ...part.params, [paramName]: { ...existing, kind: nextKind } },
  });
}

export function renameParamInPart(
  part: TextPart,
  oldName: string,
  rawNewName: string,
): TextPart | null {
  const newName = rawNewName.trim();
  if (!PARAM_NAME_RE.test(newName)) return null;
  if (newName === oldName) return part;
  if (part.params[newName]) return null;

  const placeholders = parsePlaceholders(part.text);
  let nextText = '';
  let cursor = 0;

  for (const ph of placeholders) {
    if (ph.kind !== 'invalid' && ph.name === oldName) {
      nextText += part.text.slice(cursor, ph.start);
      nextText += ph.kind === 'plain' ? `{${newName}}` : `{${newName}:${ph.kind}}`;
      cursor = ph.end;
    }
  }
  nextText += part.text.slice(cursor);

  const nextParams = { ...part.params };
  const existing = nextParams[oldName];
  delete nextParams[oldName];
  if (existing) {
    nextParams[newName] = { ...existing, name: newName };
  }

  return syncPartParams({ ...part, text: nextText, params: nextParams });
}

export function removeParamFromPart(part: TextPart, paramName: string): TextPart {
  const placeholders = parsePlaceholders(part.text);
  let nextText = '';
  let cursor = 0;

  for (const ph of placeholders) {
    if (ph.kind !== 'invalid' && ph.name === paramName) {
      nextText += part.text.slice(cursor, ph.start);
      cursor = ph.end;
    }
  }
  nextText += part.text.slice(cursor);
  // Collapse double spaces left after removal
  const cleaned = nextText.replace(/ {2,}/g, ' ').trim();

  const nextParams = { ...part.params };
  delete nextParams[paramName];

  return syncPartParams({ ...part, text: cleaned, params: nextParams });
}

function buildNumberFormatOptions(
  cfg: NumberOptionConfig,
): Intl.NumberFormatOptions {
  const opts: Intl.NumberFormatOptions = {
    style: cfg.style,
    useGrouping: cfg.useGrouping,
  };

  if (cfg.style === 'currency') {
    opts.currency = cfg.currency.trim().toUpperCase() || 'USD';
    opts.currencyDisplay = cfg.currencyDisplay;
  } else if (cfg.style === 'unit') {
    opts.unit = cfg.unit || 'kilometer';
  }

  if (cfg.notation !== 'standard') {
    opts.notation = cfg.notation;
  }

  const minFrac = cfg.minimumFractionDigits.trim();
  const maxFrac = cfg.maximumFractionDigits.trim();
  if (minFrac !== '' && Number.isInteger(Number(minFrac))) {
    opts.minimumFractionDigits = Math.max(0, Math.min(20, Number(minFrac)));
  }
  if (maxFrac !== '' && Number.isInteger(Number(maxFrac))) {
    const parsedMax = Math.max(0, Math.min(20, Number(maxFrac)));
    if (
      opts.minimumFractionDigits === undefined ||
      parsedMax >= opts.minimumFractionDigits
    ) {
      opts.maximumFractionDigits = parsedMax;
    }
  }

  return opts;
}

function buildDateFormatOptions(cfg: DateOptionConfig): Intl.DateTimeFormatOptions {
  const opts: Intl.DateTimeFormatOptions = {};

  if (cfg.mode === 'preset') {
    if (cfg.dateStyle) opts.dateStyle = cfg.dateStyle;
    if (cfg.timeStyle) opts.timeStyle = cfg.timeStyle;
  } else {
    if (cfg.weekday) opts.weekday = cfg.weekday;
    if (cfg.year) opts.year = cfg.year;
    if (cfg.month) opts.month = cfg.month;
    if (cfg.day) opts.day = cfg.day;
    if (cfg.hour) opts.hour = cfg.hour;
    if (cfg.minute) opts.minute = cfg.minute;
  }

  if (cfg.hour12 === 'true') opts.hour12 = true;
  if (cfg.hour12 === 'false') opts.hour12 = false;

  return opts;
}

function buildListFormatOptions(cfg: ListOptionConfig): ListFormatOptions {
  return {
    type: cfg.type,
    style: cfg.style,
    ...(cfg.localeMatcher !== 'best fit'
      ? { localeMatcher: cfg.localeMatcher }
      : {}),
  };
}

/**
 * Builds the exact `ParamOptions` object matching `@bemedev/i18n`'s
 * `ParseOptionType` for a single part template.
 */
export function buildPartOptions(
  part: TextPart,
  templateOverride?: string,
): ParamOptions {
  const placeholders = parsePlaceholders(templateOverride ?? part.text);
  const seen = new Set<string>();
  const options: ParamOptions = {};

  for (const ph of placeholders) {
    if (ph.kind === 'invalid' || ph.kind === 'plain' || seen.has(ph.name)) {
      continue;
    }
    seen.add(ph.name);
    const spec = part.params[ph.name] ?? createDefaultParamSpec(ph.name, ph.kind);

    switch (ph.kind) {
      case 'number': {
        options.number ??= {};
        options.number[ph.name] = buildNumberFormatOptions(spec.number);
        break;
      }
      case 'plural': {
        options.plural ??= {};
        const entry: NonNullable<ParamOptions['plural']>[string] = {
          other: spec.plural.forms.other.trim() || '{?}',
        };
        for (const rule of PLURAL_RULES) {
          if (rule === 'other') continue;
          const val = spec.plural.forms[rule].trim();
          if (val) entry[rule] = val;
        }
        if (spec.plural.type !== 'cardinal') {
          entry.type = spec.plural.type;
        }
        if (spec.plural.useFormatter) {
          entry.formatter = {
            notation: spec.plural.formatterNotation,
            useGrouping: spec.plural.formatterUseGrouping,
          };
        }
        options.plural[ph.name] = entry;
        break;
      }
      case 'date': {
        options.date ??= {};
        options.date[ph.name] = buildDateFormatOptions(spec.date);
        break;
      }
      case 'list': {
        options.list ??= {};
        options.list[ph.name] = buildListFormatOptions(spec.list);
        break;
      }
      case 'enum': {
        options.enum ??= {};
        const map: Record<string, string> = {};
        for (const item of spec.enum.entries) {
          const k = item.key.trim();
          if (k) map[k] = item.value;
        }
        if (Object.keys(map).length === 0) {
          map.default = 'Default';
        }
        options.enum[ph.name] = map;
        break;
      }
    }
  }

  return options;
}

export function buildPartRuntimeArgs(
  part: TextPart,
  templateOverride?: string,
): Record<string, unknown> {
  const placeholders = parsePlaceholders(templateOverride ?? part.text);
  const args: Record<string, unknown> = {};

  for (const ph of placeholders) {
    if (ph.kind === 'invalid' || ph.name in args) continue;
    const spec = part.params[ph.name] ?? createDefaultParamSpec(ph.name, ph.kind);

    switch (ph.kind) {
      case 'plain':
        args[ph.name] = spec.samples.plain;
        break;
      case 'number':
        args[ph.name] = Number.isFinite(spec.samples.number)
          ? spec.samples.number
          : 0;
        break;
      case 'plural':
        args[ph.name] = Number.isFinite(spec.samples.plural)
          ? spec.samples.plural
          : 0;
        break;
      case 'date': {
        const raw = spec.samples.date.trim();
        const parsed = new Date(
          raw.includes('T') ? raw : `${raw || '2026-12-26'}T12:00:00Z`,
        );
        args[ph.name] = Number.isNaN(parsed.getTime())
          ? new Date('2026-12-26T12:00:00Z')
          : parsed;
        break;
      }
      case 'list': {
        const items = spec.samples.list
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
        args[ph.name] = items.length > 0 ? items : ['Item'];
        break;
      }
      case 'enum': {
        const validEntries = spec.enum.entries.filter(e => e.key.trim().length > 0);
        const match = validEntries.find(e => e.key.trim() === spec.samples.enum);
        args[ph.name] = match
          ? match.key.trim()
          : (validEntries[0]?.key.trim() ?? 'default');
        break;
      }
    }
  }

  return args;
}

function setNestedKey(
  root: Record<string, unknown>,
  dottedKey: string,
  value: unknown,
) {
  const segments = dottedKey.split('.');
  let current = root;
  for (let i = 0; i < segments.length - 1; i++) {
    const seg = segments[i];
    if (
      typeof current[seg] !== 'object' ||
      current[seg] === null ||
      Array.isArray(current[seg])
    ) {
      current[seg] = {};
    }
    current = current[seg] as Record<string, unknown>;
  }
  current[segments[segments.length - 1]] = value;
}

/**
 * Builds and executes a real multi-locale `@bemedev/i18n` `create()` machine
 * using the base parts plus every added language's per-part translations.
 */
export function evaluatePartsWithI18n(
  parts: readonly TextPart[],
  languages: readonly string[],
  activeLocale: string,
  translations: LocaleTranslationsMap = {},
): EvaluatedPart[] {
  const baseLocale = languages[0] ?? 'en';
  const keyIssues = validatePartKeys(parts);
  const baseConfig: Record<string, unknown> = {};

  for (const part of parts) {
    if (keyIssues[part.id]) continue;
    const key = part.key.trim();
    const options = buildPartOptions(part);
    const placeholders = parsePlaceholders(part.text);
    const hasOptions = Object.keys(options).length > 0;
    const hasPlaceholders = placeholders.some(p => p.kind !== 'invalid');
    const leaf =
      hasOptions || hasPlaceholders
        ? (defineTranslation as any)(part.text, hasOptions ? options : undefined)
        : part.text;
    setNestedKey(baseConfig, key, leaf);
  }

  let machine: any = create(baseConfig as LanguageMessages, baseLocale);

  for (const lang of languages.slice(1)) {
    const langMap = translations[lang];
    if (!langMap) {
      machine = machine.provideTranslation(lang, {});
      continue;
    }

    const langConfig: Record<string, unknown> = {};
    for (const part of parts) {
      if (keyIssues[part.id]) continue;
      const override = langMap[part.id];
      if (override === undefined || override.trim().length === 0) continue;

      const key = part.key.trim();
      const options = buildPartOptions(part, override);
      const placeholders = parsePlaceholders(override);
      const hasOptions = Object.keys(options).length > 0;
      const hasPlaceholders = placeholders.some(p => p.kind !== 'invalid');
      const leaf =
        hasOptions || hasPlaceholders
          ? (defineTranslation as any)(override, hasOptions ? options : undefined)
          : override;
      setNestedKey(langConfig, key, leaf);
    }

    machine = machine.provideTranslation(lang, langConfig);
  }

  const effectiveLocale = languages.includes(activeLocale)
    ? activeLocale
    : baseLocale;

  return parts.map(part => {
    const key = part.key.trim();
    const issue = keyIssues[part.id];
    const override =
      effectiveLocale !== baseLocale
        ? translations[effectiveLocale]?.[part.id]
        : undefined;
    const hasOverride = override !== undefined && override.trim().length > 0;
    const activeTemplate = hasOverride ? override : part.text;
    const placeholders = parsePlaceholders(activeTemplate);
    const optionsObject = buildPartOptions(part, activeTemplate);
    const args = buildPartRuntimeArgs(part, activeTemplate);

    if (issue) {
      return {
        partId: part.id,
        key,
        trailingSpace: part.trailingSpace,
        keyIssue: issue,
        output: activeTemplate,
        isFallback: effectiveLocale !== baseLocale && !hasOverride,
        placeholders,
        optionsObject: optionsObject as Record<string, unknown>,
      };
    }

    try {
      const hasArgs = Object.keys(args).length > 0;
      const rendered = hasArgs
        ? machine.translate(key, args).to(effectiveLocale)
        : machine.translate(key).to(effectiveLocale);

      return {
        partId: part.id,
        key,
        trailingSpace: part.trailingSpace,
        output: String(rendered),
        isFallback: effectiveLocale !== baseLocale && !hasOverride,
        placeholders,
        optionsObject: optionsObject as Record<string, unknown>,
      };
    } catch (error) {
      return {
        partId: part.id,
        key,
        trailingSpace: part.trailingSpace,
        output: activeTemplate,
        isFallback: effectiveLocale !== baseLocale && !hasOverride,
        error: error instanceof Error ? error.message : String(error),
        placeholders,
        optionsObject: optionsObject as Record<string, unknown>,
      };
    }
  });
}

function serializeValue(val: unknown, indent: number): string {
  const pad = ' '.repeat(indent);
  const childPad = ' '.repeat(indent + 2);

  if (typeof val === 'string') return JSON.stringify(val);
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (val instanceof Date) {
    return `new Date(${JSON.stringify(val.toISOString())})`;
  }
  if (Array.isArray(val)) {
    return `[${val.map(v => serializeValue(v, indent)).join(', ')}]`;
  }
  if (val && typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return '{}';
    const lines = entries.map(([k, v]) => {
      const formattedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k)
        ? k
        : JSON.stringify(k);
      return `${childPad}${formattedKey}: ${serializeValue(v, indent + 2)},`;
    });
    return `{\n${lines.join('\n')}\n${pad}}`;
  }
  return 'undefined';
}

interface TreeLeaf {
  __leaf: true;
  text: string;
  options: ParamOptions;
}

function isTreeLeaf(value: unknown): value is TreeLeaf {
  return (
    typeof value === 'object' &&
    value !== null &&
    '__leaf' in value &&
    (value as TreeLeaf).__leaf === true
  );
}

function serializeConfigTree(node: Record<string, unknown>, indent: number): string {
  const pad = ' '.repeat(indent);
  const childPad = ' '.repeat(indent + 2);
  const entries = Object.entries(node);
  if (entries.length === 0) return '{}';

  const lines = entries.map(([k, v]) => {
    const formattedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k)
      ? k
      : JSON.stringify(k);
    if (isTreeLeaf(v)) {
      const hasOptions = Object.keys(v.options).length > 0;
      const hasPlaceholders = parsePlaceholders(v.text).some(
        p => p.kind !== 'invalid',
      );
      if (!hasOptions && !hasPlaceholders) {
        return `${childPad}${formattedKey}: ${JSON.stringify(v.text)},`;
      }
      if (!hasOptions) {
        return `${childPad}${formattedKey}: dt(${JSON.stringify(v.text)}),`;
      }
      return `${childPad}${formattedKey}: dt(${JSON.stringify(v.text)}, ${serializeValue(v.options, indent + 2)}),`;
    }
    return `${childPad}${formattedKey}: ${serializeConfigTree(v as Record<string, unknown>, indent + 2)},`;
  });

  return `{\n${lines.join('\n')}\n${pad}}`;
}

/**
 * Generates copy-pasteable `@bemedev/i18n` TypeScript code representing the
 * user's slices, `ParseOptionType` options, and added languages.
 */
export function generateMachineSnippet(
  parts: readonly TextPart[],
  languages: readonly string[],
  activeLocale: string,
  translations: LocaleTranslationsMap = {},
): string {
  const baseLocale = languages[0] ?? 'en';
  const issues = validatePartKeys(parts);
  const baseTree: Record<string, unknown> = {};
  const calls: string[] = [];

  for (const part of parts) {
    if (issues[part.id]) continue;
    const key = part.key.trim();
    const options = buildPartOptions(part);
    const args = buildPartRuntimeArgs(part);

    setNestedKey(baseTree, key, { __leaf: true, text: part.text, options });

    if (Object.keys(args).length > 0) {
      const inlineArgs = Object.entries(args)
        .map(([k, v]) => {
          const val =
            v instanceof Date
              ? `new Date('${v.toISOString().slice(0, 10)}')`
              : JSON.stringify(v);
          return `${k}: ${val}`;
        })
        .join(', ');
      calls.push(
        `custom.translate('${key}', { ${inlineArgs} }).to('${activeLocale}');`,
      );
    } else {
      calls.push(`custom.translate('${key}').to('${activeLocale}');`);
    }
  }

  let chain = `export const custom = create(\n  dt => (${serializeConfigTree(baseTree, 2)}),\n  '${baseLocale}',\n)`;

  for (const lang of languages.slice(1)) {
    const langTree: Record<string, unknown> = {};
    const langMap = translations[lang] ?? {};
    for (const part of parts) {
      if (issues[part.id]) continue;
      const override = langMap[part.id];
      if (!override || override.trim().length === 0) continue;
      const options = buildPartOptions(part, override);
      setNestedKey(langTree, part.key.trim(), {
        __leaf: true,
        text: override,
        options,
      });
    }
    chain += `\n  .provideTranslation('${lang}', dt => (${serializeConfigTree(langTree, 2)}))`;
  }

  return `import { create } from '@bemedev/i18n';\n\n${chain};\n\n// Live runtime calls\n${calls.join('\n')}`;
}
