import { useMemo, useSyncExternalStore } from 'react';
import {
  getAIRuntimeVersion,
  listAIActions,
  subscribeAIRuntime,
  type AIActionRecord,
} from './store';

export function useAIActions(): AIActionRecord[] {
  const version = useSyncExternalStore(
    subscribeAIRuntime,
    getAIRuntimeVersion,
    getAIRuntimeVersion,
  );
  return useMemo(() => listAIActions(), [version]);
}
