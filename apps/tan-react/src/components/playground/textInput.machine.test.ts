import { describe, expect, test } from 'vite-plus/test';

import { createTextInputService } from './textInput.service';

describe('#01 => textInputMachine lifecycle', () => {
  const service = createTextInputService();

  test('#00 => start service', () => {
    service.start();
  });

  test('#01 => initial state is edit', () => expect(service.value).toBe('edit'));

  test('#02 => initial base language is en', () => {
    expect(service.context.languages).toEqual(['en']);
  });

  describe('#03 => edit text and switch base language', () => {
    test('#01 => send EDIT_TEXT', () => {
      service.send({ type: 'EDIT_TEXT', payload: { text: 'Total 149.95$' } });
    });

    test('#02 => part_1 holds typed text', () => {
      expect(service.context.parts[0].text).toBe('Total 149.95$');
    });

    test('#03 => send SET_BASE_LANG', () => {
      service.send({ type: 'SET_BASE_LANG', payload: { lang: 'fr-FR' } });
    });

    test('#04 => base language updated to fr-FR', () => {
      expect(service.context.languages[0]).toBe('fr-FR');
    });

    test('#05 => activeLang follows base language', () => {
      expect(service.context.activeLang).toBe('fr-FR');
    });
  });

  describe('#04 => slice and unslice in slice state', () => {
    test('#01 => toggle into slice state', () => {
      service.send('TOGGLE_SLICE');
    });

    test('#02 => state value is slice', () => expect(service.value).toBe('slice'));

    test('#03 => slice at space offset', () => {
      const id = service.context.parts[0].id;
      service.send({
        type: 'SLICE_SPACE',
        payload: { partId: id, start: 5, end: 6 },
      });
    });

    test('#04 => produces two parts', () => {
      expect(service.context.parts).toHaveLength(2);
    });

    test('#05 => second part defaults to part_2', () => {
      expect(service.context.parts[1].key).toBe('part_2');
    });
  });

  describe('#05 => select part, arm option, and place option', () => {
    test('#01 => toggle into select state', () => {
      service.send('TOGGLE_SELECT');
    });

    test('#02 => enters select.browsing', () => {
      expect(service.value).toEqual({ select: 'browsing' });
    });

    test('#03 => select part_2', () => {
      service.send({
        type: 'SELECT_PART',
        payload: { partId: service.context.parts[1].id },
      });
    });

    test('#04 => arm number option', () => {
      service.send({ type: 'ARM_OPTION', payload: { kind: 'number' } });
    });

    test('#05 => enters select.placing', () => {
      expect(service.value).toEqual({ select: 'placing' });
    });

    test('#06 => place number option on word', () => {
      service.send({
        type: 'PLACE_OPTION',
        payload: {
          partId: service.context.parts[1].id,
          start: 0,
          end: 7,
          kind: 'number',
        },
      });
    });

    test('#07 => returns to select.browsing', () => {
      expect(service.value).toEqual({ select: 'browsing' });
    });

    test('#08 => opens floating menu for placed param', () => {
      expect(service.context.openMenuParam).toBe('amount');
    });

    test('#09 => replaces word with typed placeholder', () => {
      expect(service.context.parts[1].text).toBe('{amount:number}');
    });
  });

  describe('#06 => translate state with add-only languages', () => {
    test('#01 => toggle into translate state', () => {
      service.send('TOGGLE_TRANSLATE');
    });

    test('#02 => state value is translate', () => {
      expect(service.value).toBe('translate');
    });

    test('#03 => clears floating menu on select exit', () => {
      expect(service.context.openMenuParam).toBeUndefined();
    });

    test('#04 => rejects invalid language tag', () => {
      service.send({ type: 'ADD_LANG', payload: { lang: 'bad tag' } });
    });

    test('#05 => languages list unchanged', () => {
      expect(service.context.languages).toEqual(['fr-FR']);
    });

    test('#06 => adds valid es-ES language', () => {
      service.send({ type: 'ADD_LANG', payload: { lang: 'es-ES' } });
    });

    test('#07 => languages list contains es-ES', () => {
      expect(service.context.languages).toEqual(['fr-FR', 'es-ES']);
    });

    test('#08 => sets Spanish translation for part_1', () => {
      service.send({
        type: 'SET_TRANSLATION',
        payload: {
          lang: 'es-ES',
          partId: service.context.parts[0].id,
          value: 'Total',
        },
      });
    });

    test('#09 => stores translation in context', () => {
      const p1 = service.context.parts[0].id;
      expect(service.context.translations['es-ES']?.[p1]).toBe('Total');
    });
  });

  describe('#07 => switching active language outside translate state', () => {
    test('#01 => return to edit state', () => {
      service.send('TOGGLE_TRANSLATE');
    });

    test('#02 => state value is edit', () => expect(service.value).toBe('edit'));

    test('#03 => select fr-FR from result panel', () => {
      service.send({ type: 'SELECT_LANG', payload: { lang: 'fr-FR' } });
    });

    test('#04 => activeLang switches to fr-FR', () => {
      expect(service.context.activeLang).toBe('fr-FR');
    });

    test('#05 => select es-ES from result panel', () => {
      service.send({ type: 'SELECT_LANG', payload: { lang: 'es-ES' } });
    });

    test('#06 => activeLang switches to es-ES', () => {
      expect(service.context.activeLang).toBe('es-ES');
    });
  });

  test('#08 => stop service', () => {
    service.stop();
  });
});
