import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAppearance } from '../../../appearance';
import { dispatchDataChanged } from '../../../hooks/usePrefs';
import { api } from '../../../lib/api';
import { diffStat, type CommitInspectDTO } from '../../../lib/gitkeep';
import {
  buildNumberedDiff,
  collapseUnchangedRows,
  resolveSiblingCommits,
} from './commitDiffModel';

export interface CommitDiffDialogProps {
  commitId: string | null;
  onClose: () => void;
  onOpenNote?: (noteId: string, openTimeline?: boolean) => void;
  onOpenMemoById?: (noteId: string) => void;
}

export function useCommitDiffDialog({
  commitId,
  onClose,
  onOpenNote,
  onOpenMemoById,
}: CommitDiffDialogProps) {
  const [activeCommitId, setActiveCommitId] = useState<string | null>(commitId);
  const [data, setData] = useState<CommitInspectDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'diff' | 'snapshot'>('diff');
  const [onlyChanges, setOnlyChanges] = useState(true);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const { chrome } = useAppearance();
  const isEditorial = chrome === 'editorial';

  useEffect(() => {
    setActiveCommitId(commitId);
    setViewMode('diff');
    setOnlyChanges(true);
    setConfirmRestore(false);
  }, [commitId]);

  useEffect(() => {
    if (!activeCommitId) {
      setData(null);
      setError(null);
      return;
    }
    let mounted = true;
    setLoading(true);
    setError(null);
    setConfirmRestore(false);
    api
      .getCommitInspect(activeCommitId)
      .then((res) => {
        if (!mounted) return;
        setData(res);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : '加载变更详情失败');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeCommitId]);

  const { siblingIndex, olderSibling, newerSibling, versionNumber } = useMemo(
    () => resolveSiblingCommits(data),
    [data],
  );

  useEffect(() => {
    if (!commitId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft' && olderSibling) {
        e.preventDefault();
        setActiveCommitId(olderSibling.id);
      } else if (e.key === 'ArrowRight' && newerSibling) {
        e.preventDefault();
        setActiveCommitId(newerSibling.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commitId, onClose, olderSibling, newerSibling]);

  const numberedRows = useMemo(() => {
    if (!data) return [];
    return buildNumberedDiff(data.parentCommit?.content ?? '', data.commit.content);
  }, [data]);

  const stats = useMemo(() => diffStat(numberedRows), [numberedRows]);

  const unchangedCount = useMemo(
    () => numberedRows.filter((r) => r.kind === 'same').length,
    [numberedRows],
  );

  const hasChanges = stats.added > 0 || stats.removed > 0;
  const canCollapse = Boolean(data?.parentCommit) && hasChanges && unchangedCount > 8;

  const renderItems = useMemo(
    () => collapseUnchangedRows(numberedRows, canCollapse && onlyChanges),
    [numberedRows, canCollapse, onlyChanges],
  );

  const titleChanged =
    Boolean(data?.parentCommit) && (data?.parentCommit?.title ?? '') !== (data?.commit.title ?? '');

  const handleRestore = async () => {
    if (!data || restoring) return;
    setRestoring(true);
    try {
      await api.restoreNote(data.note.id, data.commit.id);
      dispatchDataChanged();
      toast.success(`已恢复到版本 ${data.commit.hash}`);
      setConfirmRestore(false);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '恢复版本失败');
    } finally {
      setRestoring(false);
    }
  };

  const handleOpenInWorkspace = () => {
    if (!data || data.note.deletedAt) return;
    const noteId = data.note.id;
    const noteType = data.note.type;
    onClose();
    if (noteType === 'memo') {
      onOpenMemoById?.(noteId);
    } else {
      onOpenNote?.(noteId, false);
    }
  };

  return {
    isEditorial,
    activeCommitId,
    setActiveCommitId,
    data,
    loading,
    error,
    viewMode,
    setViewMode,
    onlyChanges,
    setOnlyChanges,
    confirmRestore,
    setConfirmRestore,
    restoring,
    siblingIndex,
    olderSibling,
    newerSibling,
    versionNumber,
    numberedRows,
    stats,
    unchangedCount,
    hasChanges,
    canCollapse,
    renderItems,
    titleChanged,
    handleRestore,
    handleOpenInWorkspace,
    onClose,
  };
}

export type CommitDiffDialogState = ReturnType<typeof useCommitDiffDialog>;
