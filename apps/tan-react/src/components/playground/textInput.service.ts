import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { useEffect } from 'react';

import textInputMachine, {
  createInitialTextInputContext,
} from './textInput.machine';

export type TextInputService = SyncInterpreterFrom<typeof textInputMachine>;

export function createTextInputService(): TextInputService {
  return interpret(textInputMachine, { context: createInitialTextInputContext() });
}

export function useStartMachine(service: TextInputService): void {
  useEffect(() => {
    service.start();
    return () => {
      service.stop();
    };
  }, [service]);
}
