import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type {
  DocKindProfile,
  NoteDetailDTO,
  NoteType,
} from '../../lib/gitkeep';
import type {
  DocumentEngineSnapshot,
  DocumentSaveState,
  NormalizedDocumentOptions,
  UseMarkdownDocumentOptions,
} from './types';

export interface DocumentCoreEngine {
  options: NormalizedDocumentOptions;

  // State values
  boundId: string | null;
  detail: NoteDetailDTO | null;
  title: string;
  content: string;
  color: string;
  folderId: string | null;
  pinned: boolean;
  archived: boolean;
  labelNames: string[];
  loading: boolean;
  saveState: DocumentSaveState;
  saveError: string | null;

  // Stable setters used by the action hooks
  setBoundId: Dispatch<SetStateAction<string | null>>;
  setDetail: Dispatch<SetStateAction<NoteDetailDTO | null>>;
  setTitle: Dispatch<SetStateAction<string>>;
  setContent: Dispatch<SetStateAction<string>>;
  setColor: Dispatch<SetStateAction<string>>;
  setFolderId: Dispatch<SetStateAction<string | null>>;
  setPinned: Dispatch<SetStateAction<boolean>>;
  setArchived: Dispatch<SetStateAction<boolean>>;
  setLabelNames: Dispatch<SetStateAction<string[]>>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  setSaveState: Dispatch<SetStateAction<DocumentSaveState>>;
  setSaveError: Dispatch<SetStateAction<string | null>>;

  // Shared refs
  stateRef: MutableRefObject<DocumentEngineSnapshot>;
  debounceTimerRef: MutableRefObject<number | null>;
  idleTimerRef: MutableRefObject<number | null>;
  creatingDraftRef: MutableRefObject<boolean>;
  draftCreationPromiseRef: MutableRefObject<Promise<NoteDetailDTO | null> | null>;
  commitInFlightRef: MutableRefObject<boolean>;
  editEpochRef: MutableRefObject<number>;
  loadedIdRef: MutableRefObject<string | null>;
  onCreatedRef: MutableRefObject<UseMarkdownDocumentOptions['onCreated']>;
  onLoadErrorRef: MutableRefObject<UseMarkdownDocumentOptions['onLoadError']>;

  // Save status & detail synchronization
  clearTimers: () => void;
  markSaving: () => void;
  markSaved: () => void;
  markSaveError: (err: unknown) => void;
  syncFromDetail: (d: NoteDetailDTO) => void;
  applyHeaderDetail: (d: NoteDetailDTO) => void;
  bindCreatedDraft: (created: NoteDetailDTO, autoTitle: string) => void;

  // Derived display state
  isDirty: boolean;
  docType: NoteType;
  kindProfile: DocKindProfile;
  displayTitle: string;
}
