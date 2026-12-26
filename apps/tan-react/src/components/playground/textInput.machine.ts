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

export type TextInputContext = {
  parts: TextPart[];
  partCounter: number;
  selectedPartId: string | undefined;
  pendingKind: TypedParamKind | undefined;
  openMenuParam: string | undefined;
  languages: string[];
  activeLang: string;
  translations: LocaleTranslationsMap;
  lastNotice: MachineNotice | undefined;
};

export function createInitialTextInputContext(): TextInputContext {
  return {
    parts: createEmptyParts(),
    partCounter: 2,
    selectedPartId: undefined,
    pendingKind: undefined,
    openMenuParam: undefined,
    languages: ['en'],
    activeLang: 'en',
    translations: {},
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
          SELECT_LANG: { actions: 'selectLang' },
          TOGGLE_SLICE: '/slice',
          TOGGLE_SELECT: {
            target: '/select/browsing',
            actions: 'ensureSelectedPart',
          },
          TOGGLE_TRANSLATE: '/translate',
        },
      },
      slice: {
        tags: ['readonly', 'slicing'],
        on: {
          SLICE_SPACE: { actions: 'sliceAtSpace' },
          UNSLICE: { actions: 'unslicePart' },
          SET_BASE_LANG: { actions: 'setBaseLang' },
          SELECT_LANG: { actions: 'selectLang' },
          TOGGLE_SLICE: '/edit',
          TOGGLE_SELECT: {
            target: '/select/browsing',
            actions: 'ensureSelectedPart',
          },
          TOGGLE_TRANSLATE: '/translate',
        },
      },
      select: {
        initial: 'browsing',
        tags: ['readonly', 'selecting'],
        exit: 'clearSelectTransient',
        on: {
          SET_BASE_LANG: { actions: 'setBaseLang' },
          SELECT_LANG: { actions: 'selectLang' },
          TOGGLE_SELECT: '/edit',
          TOGGLE_SLICE: '/slice',
          TOGGLE_TRANSLATE: '/translate',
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
        tags: ['readonly', 'translating'],
        on: {
          SELECT_LANG: { actions: 'selectLang' },
          ADD_LANG: { guards: 'canAddLang', actions: 'addLang' },
          SET_TRANSLATION: { actions: 'setTranslation' },
          SET_BASE_LANG: { actions: 'setBaseLang' },
          TOGGLE_TRANSLATE: '/edit',
          TOGGLE_SLICE: '/slice',
          TOGGLE_SELECT: {
            target: '/select/browsing',
            actions: 'ensureSelectedPart',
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
      pendingKind: optional(custom<TypedParamKind>()),
      openMenuParam: optional('string'),
      languages: custom<string[]>(),
      activeLang: 'string',
      translations: custom<LocaleTranslationsMap>(),
      lastNotice: optional(custom<MachineNotice>()),
    })),
    eventsMap: type(({ custom }) => ({
      EDIT_TEXT: { text: 'string' },
      SET_BASE_LANG: { lang: 'string' },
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
    })),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  guards: {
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
    editText: assign({
      EDIT_TEXT: ({ context, payload }) => {
        const nextParts = applyFullTextEdit(context.parts, payload.text);
        const nextSelected =
          context.selectedPartId &&
          nextParts.some(p => p.id === context.selectedPartId)
            ? context.selectedPartId
            : nextParts[0]?.id;
        return { ...context, parts: nextParts, selectedPartId: nextSelected };
      },
    }),

    setBaseLang: assign({
      SET_BASE_LANG: ({ context, payload }) => {
        const prevBase = context.languages[0] ?? 'en';
        const nextLanguages = replaceBaseLanguage(context.languages, payload.lang);
        const nextActive =
          context.activeLang === prevBase
            ? (nextLanguages[0] ?? 'en')
            : context.activeLang;
        return { ...context, languages: nextLanguages, activeLang: nextActive };
      },
    }),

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
        return {
          ...context,
          parts: merged.parts,
          selectedPartId: nextSelected,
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

    selectPart: assign({
      SELECT_PART: ({ context, payload }) => ({
        ...context,
        selectedPartId: payload.partId,
        pendingKind: undefined,
        openMenuParam: undefined,
      }),
    }),

    renamePartKey: assign({
      RENAME_PART_KEY: ({ context, payload }) => ({
        ...context,
        parts: context.parts.map(p =>
          p.id === payload.partId ? { ...p, key: payload.key } : p,
        ),
      }),
    }),

    updatePart: assign({
      UPDATE_PART: ({ context, payload }) => ({
        ...context,
        parts: context.parts.map(p => (p.id === payload.part.id ? payload.part : p)),
      }),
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
        return {
          ...context,
          parts: context.parts.map(p => (p.id === updated.id ? updated : p)),
          pendingKind: undefined,
          openMenuParam: paramName,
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
        return {
          ...context,
          languages: [...context.languages, cleaned],
          activeLang: cleaned,
          lastNotice: {
            seq: (context.lastNotice?.seq ?? 0) + 1,
            kind: 'langAdded',
            lang: cleaned,
          },
        };
      },
    }),

    setTranslation: assign({
      SET_TRANSLATION: ({ context, payload }) => ({
        ...context,
        translations: {
          ...context.translations,
          [payload.lang]: {
            ...(context.translations[payload.lang] ?? {}),
            [payload.partId]: payload.value,
          },
        },
      }),
    }),
  },
}));
