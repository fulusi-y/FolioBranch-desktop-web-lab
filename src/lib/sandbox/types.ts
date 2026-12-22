import type {
  AppStateDTO,
  CommitDTO,
  FolderDTO,
  IngestAuditLogDTO,
  LabelDTO,
  NoteType,
  TagDTO,
} from '../gitkeep';

export interface SandboxWorkspaceData {
  id: string;
  name: string;
  kind: 'personal' | 'sample' | 'custom';
  description: string;
  createdAt: string;
  folders: FolderDTO[];
  labels: LabelDTO[];
  notes: Array<{
    id: string;
    type: NoteType;
    title: string;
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
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    labelIds: string[];
  }>;
  branches: Array<{
    id: string;
    noteId: string;
    name: string;
    isDefault: boolean;
    createdAt: string;
  }>;
  commits: CommitDTO[];
  tags: TagDTO[];
  events: Array<{
    id: string;
    kind: string;
    noteId: string | null;
    noteTitle: string;
    noteType: NoteType;
    message: string;
    createdAt: string;
  }>;
}

export interface SandboxState {
  version: 1;
  activeWorkspaceId: string;
  workspaces: SandboxWorkspaceData[];
  appState: AppStateDTO;
  ingestToken: string;
  tokenUpdatedAt: string;
  plan: 'free' | 'trial' | 'pro';
  membershipTier?: string;
  trialUsed: boolean;
  trialEndsAt: string | null;
  licenseExpiresAt?: string | null;
  licenseLabel: string;
  licenseKeyMasked: string | null;
  machineId?: string;
  boundMachineId?: string | null;
  boundEmail?: string | null;
  auditLogs: IngestAuditLogDTO[];
}
