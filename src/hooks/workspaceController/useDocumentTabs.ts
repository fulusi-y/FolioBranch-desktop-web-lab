import { useCallback, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { NoteDetailDTO, NoteListItemDTO } from '../../lib/gitkeep';
import { EVT_OPEN_NOTE_REF } from '../../components/ui/editor/mentionStore';
import type { PersistedLayout, WorkspaceTabMeta } from '../usePrefs';
import type { DocumentSaveState } from '../useMarkdownDocument';
import type { DocumentTabSaveEntry } from './workspaceControllerTypes';

interface UseDocumentTabsOptions {
  setLayout: Dispatch<SetStateAction<PersistedLayout>>;
  guardSampleWorkspace: () => boolean;
  allNotes: NoteListItemDTO[];
  archivedNotes: NoteListItemDTO[];
  setDirtyMap: Dispatch<SetStateAction<Record<string, boolean>>>;
  setSaveStateMap: Dispatch<SetStateAction<Record<string, DocumentTabSaveEntry>>>;
  setExternalTitles: Dispatch<SetStateAction<Record<string, string>>>;
  setActiveMemoId: Dispatch<SetStateAction<string | null>>;
}

export function useDocumentTabs({
  setLayout,
  guardSampleWorkspace,
  allNotes,
  archivedNotes,
  setDirtyMap,
  setSaveStateMap,
  setExternalTitles,
  setActiveMemoId,
}: UseDocumentTabsOptions) {
  const openNoteTab = useCallback(
    (noteId: string, openTimeline = false) => {
      const key = `doc:${noteId}`;
      const existing = [...allNotes, ...archivedNotes].find((n) => n.id === noteId);
      setLayout((prev) => {
        const already = prev.extraTabs.find(
          (t) => t.noteId === noteId || t.key === key
        );
        if (already) return { ...prev, activeTab: already.key };
        const meta: WorkspaceTabMeta = {
          key,
          noteId,
          title: existing?.displayTitle || '加载中…',
          openTimeline,
        };
        return { ...prev, extraTabs: [...prev.extraTabs, meta], activeTab: key };
      });
    },
    [allNotes, archivedNotes]
  );

  useEffect(() => {
    const onOpenRef = (e: Event) => {
      const noteId = (e as CustomEvent<{ noteId?: string }>).detail?.noteId;
      if (!noteId) return;
      const found = [...allNotes, ...archivedNotes].find((n) => n.id === noteId);
      if (found?.type === 'memo') {
        setActiveMemoId(found.id);
      } else {
        openNoteTab(noteId);
      }
    };
    window.addEventListener(EVT_OPEN_NOTE_REF, onOpenRef);
    return () => window.removeEventListener(EVT_OPEN_NOTE_REF, onOpenRef);
  }, [allNotes, archivedNotes, openNoteTab]);

  const createDraftNoteTab = useCallback((folderId: string | null = null) => {
    if (!guardSampleWorkspace()) return;
    const key = `doc:draft-${Date.now()}`;
    setLayout((prev) => ({
      ...prev,
      extraTabs: [...prev.extraTabs, { key, noteId: null, title: '新笔记草稿', folderId }],
      activeTab: key,
    }));
  }, [guardSampleWorkspace]);

  const handleNoteBound = useCallback((tabKey: string, created: NoteDetailDTO) => {
    setLayout((prev) => ({
      ...prev,
      extraTabs: prev.extraTabs.map((t) =>
        t.key === tabKey ? { ...t, noteId: created.id, title: created.displayTitle } : t
      ),
    }));
  }, []);

  const handleTitleSync = useCallback((tabKey: string, displayTitle: string, isDirty: boolean) => {
    setDirtyMap((prev) => (prev[tabKey] === isDirty ? prev : { ...prev, [tabKey]: isDirty }));
    setLayout((prev) => {
      const target = prev.extraTabs.find((t) => t.key === tabKey);
      if (!target || target.title === displayTitle) return prev;
      return {
        ...prev,
        extraTabs: prev.extraTabs.map((t) => (t.key === tabKey ? { ...t, title: displayTitle } : t)),
      };
    });
  }, []);

  const handleSaveState = useCallback(
    (tabKey: string, state: DocumentSaveState, error: string | null) => {
      setSaveStateMap((prev) => {
        if (state !== 'error') {
          if (!prev[tabKey]) return prev;
          const next = { ...prev };
          delete next[tabKey];
          return next;
        }
        const current = prev[tabKey];
        if (current?.state === state && current.error === error) return prev;
        return { ...prev, [tabKey]: { state, error } };
      });
    },
    []
  );

  const renameDocTab = useCallback((tabKey: string, nextTitle: string) => {
    setExternalTitles((prev) => ({ ...prev, [tabKey]: nextTitle }));
    setLayout((prev) => ({
      ...prev,
      extraTabs: prev.extraTabs.map((t) => (t.key === tabKey ? { ...t, title: nextTitle } : t)),
    }));
  }, []);

  return {
    openNoteTab,
    createDraftNoteTab,
    handleNoteBound,
    handleTitleSync,
    handleSaveState,
    renameDocTab,
  };
}
