import { useCallback, useEffect } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import {
  EVT_OPEN_SETTINGS,
  EVT_OPEN_SPACE,
  type ClosableSpaceView,
  type MainNavView,
  type PersistedLayout,
  type SettingsSection,
} from '../usePrefs';
import type { LabelDTO } from '../../lib/gitkeep';

interface UseWorkspaceNavigationOptions {
  setLayout: Dispatch<SetStateAction<PersistedLayout>>;
  setZenMode: Dispatch<SetStateAction<boolean>>;
  setSettingsSection: Dispatch<SetStateAction<SettingsSection>>;
  setNotesLabelPreset: Dispatch<SetStateAction<string | null>>;
  setMemoLabelPreset: Dispatch<SetStateAction<string | null>>;
  lastDocTabKeyRef: MutableRefObject<string | null>;
}

export function useWorkspaceNavigation({
  setLayout,
  setZenMode,
  setSettingsSection,
  setNotesLabelPreset,
  setMemoLabelPreset,
  lastDocTabKeyRef,
}: UseWorkspaceNavigationOptions) {
  const selectSpace = useCallback((view: MainNavView) => {
    setZenMode(false);
    setLayout((prev) => {
      let nextOpenSpaces = prev.openSpaceTabs;
      if (view !== 'today' && !prev.openSpaceTabs.includes(view as ClosableSpaceView)) {
        nextOpenSpaces = [...prev.openSpaceTabs, view as ClosableSpaceView];
      }
      return { ...prev, openSpaceTabs: nextOpenSpaces, activeTab: view };
    });
  }, []);

  const enterNotesWorkspace = useCallback(() => {
    setZenMode(false);
    setLayout((prev) => {
      const isAlreadyNotesMode = prev.activeTab === 'notes' || prev.activeTab.startsWith('doc:');
      if (isAlreadyNotesMode) {
        return { ...prev, sidebarCollapsed: !prev.sidebarCollapsed };
      }
      const preferredKey =
        lastDocTabKeyRef.current && prev.extraTabs.some((t) => t.key === lastDocTabKeyRef.current)
          ? lastDocTabKeyRef.current
          : prev.extraTabs[prev.extraTabs.length - 1]?.key ?? 'notes';
      return {
        ...prev,
        activeTab: preferredKey,
        sidebarCollapsed: false,
      };
    });
  }, []);

  const openLabelFilter = useCallback(
    (label: LabelDTO) => {
      const hasNotes = (label.docCount ?? 0) > 0;
      const hasMemos = (label.memoCount ?? 0) > 0;
      if (hasNotes || !hasMemos) {
        setMemoLabelPreset(null);
        setNotesLabelPreset(label.id);
        selectSpace('notes');
      } else {
        setNotesLabelPreset(null);
        setMemoLabelPreset(label.id);
        selectSpace('memo');
      }
    },
    [selectSpace, setNotesLabelPreset, setMemoLabelPreset],
  );

  const closeSpaceTab = useCallback((space: ClosableSpaceView) => {
    setZenMode(false);
    setLayout((prev) => {
      const idx = prev.openSpaceTabs.indexOf(space);
      if (idx === -1) return prev;
      const nextSpaces = prev.openSpaceTabs.filter((s) => s !== space);
      let nextActive = prev.activeTab;
      if (prev.activeTab === space) {
        if (nextSpaces[idx]) nextActive = nextSpaces[idx];
        else if (nextSpaces[idx - 1]) nextActive = nextSpaces[idx - 1];
        else if (prev.extraTabs.length > 0) nextActive = prev.extraTabs[0].key;
        else nextActive = 'today';
      }
      return { ...prev, openSpaceTabs: nextSpaces, activeTab: nextActive };
    });
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const sec = (e as CustomEvent<{ section?: SettingsSection }>).detail?.section ?? 'general';
      setSettingsSection(sec);
      selectSpace('settings');
    };
    window.addEventListener(EVT_OPEN_SETTINGS, handler);
    return () => window.removeEventListener(EVT_OPEN_SETTINGS, handler);
  }, [selectSpace]);

  useEffect(() => {
    const handler = (event: Event) => {
      const view = (event as CustomEvent<MainNavView>).detail;
      if (view) selectSpace(view);
    };
    window.addEventListener(EVT_OPEN_SPACE, handler);
    return () => window.removeEventListener(EVT_OPEN_SPACE, handler);
  }, [selectSpace]);

  const selectFolder = useCallback((folderId: string) => {
    setZenMode(false);
    setLayout((prev) => {
      const nextSpaces = prev.openSpaceTabs.includes('notes')
        ? prev.openSpaceTabs
        : [...prev.openSpaceTabs, 'notes' as ClosableSpaceView];
      return { ...prev, openSpaceTabs: nextSpaces, activeTab: 'notes', selectedFolderId: folderId };
    });
  }, []);

  return {
    selectSpace,
    enterNotesWorkspace,
    openLabelFilter,
    closeSpaceTab,
    selectFolder,
  };
}
