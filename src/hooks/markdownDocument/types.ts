import type { DocKindProfile, NoteDetailDTO, NoteType } from '../../lib/gitkeep';

export const DEBOUNCE_PATCH_MS = 1200;
export const IDLE_COMMIT_MS = 5 * 60 * 1000;

export interface UseMarkdownDocumentOptions {
  /** Null indicates a fresh unsaved draft (lazy-created on first keystroke if enableLazyDraft=true) */
  noteId: string | null;
  /** Default document specialization when creating a lazy draft */
  defaultType?: NoteType;
  /** Initial folder for lazy draft creation (ignored for memos) */
  initialFolderId?: string | null;
  /** Whether the hosting container is currently visible/active (for boundary commit on hide) */
  active?: boolean;
  /** Enable lazy repository creation on first keystroke (used by NoteWorkspace draft tabs) */
  enableLazyDraft?: boolean;
  /** Enable 5-minute idle commit + beforeunload/unmount keepalive commits */
  enableLifecycleCommits?: boolean;
  /** Auto-extract `# H1` into title when title is empty */
  autoExtractTitle?: boolean;
  /** Called once when a lazy draft binds to a persisted repository */
  onCreated?: (created: NoteDetailDTO) => void;
  /** Called if loading the document fails */
  onLoadError?: () => void;
}

export type DocumentSaveState = 'idle' | 'saving' | 'saved' | 'error';

export interface MarkdownDocumentController {
  boundId: string | null;
  detail: NoteDetailDTO | null;
  kindProfile: DocKindProfile;
  loading: boolean;

  // Working tree state
  title: string;
  content: string;
  color: string;
  folderId: string | null;
  pinned: boolean;
  archived: boolean;
  labelNames: string[];
  displayTitle: string;
  isDirty: boolean;
  saveState: DocumentSaveState;
  saveError: string | null;

  // Editing actions
  setTitleValue: (nextTitle: string) => void;
  setContentValue: (nextContent: string) => void;
  applyExternalTitle: (nextTitle: string) => void;
  syncFromDetail: (nextDetail: NoteDetailDTO) => void;
  applyHeaderDetail: (nextDetail: NoteDetailDTO) => void;

  // Git & version lifecycle actions
  commit: (message?: string, isAuto?: boolean) => Promise<NoteDetailDTO | null>;
  boundaryCommit: (reason: string) => Promise<void>;
  flushWorktree: () => Promise<boolean>;
  retrySave: () => Promise<boolean>;
  discard: () => Promise<NoteDetailDTO | null>;
  restoreCommit: (commitId: string, hashLabel?: string) => Promise<NoteDetailDTO | null>;
  switchBranch: (branchId: string) => Promise<NoteDetailDTO | null>;
  createBranch: (name: string) => Promise<NoteDetailDTO | null>;

  // Metadata & type polymorphism actions
  setColorValue: (nextColor: string) => Promise<void>;
  togglePin: () => Promise<void>;
  toggleArchive: () => Promise<void>;
  updateLabels: (nextNames: string[]) => Promise<void>;
  moveToFolder: (folderId: string | null) => Promise<void>;
  setDocumentType: (nextType: NoteType) => Promise<NoteDetailDTO | null>;
  softDelete: () => Promise<boolean>;
}

export interface NormalizedDocumentOptions {
  noteId: string | null;
  defaultType: NoteType;
  initialFolderId: string | null;
  active: boolean;
  enableLazyDraft: boolean;
  enableLifecycleCommits: boolean;
  autoExtractTitle: boolean;
}

export interface DocumentWorkingSnapshot {
  boundId: string | null;
  title: string;
  content: string;
  headTitle: string;
  headContent: string;
}

export interface DocumentEngineSnapshot extends DocumentWorkingSnapshot {
  color: string;
  folderId: string | null;
  labelNames: string[];
}
