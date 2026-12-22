export type NoteType = 'memo' | 'note';

export interface DocKindProfile {
  key: NoteType;
  name: string;
  iconClass: string;
  accentText: string;
  canFolder: boolean;
  createForm: 'dialog' | 'editor';
  motto: string;
}

export const DOC_KINDS: Record<NoteType, DocKindProfile> = {
  memo: {
    key: 'memo',
    name: '小记',
    iconClass: 'text-[var(--color-highlight)]',
    accentText: 'text-[var(--color-highlight-strong)]',
    canFolder: false,
    createForm: 'dialog',
    motto: '快进快出，标签过滤；写长了升级为笔记',
  },
  note: {
    key: 'note',
    name: '笔记',
    iconClass: 'text-[var(--color-accent)]',
    accentText: 'text-[var(--color-accent-strong)]',
    canFolder: true,
    createForm: 'editor',
    motto: '文件夹归档，编辑器里认真写',
  },
};

export interface LabelDTO {
  id: string;
  name: string;
  noteCount?: number;
  memoCount?: number;
  docCount?: number;
  archivedCount?: number;
}

export interface FolderDTO {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  deletedAt: string | null;
  noteCount?: number;
}

export interface FoldersResponse {
  folders: FolderDTO[];
  rootNoteCount: number;
  totalNoteCount: number;
  trashCount: number;
}

export interface TagDTO {
  id: string;
  name: string;
  noteId: string;
  commitId: string;
  createdAt: string;
}

export interface CommitDTO {
  id: string;
  hash: string;
  noteId: string;
  branchId: string;
  parentId: string | null;
  message: string;
  isAuto: boolean;
  title: string;
  content: string;
  createdAt: string;
  tags: TagDTO[];
}

export interface BranchDTO {
  id: string;
  noteId: string;
  name: string;
  isDefault: boolean;
  createdAt: string;
  commitCount: number;
  headHash: string | null;
}

export interface NoteListItemDTO {
  id: string;
  type: NoteType;
  title: string;
  displayTitle: string;
  content: string;
  eyebrow?: string;
  lead?: string;
  meta?: string;
  recipe?: string;
  color: string;
  pinned: boolean;
  archived: boolean;
  activeBranchId: string | null;
  activeBranchName?: string;
  headHash?: string | null;
  isDirty?: boolean;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  labels: LabelDTO[];
  commitCount: number;
  branchCount: number;
}

export interface NoteDetailDTO {
  id: string;
  type: NoteType;
  title: string;
  displayTitle: string;
  content: string;
  eyebrow?: string;
  lead?: string;
  meta?: string;
  recipe?: string;
  color: string;
  pinned: boolean;
  archived: boolean;
  activeBranchId: string | null;
  folderId: string | null;
  folder: { id: string; name: string; parentId: string | null; deletedAt: string | null } | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  labels: LabelDTO[];
  branches: BranchDTO[];
  commits: CommitDTO[];
  allTags: TagDTO[];
  headCommit: CommitDTO | null;
  isDirty: boolean;
}
