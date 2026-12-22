import { useState } from 'react';
import { toast } from 'sonner';
import { useAppearance } from '../../../appearance';
import { dispatchDataChanged } from '../../../hooks/usePrefs';
import { api } from '../../../lib/api';
import type { CommitDTO, NoteDetailDTO } from '../../../lib/gitkeep';

export interface TimelineProps {
  detail: NoteDetailDTO;
  currentTitle: string;
  currentContent: string;
  readOnly?: boolean;
  onDetailUpdated: (next: NoteDetailDTO, syncEditor?: boolean) => void;
  onClose: () => void;
}

export function useTimeline({
  detail,
  currentTitle,
  currentContent,
  readOnly = false,
  onDetailUpdated,
  onClose,
}: TimelineProps) {
  const [expandedCommitId, setExpandedCommitId] = useState<string | null>(null);
  const [creatingBranch, setCreatingBranch] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [taggingCommitId, setTaggingCommitId] = useState<string | null>(null);
  const [newTagName, setNewTagName] = useState('');
  const [busy, setBusy] = useState(false);
  const { chrome } = useAppearance();
  const isEditorial = chrome === 'editorial';

  const activeBranch = detail.branches.find((b) => b.id === detail.activeBranchId) ?? detail.branches[0];

  const handleSwitchBranch = async (branchId: string) => {
    if (readOnly || busy || branchId === detail.activeBranchId) return;
    setBusy(true);
    try {
      const updated = await api.branchAction(detail.id, {
        action: 'switch',
        branchId,
        title: currentTitle,
        content: currentContent,
      });
      onDetailUpdated(updated, true);
      dispatchDataChanged();
      const target = updated.branches.find((b) => b.id === branchId);
      toast.success(`已切换至分支「${target?.name ?? ''}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '切换分支失败');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateBranch = async () => {
    if (readOnly) return;
    const name = newBranchName.trim();
    if (!name || busy) return;
    setBusy(true);
    try {
      const updated = await api.branchAction(detail.id, {
        action: 'create',
        name,
        title: currentTitle,
        content: currentContent,
      });
      setNewBranchName('');
      setCreatingBranch(false);
      onDetailUpdated(updated, true);
      dispatchDataChanged();
      toast.success(`已新建并切换到分支「${name}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '新建分支失败');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteBranch = async (branchId: string, name: string) => {
    if (readOnly || busy) return;
    setBusy(true);
    try {
      const updated = await api.branchAction(detail.id, { action: 'delete', branchId });
      onDetailUpdated(updated, true);
      dispatchDataChanged();
      toast.success(`已删除分支「${name}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除分支失败');
    } finally {
      setBusy(false);
    }
  };

  const handleAddTag = async (commitId: string) => {
    if (readOnly) return;
    const name = newTagName.trim();
    if (!name || busy) return;
    setBusy(true);
    try {
      const updated = await api.addTag(detail.id, commitId, name);
      setNewTagName('');
      setTaggingCommitId(null);
      onDetailUpdated(updated, false);
      toast.success(`已添加版本标记「${name}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '添加版本标记失败');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveTag = async (tagId: string) => {
    if (readOnly || busy) return;
    setBusy(true);
    try {
      const updated = await api.removeTag(detail.id, tagId);
      onDetailUpdated(updated, false);
      toast.success('已移除版本标记');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '移除版本标记失败');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreCommit = async (commit: CommitDTO) => {
    if (readOnly || busy) return;
    setBusy(true);
    try {
      const updated = await api.restoreNote(detail.id, commit.id);
      onDetailUpdated(updated, true);
      dispatchDataChanged();
      toast.success(`已恢复到版本 ${commit.hash}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '恢复版本失败');
    } finally {
      setBusy(false);
    }
  };

  const commitById = new Map(detail.commits.map((c) => [c.id, c]));

  return {
    detail,
    currentTitle,
    currentContent,
    readOnly,
    onDetailUpdated,
    onClose,
    isEditorial,
    activeBranch,
    expandedCommitId,
    setExpandedCommitId,
    creatingBranch,
    setCreatingBranch,
    newBranchName,
    setNewBranchName,
    taggingCommitId,
    setTaggingCommitId,
    newTagName,
    setNewTagName,
    busy,
    commitById,
    handleSwitchBranch,
    handleCreateBranch,
    handleDeleteBranch,
    handleAddTag,
    handleRemoveTag,
    handleRestoreCommit,
  };
}

export type TimelineState = ReturnType<typeof useTimeline>;
