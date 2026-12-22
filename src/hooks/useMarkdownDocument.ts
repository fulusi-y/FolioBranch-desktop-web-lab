import { useDocumentCore } from './markdownDocument/useDocumentCore';
import { useDocumentDraft } from './markdownDocument/useDocumentDraft';
import { useDocumentGitActions } from './markdownDocument/useDocumentGitActions';
import { useDocumentLifecycle } from './markdownDocument/useDocumentLifecycle';
import { useDocumentMetadata } from './markdownDocument/useDocumentMetadata';
import { useDocumentSync } from './markdownDocument/useDocumentSync';
import type {
  MarkdownDocumentController,
  UseMarkdownDocumentOptions,
} from './markdownDocument/types';

export type {
  DocumentSaveState,
  MarkdownDocumentController,
  UseMarkdownDocumentOptions,
} from './markdownDocument/types';

/**
 * Base Document Engine (Template Method / Composition Root for both Memo and Note).
 * Both `memo` and `note` are specializations of the same versioned pure-Markdown repository;
 * this hook owns 100% of loading, lazy creation, debounced worktree sync, dirty detection,
 * boundary commits, version restore, branching, and metadata mutations.
 */
export function useMarkdownDocument(
  options: UseMarkdownDocumentOptions,
): MarkdownDocumentController {
  const core = useDocumentCore(options);
  const draft = useDocumentDraft(core);
  const sync = useDocumentSync(core, draft);
  useDocumentLifecycle(core, sync);
  const metadata = useDocumentMetadata(core);
  const git = useDocumentGitActions(core, draft, sync);

  return {
    boundId: core.boundId,
    detail: core.detail,
    kindProfile: core.kindProfile,
    loading: core.loading,
    title: core.title,
    content: core.content,
    color: core.color,
    folderId: core.folderId,
    pinned: core.pinned,
    archived: core.archived,
    labelNames: core.labelNames,
    displayTitle: core.displayTitle,
    isDirty: core.isDirty,
    saveState: core.saveState,
    saveError: core.saveError,
    setTitleValue: sync.setTitleValue,
    setContentValue: sync.setContentValue,
    applyExternalTitle: sync.applyExternalTitle,
    syncFromDetail: core.syncFromDetail,
    applyHeaderDetail: core.applyHeaderDetail,
    commit: git.commit,
    boundaryCommit: sync.boundaryCommit,
    flushWorktree: sync.flushWorktree,
    retrySave: sync.retrySave,
    discard: git.discard,
    restoreCommit: git.restoreCommit,
    switchBranch: git.switchBranch,
    createBranch: git.createBranch,
    setColorValue: metadata.setColorValue,
    togglePin: metadata.togglePin,
    toggleArchive: metadata.toggleArchive,
    updateLabels: metadata.updateLabels,
    moveToFolder: metadata.moveToFolder,
    setDocumentType: git.setDocumentType,
    softDelete: git.softDelete,
  };
}
