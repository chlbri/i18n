import { createMachine, type } from '@bemedev/app';

import {
  applyFullTextEdit,
  createEmptyParts,
  isValidLocaleTag,
  mergePartWithPrevious,
  placeOptionInPart,
  replaceBaseLanguage,
  slicePartAtSpace,
} from './engine';
import type { LocaleTranslationsMap, TextPart, TypedParamKind } from './types';

export type MachineNotice = {
  seq: number;
  kind: 'sliced' | 'merged' | 'placed' | 'langAdded';
  key?: string;
  param?: string;
  optionKind?: TypedParamKind;
  lang?: string;
};

export type OutputTab = 'live' | 'code';

export type HistorySnapshot = {
  parts: TextPart[];
  partCounter: number;
  languages: string[];
  translations: LocaleTranslationsMap;
};

export type TextInputContext = {
  parts: TextPart[];
  partCounter: number;
  selectedPartId?: string;
  translatePartId?: string;
  pendingKind?: TypedParamKind;
  openMenuParam?: string;
  languages: string[];
  activeLang: string;
  translations: LocaleTranslationsMap;
  outputTab: OutputTab;
  baseLangDropdownOpen: boolean;
  history: HistorySnapshot[];
  historyIndex: number;
  lastNotice?: MachineNotice;
};

const MAX_HISTORY = 100;

function makeSnapshot(
  parts: TextPart[],
  partCounter: number,
  languages: string[],
  translations: LocaleTranslationsMap,
): HistorySnapshot {
  return { parts, partCounter, languages, translations };
}

function pushHistory(
  context: TextInputContext,
  next: {
    parts?: TextPart[];
    partCounter?: number;
    languages?: string[];
    translations?: LocaleTranslationsMap;
  },
): { history: HistorySnapshot[]; historyIndex: number } {
  const snapshot = makeSnapshot(
    next.parts ?? context.parts,
    next.partCounter ?? context.partCounter,
    next.languages ?? context.languages,
    next.translations ?? context.translations,
  );
  // Truncate any forward entries when branching after a rewind
  const truncated = context.history.slice(0, context.historyIndex + 1);
  truncated.push(snapshot);
  const trimmed =
    truncated.length > MAX_HISTORY
      ? truncated.slice(truncated.length - MAX_HISTORY)
      : truncated;
  return { history: trimmed, historyIndex: trimmed.length - 1 };
}

function restoreSnapshot(
  context: TextInputContext,
  targetIndex: number,
): TextInputContext {
  const snap = context.history[targetIndex];
  if (!snap) return context;
  const nextSelected =
    context.selectedPartId && snap.parts.some(p => p.id === context.selectedPartId)
      ? context.selectedPartId
      : snap.parts[0]?.id;
  const nextTranslate =
    context.translatePartId && snap.parts.some(p => p.id === context.translatePartId)
      ? context.translatePartId
      : snap.parts[0]?.id;
  const nextActiveLang = snap.languages.includes(context.activeLang)
    ? context.activeLang
    : (snap.languages[0] ?? 'en');
  return {
    ...context,
    parts: snap.parts,
    partCounter: snap.partCounter,
    languages: snap.languages,
    translations: snap.translations,
    selectedPartId: nextSelected,
    translatePartId: nextTranslate,
    activeLang: nextActiveLang,
    pendingKind: undefined,
    openMenuParam: undefined,
    historyIndex: targetIndex,
  };
}

export function createInitialTextInputContext(): TextInputContext {
  const initialParts = createEmptyParts();
  const initialLanguages = ['en'];
  const initialTranslations: LocaleTranslationsMap = {};
  return {
    parts: initialParts,
    partCounter: 2,
    selectedPartId: undefined,
    translatePartId: undefined,
    pendingKind: undefined,
    openMenuParam: undefined,
    languages: initialLanguages,
    activeLang: 'en',
    translations: initialTranslations,
    outputTab: 'live',
    baseLangDropdownOpen: false,
    history: [makeSnapshot(initialParts, 2, initialLanguages, initialTranslations)],
    historyIndex: 0,
    lastNotice: undefined,
  };
}

export default createMachine(
  'playground-text-input',
  {
    initial: 'edit',
    states: {
      edit: {
        tags: ['editable'],
        on: {
          EDIT_TEXT: { actions: 'editText' },
          SET_BASE_LANG: { actions: 'setBaseLang' },
          TOGGLE_BASE_LANG_DROPDOWN: { actions: 'toggleBaseLangDropdown' },
          CLOSE_BASE_LANG_DROPDOWN: { actions: 'closeBaseLangDropdown' },
          SELECT_LANG: { actions: 'selectLang' },
          SET_OUTPUT_TAB: { actions: 'setOutputTab' },
          UNDO: { guards: 'canUndo', actions: 'undo' },
          REDO: { guards: 'canRedo', actions: 'redo' },
          TOGGLE_SLICE: { target: '/slice', actions: 'closeBaseLangDropdown' },
          TOGGLE_SELECT: {
            target: '/select/browsing',
            actions: ['closeBaseLangDropdown', 'ensureSelectedPart'],
          },
          TOGGLE_TRANSLATE: {
            target: '/translate/idle',
            actions: 'closeBaseLangDropdown',
          },
        },
      },
      slice: {
        tags: ['readonly', 'slicing'],
        on: {
          SLICE_SPACE: { actions: 'sliceAtSpace' },
          UNSLICE: { actions: 'unslicePart' },
          SET_BASE_LANG: { actions: 'setBaseLang' },
          TOGGLE_BASE_LANG_DROPDOWN: { actions: 'toggleBaseLangDropdown' },
          CLOSE_BASE_LANG_DROPDOWN: { actions: 'closeBaseLangDropdown' },
          SELECT_LANG: { actions: 'selectLang' },
          SET_OUTPUT_TAB: { actions: 'setOutputTab' },
          UNDO: { guards: 'canUndo', actions: 'undo' },
          REDO: { guards: 'canRedo', actions: 'redo' },
          TOGGLE_SLICE: { target: '/edit', actions: 'closeBaseLangDropdown' },
          TOGGLE_SELECT: {
            target: '/select/browsing',
            actions: ['closeBaseLangDropdown', 'ensureSelectedPart'],
          },
          TOGGLE_TRANSLATE: {
            target: '/translate/idle',
            actions: 'closeBaseLangDropdown',
          },
        },
      },
      select: {
        initial: 'browsing',
        tags: ['readonly', 'selecting'],
        exit: 'clearSelectTransient',
        on: {
          SET_BASE_LANG: { actions: 'setBaseLang' },
          TOGGLE_BASE_LANG_DROPDOWN: { actions: 'toggleBaseLangDropdown' },
          CLOSE_BASE_LANG_DROPDOWN: { actions: 'closeBaseLangDropdown' },
          SELECT_LANG: { actions: 'selectLang' },
          SET_OUTPUT_TAB: { actions: 'setOutputTab' },
          UNDO: { guards: 'canUndo', target: '/select/browsing', actions: 'undo' },
          REDO: { guards: 'canRedo', target: '/select/browsing', actions: 'redo' },
          TOGGLE_SELECT: { target: '/edit', actions: 'closeBaseLangDropdown' },
          TOGGLE_SLICE: { target: '/slice', actions: 'closeBaseLangDropdown' },
          TOGGLE_TRANSLATE: {
            target: '/translate/idle',
            actions: 'closeBaseLangDropdown',
          },
          RENAME_PART_KEY: { actions: 'renamePartKey' },
          UPDATE_PART: { actions: 'updatePart' },
          TOGGLE_MENU_PARAM: { actions: 'toggleMenuParam' },
          CLOSE_MENU: { actions: 'closeMenu' },
        },
        states: {
          browsing: {
            on: {
              SELECT_PART: { actions: 'selectPart' },
              ARM_OPTION: { target: '/select/placing', actions: 'armOption' },
            },
          },
          placing: {
            tags: ['placing'],
            on: {
              PLACE_OPTION: { target: '/select/browsing', actions: 'placeOption' },
              CANCEL_PLACE: {
                target: '/select/browsing',
                actions: 'clearPendingKind',
              },
              SELECT_PART: { target: '/select/browsing', actions: 'selectPart' },
              ARM_OPTION: [
                {
                  guards: 'isSamePendingKind',
                  target: '/select/browsing',
                  actions: 'clearPendingKind',
                },
                { actions: 'armOption' },
              ],
            },
          },
        },
      },
      translate: {
        initial: 'idle',
        tags: ['readonly', 'translating'],
        entry: 'ensureTranslatePart',
        on: {
          SELECT_LANG: { actions: 'selectLang' },
          SET_TRANSLATION: { actions: 'setTranslation' },
          SET_BASE_LANG: { actions: 'setBaseLang' },
          TOGGLE_BASE_LANG_DROPDOWN: { actions: 'toggleBaseLangDropdown' },
          CLOSE_BASE_LANG_DROPDOWN: { actions: 'closeBaseLangDropdown' },
          SET_OUTPUT_TAB: { actions: 'setOutputTab' },
          UNDO: { guards: 'canUndo', target: '/translate/idle', actions: 'undo' },
          REDO: { guards: 'canRedo', target: '/translate/idle', actions: 'redo' },
          TOGGLE_TRANSLATE: { target: '/edit', actions: 'closeBaseLangDropdown' },
          TOGGLE_SLICE: { target: '/slice', actions: 'closeBaseLangDropdown' },
          TOGGLE_SELECT: {
            target: '/select/browsing',
            actions: ['closeBaseLangDropdown', 'ensureSelectedPart'],
          },
        },
        states: {
          idle: {
            on: {
              TOGGLE_KEY_DROPDOWN: '/translate/pickingKey',
              TOGGLE_ADD_LANG: '/translate/addingLang',
            },
          },
          pickingKey: {
            tags: ['keyDropdownOpen'],
            on: {
              TOGGLE_KEY_DROPDOWN: '/translate/idle',
              CLOSE_TRANSLATE_OVERLAYS: '/translate/idle',
              TOGGLE_ADD_LANG: '/translate/addingLang',
              SELECT_TRANSLATE_PART: {
                target: '/translate/idle',
                actions: 'selectTranslatePart',
              },
            },
          },
          addingLang: {
            tags: ['addingLang'],
            on: {
              TOGGLE_ADD_LANG: '/translate/idle',
              CLOSE_TRANSLATE_OVERLAYS: '/translate/idle',
              TOGGLE_KEY_DROPDOWN: '/translate/pickingKey',
              ADD_LANG: {
                guards: 'canAddLang',
                target: '/translate/idle',
                actions: 'addLang',
              },
            },
          },
        },
      },
    },
  },
  {
    context: type(({ custom, optional }) => ({
      parts: custom<TextPart[]>(),
      partCounter: 'number',
      selectedPartId: optional('string'),
      translatePartId: optional('string'),
      pendingKind: optional(custom<TypedParamKind>()),
      openMenuParam: optional('string'),
      languages: custom<string[]>(),
      activeLang: 'string',
      translations: custom<LocaleTranslationsMap>(),
      outputTab: custom<OutputTab>(),
      baseLangDropdownOpen: 'boolean',
      history: custom<HistorySnapshot[]>(),
      historyIndex: 'number',
      lastNotice: optional(custom<MachineNotice>()),
    })),
    eventsMap: type(({ custom }) => ({
      EDIT_TEXT: { text: 'string' },
      SET_BASE_LANG: { lang: 'string' },
      TOGGLE_BASE_LANG_DROPDOWN: 'never',
      CLOSE_BASE_LANG_DROPDOWN: 'never',
      SET_OUTPUT_TAB: { tab: custom<OutputTab>() },
      UNDO: 'never',
      REDO: 'never',
      TOGGLE_SLICE: 'never',
      TOGGLE_SELECT: 'never',
      TOGGLE_TRANSLATE: 'never',
      SLICE_SPACE: { partId: 'string', start: 'number', end: 'number' },
      UNSLICE: { partId: 'string' },
      SELECT_PART: { partId: 'string' },
      RENAME_PART_KEY: { partId: 'string', key: 'string' },
      UPDATE_PART: { part: custom<TextPart>() },
      TOGGLE_MENU_PARAM: { paramName: 'string' },
      CLOSE_MENU: 'never',
      ARM_OPTION: { kind: custom<TypedParamKind>() },
      CANCEL_PLACE: 'never',
      PLACE_OPTION: {
        partId: 'string',
        start: 'number',
        end: 'number',
        kind: custom<TypedParamKind>(),
      },
      SELECT_LANG: { lang: 'string' },
      ADD_LANG: { lang: 'string' },
      SET_TRANSLATION: { lang: 'string', partId: 'string', value: 'string' },
      TOGGLE_KEY_DROPDOWN: 'never',
      TOGGLE_ADD_LANG: 'never',
      CLOSE_TRANSLATE_OVERLAYS: 'never',
      SELECT_TRANSLATE_PART: { partId: 'string' },
    })),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  guards: {
    canUndo: ({ context }) => context.historyIndex > 0,
    canRedo: ({ context }) => context.historyIndex < context.history.length - 1,
    isSamePendingKind: {
      ARM_OPTION: ({ context, payload }) => context.pendingKind === payload.kind,
    },
    canAddLang: {
      ADD_LANG: ({ context, payload }) => {
        const cleaned = payload.lang.trim();
        if (!isValidLocaleTag(cleaned)) return false;
        return !context.languages.some(
          l => l.toLowerCase() === cleaned.toLowerCase(),
        );
      },
    },
  },
  actions: {
    undo: assign(({ context }) =>
      restoreSnapshot(context, Math.max(0, context.historyIndex - 1)),
    ),

    redo: assign(({ context }) =>
      restoreSnapshot(
        context,
        Math.min(context.history.length - 1, context.historyIndex + 1),
      ),
    ),

    editText: assign({
      EDIT_TEXT: ({ context, payload }) => {
        const nextParts = applyFullTextEdit(context.parts, payload.text);
        const nextSelected =
          context.selectedPartId &&
          nextParts.some(p => p.id === context.selectedPartId)
            ? context.selectedPartId
            : nextParts[0]?.id;
        const nextTranslate =
          context.translatePartId &&
          nextParts.some(p => p.id === context.translatePartId)
            ? context.translatePartId
            : nextParts[0]?.id;
        return {
          ...context,
          parts: nextParts,
          selectedPartId: nextSelected,
          translatePartId: nextTranslate,
          ...pushHistory(context, { parts: nextParts }),
        };
      },
    }),

    setOutputTab: assign({
      SET_OUTPUT_TAB: ({ context, payload }) => ({
        ...context,
        outputTab: payload.tab,
      }),
    }),

    setBaseLang: assign({
      SET_BASE_LANG: ({ context, payload }) => {
        const prevBase = context.languages[0] ?? 'en';
        const nextLanguages = replaceBaseLanguage(context.languages, payload.lang);
        const nextActive =
          context.activeLang === prevBase
            ? (nextLanguages[0] ?? 'en')
            : context.activeLang;
        return {
          ...context,
          languages: nextLanguages,
          activeLang: nextActive,
          baseLangDropdownOpen: false,
          ...pushHistory(context, { languages: nextLanguages }),
        };
      },
    }),

    toggleBaseLangDropdown: assign(
      'baseLangDropdownOpen',
      ({ context }) => !context.baseLangDropdownOpen,
    ),

    closeBaseLangDropdown: assign('baseLangDropdownOpen', () => false),

    sliceAtSpace: assign({
      SLICE_SPACE: ({ context, payload }) => {
        const res = slicePartAtSpace(
          context.parts,
          payload.partId,
          payload.start,
          payload.end,
          context.partCounter,
        );
        if (!res) return context;
        const created = res.parts.find(p => p.id === res.newPartId);
        return {
          ...context,
          parts: res.parts,
          partCounter: res.nextCounter,
          ...pushHistory(context, {
            parts: res.parts,
            partCounter: res.nextCounter,
          }),
          lastNotice: created
            ? {
                seq: (context.lastNotice?.seq ?? 0) + 1,
                kind: 'sliced',
                key: created.key,
              }
            : context.lastNotice,
        };
      },
    }),

    unslicePart: assign({
      UNSLICE: ({ context, payload }) => {
        const merged = mergePartWithPrevious(context.parts, payload.partId);
        if (!merged) return context;
        const target = merged.parts.find(p => p.id === merged.mergedPartId);
        const nextSelected =
          context.selectedPartId &&
          merged.parts.some(p => p.id === context.selectedPartId)
            ? context.selectedPartId
            : merged.parts[0]?.id;
        const nextTranslate =
          context.translatePartId &&
          merged.parts.some(p => p.id === context.translatePartId)
            ? context.translatePartId
            : merged.parts[0]?.id;
        return {
          ...context,
          parts: merged.parts,
          selectedPartId: nextSelected,
          translatePartId: nextTranslate,
          ...pushHistory(context, { parts: merged.parts }),
          lastNotice: target
            ? {
                seq: (context.lastNotice?.seq ?? 0) + 1,
                kind: 'merged',
                key: target.key,
              }
            : context.lastNotice,
        };
      },
    }),

    ensureSelectedPart: assign(({ context }) => {
      if (
        context.selectedPartId &&
        context.parts.some(p => p.id === context.selectedPartId)
      ) {
        return context;
      }
      return { ...context, selectedPartId: context.parts[0]?.id };
    }),

    ensureTranslatePart: assign(({ context }) => {
      if (
        context.translatePartId &&
        context.parts.some(p => p.id === context.translatePartId)
      ) {
        return context;
      }
      return { ...context, translatePartId: context.parts[0]?.id };
    }),

    selectTranslatePart: assign({
      SELECT_TRANSLATE_PART: ({ context, payload }) => ({
        ...context,
        translatePartId: payload.partId,
      }),
    }),

    selectPart: assign({
      SELECT_PART: ({ context, payload }) => ({
        ...context,
        selectedPartId: payload.partId,
        pendingKind: undefined,
        openMenuParam: undefined,
      }),
    }),

    renamePartKey: assign({
      RENAME_PART_KEY: ({ context, payload }) => {
        const nextParts = context.parts.map(p =>
          p.id === payload.partId ? { ...p, key: payload.key } : p,
        );
        return {
          ...context,
          parts: nextParts,
          ...pushHistory(context, { parts: nextParts }),
        };
      },
    }),

    updatePart: assign({
      UPDATE_PART: ({ context, payload }) => {
        const nextParts = context.parts.map(p =>
          p.id === payload.part.id ? payload.part : p,
        );
        return {
          ...context,
          parts: nextParts,
          ...pushHistory(context, { parts: nextParts }),
        };
      },
    }),

    toggleMenuParam: assign({
      TOGGLE_MENU_PARAM: ({ context, payload }) => ({
        ...context,
        openMenuParam:
          context.openMenuParam === payload.paramName
            ? undefined
            : payload.paramName,
      }),
    }),

    closeMenu: assign('openMenuParam', () => undefined),

    armOption: assign({
      ARM_OPTION: ({ context, payload }) => ({
        ...context,
        pendingKind: payload.kind,
        openMenuParam: undefined,
      }),
    }),

    clearPendingKind: assign('pendingKind', () => undefined),

    clearSelectTransient: assign(({ context }) => ({
      ...context,
      pendingKind: undefined,
      openMenuParam: undefined,
    })),

    placeOption: assign({
      PLACE_OPTION: ({ context, payload }) => {
        const target = context.parts.find(p => p.id === payload.partId);
        if (!target) return { ...context, pendingKind: undefined };
        const { part: updated, paramName } = placeOptionInPart(
          target,
          payload.start,
          payload.end,
          payload.kind,
        );
        const nextParts = context.parts.map(p =>
          p.id === updated.id ? updated : p,
        );
        return {
          ...context,
          parts: nextParts,
          pendingKind: undefined,
          openMenuParam: paramName,
          ...pushHistory(context, { parts: nextParts }),
          lastNotice: {
            seq: (context.lastNotice?.seq ?? 0) + 1,
            kind: 'placed',
            param: paramName,
            optionKind: payload.kind,
            key: updated.key,
          },
        };
      },
    }),

    selectLang: assign({
      SELECT_LANG: ({ context, payload }) => ({
        ...context,
        activeLang: payload.lang,
      }),
    }),

    addLang: assign({
      ADD_LANG: ({ context, payload }) => {
        const cleaned = payload.lang.trim();
        const nextLanguages = [...context.languages, cleaned];
        return {
          ...context,
          languages: nextLanguages,
          activeLang: cleaned,
          ...pushHistory(context, { languages: nextLanguages }),
          lastNotice: {
            seq: (context.lastNotice?.seq ?? 0) + 1,
            kind: 'langAdded',
            lang: cleaned,
          },
        };
      },
    }),

    setTranslation: assign({
      SET_TRANSLATION: ({ context, payload }) => {
        const nextTranslations: LocaleTranslationsMap = {
          ...context.translations,
          [payload.lang]: {
            ...(context.translations[payload.lang] ?? {}),
            [payload.partId]: payload.value,
          },
        };
        return {
          ...context,
          translations: nextTranslations,
          ...pushHistory(context, { translations: nextTranslations }),
        };
      },
    }),
  },
}));
