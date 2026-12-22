import { useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import type { FolderDTO, NoteListItemDTO } from '../../lib/gitkeep';
import { flushAllDocuments } from '../../lib/documentFlush';
import { dispatchDataChanged } from '../usePrefs';

interface UseWorkspaceNoteActionsOptions {
  guardSampleWorkspace: () => boolean;
  folders: FolderDTO[];
  activeMemoId: string | null;
  setActiveMemoId: Dispatch<SetStateAction<string | null>>;
  closeTabsForNoteId: (noteId: string) => void;
  openNoteTab: (noteId: string, openTimeline?: boolean) => void;
}

// Unified, error-safe list-level document actions (shared across Today, Memo, Notes pages)
export function useWorkspaceNoteActions({
  guardSampleWorkspace,
  folders,
  activeMemoId,
  setActiveMemoId,
  closeTabsForNoteId,
  openNoteTab,
}: UseWorkspaceNoteActionsOptions) {
  const handleDropNoteToFolder = useCallback(
    async (noteId: string, folderId: string | null) => {
      if (!guardSampleWorkspace()) return;
      try {
        await api.updateNote(noteId, { folderId });
        dispatchDataChanged();
        const fname = folderId ? folders.find((f) => f.id === folderId)?.name : null;
        toast.success(fname ? `已归入「${fname}」` : '已移至根目录');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '移动失败');
      }
    },
    [folders, guardSampleWorkspace]
  );

  const toggleNotePin = useCallback(async (note: NoteListItemDTO) => {
    if (!guardSampleWorkspace()) return;
    try {
      await api.updateNote(note.id, { pinned: !note.pinned });
      dispatchDataChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '置顶操作失败');
    }
  }, [guardSampleWorkspace]);

  const toggleNoteArchive = useCallback(async (note: NoteListItemDTO) => {
    if (!guardSampleWorkspace()) return;
    try {
      await api.updateNote(note.id, { archived: !note.archived });
      dispatchDataChanged();
      toast.success(note.archived ? '已移出归档' : '已归档');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '归档操作失败');
    }
  }, [guardSampleWorkspace]);

  const deleteNoteItem = useCallback(
    async (note: NoteListItemDTO) => {
      if (!guardSampleWorkspace()) return;
      const flushed = await flushAllDocuments();
      if (!flushed.ok) {
        toast.error('还有文档未保存成功，已取消删除');
        return;
      }
      try {
        await api.deleteNote(note.id);
        closeTabsForNoteId(note.id);
        if (activeMemoId === note.id) setActiveMemoId(null);
        dispatchDataChanged();
        toast.success('已移入回收站');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '删除失败');
      }
    },
    [activeMemoId, closeTabsForNoteId, guardSampleWorkspace]
  );

  const promoteMemoItem = useCallback(
    async (note: NoteListItemDTO) => {
      if (!guardSampleWorkspace()) return;
      try {
        const updated = await api.updateNote(note.id, { type: 'note' });
        dispatchDataChanged();
        toast.success('已升级为笔记并保留提交历史');
        openNoteTab(updated.id);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : '升级失败');
      }
    },
    [guardSampleWorkspace, openNoteTab]
  );

  const toggleChecklistItem = useCallback(async (note: NoteListItemDTO, nextContent: string) => {
    if (!guardSampleWorkspace()) return;
    try {
      await api.commitNote(note.id, {
        title: note.title,
        content: nextContent,
        isAuto: true,
        message: '勾选待办条目',
      });
      dispatchDataChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '保存待办状态失败');
    }
  }, [guardSampleWorkspace]);

  return {
    handleDropNoteToFolder,
    toggleNotePin,
    toggleNoteArchive,
    deleteNoteItem,
    promoteMemoItem,
    toggleChecklistItem,
  };
}
