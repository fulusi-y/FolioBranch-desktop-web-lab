import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { FolderTreeActions } from './workspaceExplorerTypes';

interface UseExplorerRevealOptions {
  activeTab: string;
  activeNoteId: string | null;
  activeDraftKey: string | null;
  activeTargetFolderId: string | null;
  activeAncestorIds: string[];
  setFocusedFolderId: Dispatch<SetStateAction<string | null>>;
  actions: FolderTreeActions;
}

export function useExplorerReveal({
  activeTab,
  activeNoteId,
  activeDraftKey,
  activeTargetFolderId,
  activeAncestorIds,
  setFocusedFolderId,
  actions,
}: UseExplorerRevealOptions) {
  const [revealTick, setRevealTick] = useState(0);
  const activeItemRef = useRef<HTMLDivElement | null>(null);

  const revealActiveFile = useCallback(() => {
    if (!activeNoteId && !activeDraftKey) return;
    // Clear any stale folder focus so the active file owns the visual spotlight
    setFocusedFolderId(null);
    if (activeAncestorIds.length > 0) {
      actions.expandIds(activeAncestorIds);
    }
    setRevealTick((t) => t + 1);
  }, [activeNoteId, activeDraftKey, activeAncestorIds, actions]);

  // Automatically expand ancestors and reveal whenever active tab or its folder changes
  useEffect(() => {
    if (!activeNoteId && !activeDraftKey) return;
    setFocusedFolderId(null);
    if (activeAncestorIds.length > 0) {
      actions.expandIds(activeAncestorIds);
    }
    setRevealTick((t) => t + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, activeNoteId, activeDraftKey, activeTargetFolderId, activeAncestorIds.join(',')]);

  // Scroll AFTER ancestor folders have actually rendered in the DOM
  useEffect(() => {
    if (revealTick === 0 || (!activeNoteId && !activeDraftKey)) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        activeItemRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [revealTick, activeNoteId, activeDraftKey, actions.expanded]);

  return {
    activeItemRef,
    revealActiveFile,
  };
}
