import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { PersistedLayout } from '../usePrefs';
import {
  clearDocTabs,
  removeDocTab,
  removeDocTabsToRight,
  removeOtherDocTabs,
  removeTabsForNote,
  tabHasUnsavedChanges,
} from './tabLayoutUpdates';
import type { DocumentTabSaveEntry } from './workspaceControllerTypes';

interface UseDocumentTabCloseActionsOptions {
  layout: PersistedLayout;
  setLayout: Dispatch<SetStateAction<PersistedLayout>>;
  setZenMode: Dispatch<SetStateAction<boolean>>;
  shellId: string;
  shellIdRef: MutableRefObject<string>;
  dirtyMap: Record<string, boolean>;
  saveStateMap: Record<string, DocumentTabSaveEntry>;
}

export function useDocumentTabCloseActions({
  layout,
  setLayout,
  setZenMode,
  shellId,
  shellIdRef,
  dirtyMap,
  saveStateMap,
}: UseDocumentTabCloseActionsOptions) {
  const closeDocTab = useCallback(
    (tabKey: string) => {
      const tab = layout.extraTabs.find((t) => t.key === tabKey);
      const saveState = saveStateMap[tabKey]?.state;
      if (
        (tab?.noteId === null && dirtyMap[tabKey]) ||
        saveState === 'error'
      ) {
        const ok = window.confirm(
          saveState === 'error'
            ? '这篇文档最近一次保存失败，关闭后可能丢失尚未写入的内容。仍要关闭吗？'
            : '这篇草稿还没有保存，关闭后会丢失。仍要关闭吗？'
        );
        if (!ok) return;
      }
      setZenMode(false);
      setLayout((prev) => removeDocTab(prev, tabKey, shellId));
    },
    [dirtyMap, layout.extraTabs, saveStateMap, shellId]
  );

  const closeOtherDocTabs = useCallback((keepTabKey: string) => {
    const hasDanger = layout.extraTabs.some(
      (tab) => tab.key !== keepTabKey && tabHasUnsavedChanges(tab, dirtyMap, saveStateMap)
    );
    if (
      hasDanger &&
      !window.confirm('其他标签中有未保存的草稿或保存失败的内容，关闭后可能丢失。仍要关闭吗？')
    ) {
      return;
    }
    setLayout((prev) => removeOtherDocTabs(prev, keepTabKey));
  }, [dirtyMap, layout.extraTabs, saveStateMap]);

  const closeDocTabsToRight = useCallback(
    (anchorTabKey: string) => {
      const anchorIndex = layout.extraTabs.findIndex((tab) => tab.key === anchorTabKey);
      if (anchorIndex === -1) return;
      const closing = layout.extraTabs.slice(anchorIndex + 1);
      if (closing.length === 0) return;
      const hasDanger = closing.some((tab) => tabHasUnsavedChanges(tab, dirtyMap, saveStateMap));
      if (
        hasDanger &&
        !window.confirm('右侧标签中有未保存的草稿或保存失败的内容，关闭后可能丢失。仍要关闭吗？')
      ) {
        return;
      }
      const closingKeys = new Set(closing.map((tab) => tab.key));
      setLayout((prev) => removeDocTabsToRight(prev, anchorTabKey, closingKeys));
    },
    [dirtyMap, layout.extraTabs, saveStateMap]
  );

  const closeAllDocTabs = useCallback(() => {
    const hasDanger = layout.extraTabs.some((tab) =>
      tabHasUnsavedChanges(tab, dirtyMap, saveStateMap)
    );
    if (
      hasDanger &&
      !window.confirm('有未保存的草稿或保存失败的内容，关闭后可能丢失。仍要关闭全部标签吗？')
    ) {
      return;
    }
    setZenMode(false);
    setLayout((prev) => clearDocTabs(prev, shellId));
  }, [dirtyMap, layout.extraTabs, saveStateMap, shellId]);

  const closeTabsForNoteId = useCallback((noteId: string) => {
    setLayout((prev) => removeTabsForNote(prev, noteId, shellIdRef.current));
  }, []);

  return {
    closeDocTab,
    closeOtherDocTabs,
    closeDocTabsToRight,
    closeAllDocTabs,
    closeTabsForNoteId,
  };
}
