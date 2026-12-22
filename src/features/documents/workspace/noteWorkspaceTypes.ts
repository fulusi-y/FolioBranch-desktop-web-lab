import type { LucideIcon } from 'lucide-react';
import type { DocumentSaveState, MarkdownDocumentController } from '../../../hooks/useMarkdownDocument';
import type { DocumentReadOnlyNotice } from '../DocumentReadOnlyBanner';
import type { FolderDTO, LabelDTO, NoteDetailDTO } from '../../../lib/gitkeep';

export type WritingMode = 'wysiwyg' | 'source';

export interface WritingModeOption {
  id: WritingMode;
  label: string;
  icon: LucideIcon;
  title: string;
}

export interface OutlineHeading {
  level: number;
  text: string;
  line: number;
}

export type NotePopoverKind =
  | 'none'
  | 'save'
  | 'discard'
  | 'branch'
  | 'folder'
  | 'info'
  | 'more'
  | 'ai';

export interface NoteWorkspaceProps {
  tabKey: string;
  noteId: string | null;
  initialFolderId?: string | null;
  initialOpenTimeline?: boolean;
  externalTitle?: string;
  active: boolean;
  zenMode: boolean;
  onToggleZenMode: () => void;
  folders: FolderDTO[];
  allLabels: LabelDTO[];
  workspaceName?: string;
  readOnly?: boolean;
  /** Context copy/actions for the document-level read-only banner. */
  readOnlyNotice?: DocumentReadOnlyNotice;
  onNoteBound: (tabKey: string, created: NoteDetailDTO) => void;
  onTitleSync: (tabKey: string, displayTitle: string, isDirty: boolean) => void;
  onSaveState?: (
    tabKey: string,
    state: DocumentSaveState,
    error: string | null
  ) => void;
  onCloseTab: (tabKey: string) => void;
}

export type NoteDocumentState = MarkdownDocumentController;
export type NoteBranch = NoteDetailDTO['branches'][number];
