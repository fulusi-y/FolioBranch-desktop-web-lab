import { useState } from 'react';
import { toast } from 'sonner';
import { dispatchDataChanged } from '../../../hooks/usePrefs';
import { api } from '../../../lib/api';
import type { NoteDocumentState, NotePopoverKind } from './noteWorkspaceTypes';

interface UseNoteHeaderActionsOptions {
  doc: NoteDocumentState;
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
}

export function useNoteHeaderActions({
  doc,
  openPopover,
  setOpenPopover,
}: UseNoteHeaderActionsOptions) {
  const [headerDraft, setHeaderDraft] = useState({
    eyebrow: '',
    lead: '',
    meta: '',
  });
  const [savingHeader, setSavingHeader] = useState(false);

  const openInfoPopover = () => {
    if (openPopover === 'info') {
      setOpenPopover('none');
      return;
    }
    const detail = doc.detail;
    setHeaderDraft({
      eyebrow: detail?.eyebrow ?? '',
      lead: detail?.lead ?? '',
      meta: detail?.meta ?? '',
    });
    setOpenPopover('info');
  };

  const savePageHeader = async () => {
    if (!doc.boundId || savingHeader) return;
    setSavingHeader(true);
    try {
      const updated = await api.updateNote(doc.boundId, headerDraft);
      doc.applyHeaderDetail(updated);
      dispatchDataChanged();
      setOpenPopover('none');
      toast.success('文档页头已更新');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '更新页头失败');
    } finally {
      setSavingHeader(false);
    }
  };

  return {
    headerDraft,
    setHeaderDraft,
    savingHeader,
    openInfoPopover,
    savePageHeader,
  };
}

export type NoteHeaderActionsState = ReturnType<typeof useNoteHeaderActions>;
