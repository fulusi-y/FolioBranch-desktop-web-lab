import type { NoteDetailDTO, NoteType } from '../../lib/gitkeep';
import type { DocumentCoreEngine } from './documentCoreTypes';
import type { DocumentDraftActions } from './useDocumentDraft';
import type { DocumentSyncActions } from './useDocumentSync';
import { useDocumentBranchActions } from './gitActions/useDocumentBranchActions';
import { useDocumentLifecycleActions } from './gitActions/useDocumentLifecycleActions';
import { useDocumentVersionActions } from './gitActions/useDocumentVersionActions';

export interface DocumentGitActions {
  commit: (message?: string, isAuto?: boolean) => Promise<NoteDetailDTO | null>;
  discard: () => Promise<NoteDetailDTO | null>;
  restoreCommit: (commitId: string, hashLabel?: string) => Promise<NoteDetailDTO | null>;
  switchBranch: (branchId: string) => Promise<NoteDetailDTO | null>;
  createBranch: (name: string) => Promise<NoteDetailDTO | null>;
  setDocumentType: (nextType: NoteType) => Promise<NoteDetailDTO | null>;
  softDelete: () => Promise<boolean>;
}

export function useDocumentGitActions(
  core: DocumentCoreEngine,
  draft: DocumentDraftActions,
  sync: DocumentSyncActions,
): DocumentGitActions {
  const { commit, discard, restoreCommit } = useDocumentVersionActions(core, draft);
  const { switchBranch, createBranch } = useDocumentBranchActions(core);
  const { setDocumentType, softDelete } = useDocumentLifecycleActions(core, sync);

  return {
    commit,
    discard,
    restoreCommit,
    switchBranch,
    createBranch,
    setDocumentType,
    softDelete,
  };
}
