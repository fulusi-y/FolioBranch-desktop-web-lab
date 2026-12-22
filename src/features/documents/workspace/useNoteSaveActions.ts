import { useCallback, useEffect, useState } from 'react';
import type { EntitlementFeatureKey } from '../../../lib/gitkeep';
import { formatCommitMessage, type CommitPrefixKey } from '../../../lib/gitkeep';
import type { NoteDocumentState, NotePopoverKind } from './noteWorkspaceTypes';

interface UseNoteSaveActionsOptions {
  doc: NoteDocumentState;
  initialNoteId: string | null;
  active: boolean;
  readOnly: boolean;
  tabKey: string;
  onCloseTab: (tabKey: string) => void;
  guardProFeature: (feature: EntitlementFeatureKey) => boolean;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
}

export function useNoteSaveActions({
  doc,
  initialNoteId,
  active,
  readOnly,
  tabKey,
  onCloseTab,
  guardProFeature,
  setOpenPopover,
}: UseNoteSaveActionsOptions) {
  const [commitPrefix, setCommitPrefix] = useState<CommitPrefixKey>(
    initialNoteId ? 'edit' : 'add'
  );
  const [commitMessage, setCommitMessage] = useState('');
  const [newBranchInput, setNewBranchInput] = useState('');

  const triggerSavePrompt = useCallback(() => {
    setCommitPrefix(doc.boundId ? 'edit' : 'add');
    setCommitMessage('');
    setOpenPopover('save');
  }, [doc.boundId, setOpenPopover]);

  const executeQuickSave = useCallback(async () => {
    const prefix: CommitPrefixKey = doc.boundId ? 'edit' : 'add';
    const fallback = doc.boundId ? '更新笔记' : '创建笔记';
    await doc.commit(formatCommitMessage(prefix, '', fallback), false);
    setOpenPopover('none');
  }, [doc, setOpenPopover]);

  const executeManualCommit = async () => {
    const fallback = doc.boundId ? undefined : '创建笔记';
    const finalMsg = formatCommitMessage(commitPrefix, commitMessage, fallback);
    const res = await doc.commit(finalMsg, false);
    if (res) {
      setOpenPopover('none');
      setCommitMessage('');
    }
  };

  // Global ⌘S (instant save & commit) and ⇧⌘S (save with semantic commit note) when tab is active
  useEffect(() => {
    if (!active || readOnly) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (e.shiftKey) {
          triggerSavePrompt();
        } else {
          executeQuickSave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, executeQuickSave, readOnly, triggerSavePrompt]);

  const executeDiscard = async () => {
    await doc.discard();
    setOpenPopover('none');
  };

  const handleFolderMove = async (folderId: string | null) => {
    await doc.moveToFolder(folderId);
    setOpenPopover('none');
  };

  const handleQuickBranchSwitch = async (branchId: string) => {
    await doc.switchBranch(branchId);
    setOpenPopover('none');
  };

  const handleQuickBranchCreate = async () => {
    if (doc.detail && doc.detail.branches.length >= 2 && !guardProFeature('unlimitedBranches')) {
      setOpenPopover('none');
      return;
    }
    const updated = await doc.createBranch(newBranchInput);
    if (updated) {
      setNewBranchInput('');
      setOpenPopover('none');
    }
  };

  const handleDemoteOrPromote = async () => {
    if (!doc.detail) return;
    const targetType = doc.detail.type === 'note' ? 'memo' : 'note';
    const updated = await doc.setDocumentType(targetType);
    if (updated) {
      setOpenPopover('none');
      if (targetType === 'memo') onCloseTab(tabKey);
    }
  };

  const handleDeleteNote = async () => {
    const ok = await doc.softDelete();
    if (ok) onCloseTab(tabKey);
  };

  return {
    commitPrefix,
    setCommitPrefix,
    commitMessage,
    setCommitMessage,
    newBranchInput,
    setNewBranchInput,
    triggerSavePrompt,
    executeQuickSave,
    executeManualCommit,
    executeDiscard,
    handleFolderMove,
    handleQuickBranchSwitch,
    handleQuickBranchCreate,
    handleDemoteOrPromote,
    handleDeleteNote,
  };
}

export type NoteSaveActionsState = ReturnType<typeof useNoteSaveActions>;
