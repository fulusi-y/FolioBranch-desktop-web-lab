import type { CommitDTO, NoteType } from './notes';

export type TimelineActionCategory = 'create' | 'edit' | 'organize' | 'delete';

export type CommitPrefixKey = 'add' | 'edit' | 'polish' | 'organize' | 'refactor' | 'fix';

export interface CommitPrefixDef {
  key: CommitPrefixKey;
  label: string;
  token: string;
  defaultSummary: string;
  category: TimelineActionCategory;
  tone: string;
}

export const COMMIT_PREFIXES: CommitPrefixDef[] = [
  {
    key: 'add',
    label: '新增',
    token: '[新增]',
    defaultSummary: '新增内容',
    category: 'create',
    tone: 'text-[var(--color-accent)]',
  },
  {
    key: 'edit',
    label: '修改',
    token: '[修改]',
    defaultSummary: '更新内容',
    category: 'edit',
    tone: 'text-[var(--color-info)]',
  },
  {
    key: 'polish',
    label: '完善',
    token: '[完善]',
    defaultSummary: '补充与润色',
    category: 'edit',
    tone: 'text-[var(--color-info)]',
  },
  {
    key: 'organize',
    label: '整理',
    token: '[整理]',
    defaultSummary: '梳理结构',
    category: 'organize',
    tone: 'text-[var(--color-highlight)]',
  },
  {
    key: 'refactor',
    label: '重构',
    token: '[重构]',
    defaultSummary: '重写与调整',
    category: 'edit',
    tone: 'text-[var(--color-info)]',
  },
  {
    key: 'fix',
    label: '修正',
    token: '[修正]',
    defaultSummary: '纠错与修订',
    category: 'edit',
    tone: 'text-[var(--color-danger)]',
  },
];

export function formatCommitMessage(prefixKey: CommitPrefixKey, summary?: string, fallbackSummary?: string): string {
  const def = COMMIT_PREFIXES.find((p) => p.key === prefixKey) ?? COMMIT_PREFIXES[1];
  const clean = (summary || '').trim().replace(/^\[(新增|修改|完善|整理|重构|修正)\]\s*/, '');
  const body = clean || fallbackSummary || def.defaultSummary;
  return `${def.token} ${body}`;
}

export function stripCommitPrefix(message: string): string {
  return (message || '').trim().replace(/^\[(新增|修改|完善|整理|重构|修正)\]\s*/, '');
}

export interface TimelineEntryDTO {
  entryType: 'commit' | 'event';
  id: string;
  hash: string;
  message: string;
  createdAt: string;
  actionCategory?: TimelineActionCategory;
  actionLabel?: string;
  // commit fields
  isAuto?: boolean;
  isInitial?: boolean;
  addedLines?: number;
  removedLines?: number;
  contentPreview?: string;
  noteId?: string | null;
  noteType?: NoteType;
  noteTitle?: string;
  noteDeleted?: boolean;
  folderId?: string | null;
  folderName?: string | null;
  folderPath?: string | null;
  noteLabels?: string[];
  branchName?: string;
  // event fields
  kind?: string;
  noteExists?: boolean;
  meta?: Record<string, unknown> | null;
}

export interface CommitInspectDTO {
  commit: CommitDTO;
  parentCommit: {
    id: string;
    hash: string;
    title: string;
    content: string;
    message: string;
    createdAt: string;
  } | null;
  branchName: string;
  isHead: boolean;
  siblings: Array<{
    id: string;
    hash: string;
    message: string;
    createdAt: string;
  }>;
  note: {
    id: string;
    type: NoteType;
    title: string;
    displayTitle: string;
    color: string;
    folderId: string | null;
    folderPath: string | null;
    labels: string[];
    deletedAt: string | null;
  };
}
