import { useMemo, useSyncExternalStore } from 'react';
import type { ViewSource } from '../../contracts/view';
import {
  getViewRuntimeVersion,
  listViews,
  subscribeViewRuntime,
  type ViewRuntimeRecord,
} from './store';

export function useViews(source?: ViewSource): ViewRuntimeRecord[] {
  const version = useSyncExternalStore(
    subscribeViewRuntime,
    getViewRuntimeVersion,
    getViewRuntimeVersion,
  );
  return useMemo(() => listViews(source), [source, version]);
}
