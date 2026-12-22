import { useCallback, useState } from 'react';
import type { DocumentTabSaveEntry } from './workspaceControllerTypes';

export function useDocumentTabMeta() {
  const [dirtyMap, setDirtyMap] = useState<Record<string, boolean>>({});
  const [saveStateMap, setSaveStateMap] = useState<Record<string, DocumentTabSaveEntry>>({});
  const [externalTitles, setExternalTitles] = useState<Record<string, string>>({});

  const resetTabMeta = useCallback(() => {
    setDirtyMap({});
    setSaveStateMap({});
    setExternalTitles({});
  }, []);

  return {
    dirtyMap,
    setDirtyMap,
    saveStateMap,
    setSaveStateMap,
    externalTitles,
    setExternalTitles,
    resetTabMeta,
  };
}
