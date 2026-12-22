import { useCallback } from 'react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { dispatchDataChanged } from '../usePrefs';
import type { DocumentCoreEngine } from './useDocumentCore';

export interface DocumentMetadataActions {
  setColorValue: (nextColor: string) => Promise<void>;
  togglePin: () => Promise<void>;
  toggleArchive: () => Promise<void>;
  updateLabels: (nextNames: string[]) => Promise<void>;
  moveToFolder: (folderId: string | null) => Promise<void>;
}

export function useDocumentMetadata(core: DocumentCoreEngine): DocumentMetadataActions {
  const {
    stateRef,
    pinned,
    archived,
    setColor,
    setDetail,
    setPinned,
    setArchived,
    setLabelNames,
    setFolderId,
  } = core;

  const setColorValue = useCallback(async (nextColor: string) => {
    setColor(nextColor);
    const id = stateRef.current.boundId;
    if (!id) return;
    try {
      const updated = await api.updateNote(id, { color: nextColor });
      setDetail(updated);
      dispatchDataChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '更新颜色失败');
    }
  }, []);

  const togglePin = useCallback(async () => {
    const id = stateRef.current.boundId;
    if (!id) return;
    const next = !pinned;
    setPinned(next);
    try {
      const updated = await api.updateNote(id, { pinned: next });
      setDetail(updated);
      dispatchDataChanged();
    } catch (err) {
      setPinned(!next);
      toast.error(err instanceof Error ? err.message : '置顶操作失败');
    }
  }, [pinned]);

  const toggleArchive = useCallback(async () => {
    const id = stateRef.current.boundId;
    if (!id) return;
    const next = !archived;
    setArchived(next);
    try {
      const updated = await api.updateNote(id, { archived: next });
      setDetail(updated);
      dispatchDataChanged();
      toast.success(next ? '已归档' : '已取消归档');
    } catch (err) {
      setArchived(!next);
      toast.error(err instanceof Error ? err.message : '归档操作失败');
    }
  }, [archived]);

  const updateLabels = useCallback(async (nextNames: string[]) => {
    setLabelNames(nextNames);
    const id = stateRef.current.boundId;
    if (!id) return;
    try {
      const updated = await api.updateNote(id, { labelNames: nextNames });
      setDetail(updated);
      setLabelNames(updated.labels.map((l) => l.name));
      dispatchDataChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '更新标签失败');
    }
  }, []);

  const moveToFolder = useCallback(async (nextFolderId: string | null) => {
    setFolderId(nextFolderId);
    const id = stateRef.current.boundId;
    if (!id) {
      toast.success(nextFolderId ? '已设定草稿归属文件夹' : '已设为未归夹');
      return;
    }
    try {
      const updated = await api.updateNote(id, { folderId: nextFolderId });
      setDetail(updated);
      setFolderId(updated.folderId);
      dispatchDataChanged();
      toast.success(nextFolderId ? '已移动至目标文件夹' : '已移出文件夹（未归夹）');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '移动失败');
    }
  }, []);

  return {
    setColorValue,
    togglePin,
    toggleArchive,
    updateLabels,
    moveToFolder,
  };
}
