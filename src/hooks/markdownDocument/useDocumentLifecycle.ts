import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import {
  EVT_ASSET_REFERENCES_REPLACED,
  replaceAssetReferencesInText,
  type AssetReferencesReplacedDetail,
} from '../../lib/assetReferenceEvents';
import { isWorkingTreeDirty } from './snapshot';
import type { DocumentCoreEngine } from './useDocumentCore';
import type { DocumentSyncActions } from './useDocumentSync';

export function useDocumentLifecycle(
  core: DocumentCoreEngine,
  sync: DocumentSyncActions,
): void {
  const {
    options,
    stateRef,
    editEpochRef,
    loadedIdRef,
    clearTimers,
    syncFromDetail,
    onLoadErrorRef,
    setBoundId,
    setDetail,
    setTitle,
    setContent,
    setColor,
    setFolderId,
    setPinned,
    setArchived,
    setLabelNames,
    setLoading,
    setSaveState,
    setSaveError,
  } = core;
  const { noteId, defaultType, initialFolderId, active, enableLifecycleCommits } = options;
  const { boundaryCommit, scheduleWorktreeSync } = sync;

  // Load document whenever noteId changes (skip redundant reload right after lazy draft bind)
  useEffect(() => {
    if (noteId && noteId === loadedIdRef.current) {
      return;
    }
    // Switching the mounted document (memo dialog, note tab) must not cancel
    // the outgoing document's pending debounce without writing it.
    const outgoing = stateRef.current;
    if (
      outgoing.boundId &&
      outgoing.boundId !== noteId &&
      isWorkingTreeDirty(outgoing)
    ) {
      api.keepaliveWorktree(outgoing.boundId, {
        title: outgoing.title,
        content: outgoing.content,
      });
    }
    editEpochRef.current += 1;
    clearTimers();
    setSaveState('idle');
    setSaveError(null);
    if (!noteId) {
      loadedIdRef.current = null;
      setBoundId(null);
      setDetail(null);
      setTitle('');
      setContent('');
      setColor('default');
      setFolderId(defaultType === 'note' ? initialFolderId : null);
      setPinned(false);
      setArchived(false);
      setLabelNames([]);
      setLoading(false);
      return;
    }

    let mounted = true;
    setLoading(true);
    api
      .getNote(noteId)
      .then((d) => {
        if (!mounted) return;
        syncFromDetail(d);
      })
      .catch((err) => {
        if (!mounted) return;
        toast.error(err instanceof Error ? err.message : '加载文档失败');
        onLoadErrorRef.current?.();
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [noteId, defaultType, initialFolderId, clearTimers, syncFromDetail]);

  // Trigger boundary commit when tab becomes inactive (only if explicitly enabled)
  const prevActiveRef = useRef(active);
  useEffect(() => {
    if (enableLifecycleCommits && prevActiveRef.current && !active) {
      boundaryCommit('[修改] 切走标签自动存档');
    }
    prevActiveRef.current = active;
  }, [active, enableLifecycleCommits, boundaryCommit]);

  // Keepalive flush on beforeunload / unmount:
  // - If enableLifecycleCommits=true: commit snapshot
  // - Otherwise (default explicit-save mode): flush working-tree PATCH only, never polluting Timeline!
  useEffect(() => {
    const keepalive = (phase: 'beforeunload' | 'unmount') => {
      const snapshot = stateRef.current;
      if (!snapshot.boundId || !isWorkingTreeDirty(snapshot)) return;
      if (enableLifecycleCommits) {
        api.keepaliveCommit(snapshot.boundId, {
          title: snapshot.title,
          content: snapshot.content,
          isAuto: true,
          message:
            phase === 'beforeunload'
              ? '[修改] 离开页面自动存档'
              : '[修改] 关闭标签自动存档',
        });
      } else {
        api.keepaliveWorktree(snapshot.boundId, {
          title: snapshot.title,
          content: snapshot.content,
        });
      }
    };
    const onBeforeUnload = () => keepalive('beforeunload');
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      clearTimers();
      keepalive('unmount');
    };
  }, [enableLifecycleCommits, clearTimers]);

  // A bulk media replacement rewrites persisted note bodies in Rust. Patch
  // every mounted editor's working copy too, so unsaved edits are preserved
  // and the next autosave cannot reintroduce the old path.
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<AssetReferencesReplacedDetail>).detail;
      if (!detail?.from || detail.from === detail.to) return;
      const { content: current, title } = stateRef.current;
      const next = replaceAssetReferencesInText(current, detail.from, detail.to);
      if (next.count === 0) return;
      setContent(next.content);
      setDetail((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          content: replaceAssetReferencesInText(
            prev.content,
            detail.from,
            detail.to,
          ).content,
        };
      });
      if (stateRef.current.boundId) {
        scheduleWorktreeSync(title, next.content);
      }
    };
    window.addEventListener(EVT_ASSET_REFERENCES_REPLACED, handler);
    return () =>
      window.removeEventListener(EVT_ASSET_REFERENCES_REPLACED, handler);
  }, [scheduleWorktreeSync]);
}
