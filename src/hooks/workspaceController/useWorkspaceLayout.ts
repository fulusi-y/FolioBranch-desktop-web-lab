import { useEffect, useRef, useState } from 'react';
import {
  EVT_LAYOUT_RESET,
  loadLayout,
  saveLayout,
  useWorkspaceShellPref,
  type PersistedLayout,
  type SettingsSection,
} from '../usePrefs';

interface UseWorkspaceLayoutOptions {
  resetTabMeta: () => void;
}

export function useWorkspaceLayout({ resetTabMeta }: UseWorkspaceLayoutOptions) {
  const [shellId] = useWorkspaceShellPref();
  const [layout, setLayout] = useState<PersistedLayout>(() => loadLayout());
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('general');
  const [zenMode, setZenMode] = useState(false);
  const [memoLabelPreset, setMemoLabelPreset] = useState<string | null>(null);
  const [notesLabelPreset, setNotesLabelPreset] = useState<string | null>(null);

  const shellIdRef = useRef(shellId);
  shellIdRef.current = shellId;
  const lastDocTabKeyRef = useRef<string | null>(null);

  useEffect(() => {
    saveLayout(layout);
  }, [layout]);

  // "Restore defaults" clears the persisted layout. Re-read it so the next
  // save effect writes defaults instead of resurrecting the old tabs.
  useEffect(() => {
    const reset = () => {
      setZenMode(false);
      resetTabMeta();
      setLayout(loadLayout());
    };
    window.addEventListener(EVT_LAYOUT_RESET, reset);
    return () => window.removeEventListener(EVT_LAYOUT_RESET, reset);
  }, [resetTabMeta]);

  useEffect(() => {
    if (layout.activeTab.startsWith('doc:')) {
      lastDocTabKeyRef.current = layout.activeTab;
    }
  }, [layout.activeTab]);

  return {
    shellId,
    shellIdRef,
    layout,
    setLayout,
    settingsSection,
    setSettingsSection,
    zenMode,
    setZenMode,
    memoLabelPreset,
    setMemoLabelPreset,
    notesLabelPreset,
    setNotesLabelPreset,
    lastDocTabKeyRef,
  };
}

export type WorkspaceLayoutState = ReturnType<typeof useWorkspaceLayout>;
